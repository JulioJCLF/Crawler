---
tipo: decisao
id: DEC-010
status: proposta
data: "2026-11-27"
decisores: []
tags:
  - crawler/decisao
---

# DEC-010 — Separar fonte de catálogo e loja para atender mais de uma vitrine

> `status`: proposta. Complementa a [[DEC-002 Estado em arquivo de snapshot versionado, sem banco]], a [[DEC-005 GitHub Actions como agendador]], a [[DEC-008 Servidor dinâmico Next.js no Railway com autenticação e gestão de preços]] e a [[DEC-009 Catálogo híbrido com persistência de produtos manuais e bloqueios no Railway Volume]]. Origem: [[PM-015 Isolar crawlers por fonte e permitir uma segunda vitrine de outra loja]].

## Contexto
O sistema foi feito para um par fixo: **uma fonte** (Arsenal Sports) e **uma loja** (Hunting World). O pedido PM-015 quer atender outra loja de airsoft com a mesma base.

O que já ajuda:
- O backend tem um fluxo limpo: `runCrawler()` → `applyChangeTracking()` → `applyOverrides()` → `detectCategoryDrops()` → `saveSnapshot()`. Só o `runCrawler()` conhece a Arsenal.
- O `snapshot.json` já funciona como contrato entre crawler e vitrine.
- A vitrine já lê a origem do catálogo de `SNAPSHOT_SOURCE_URL` e os dados do painel de `DATA_DIR`.
- A marca já está concentrada em `frontend/src/config/site.ts`.

O que ainda prende o sistema a uma fonte e a uma loja:

| Ponto | Onde | Problema numa segunda loja |
|---|---|---|
| Endereços, seletores e domínio da Arsenal | `backend/src/crawler.ts`, `backend/src/config.ts` | Não dá para somar um fornecedor sem mexer no código da Arsenal |
| Preço lido como `USD ...` | `crawler.ts:187`, `pricingConfig.ts` | Fornecedor em reais teria o câmbio aplicado por engano |
| Catálogo de reserva fixo no GitHub | `frontend/src/app/page.tsx:213`, `productsService.ts:13` | Uma falha mostra o catálogo de outra loja |
| Detalhes sob demanda só para `arsenalsports.com` | `productDetailsService.ts:263` | Produto de outra fonte fica sem detalhes |
| Senhas e chave de sessão com valor padrão | `frontend/src/lib/auth.ts:8,59,63` | Senha padrão de uma loja abre o painel da outra |
| Lista de categorias repetida | `backend/src/config.ts` e `pricingConfig.ts` | Duas listas para manter em sincronia |
| Nome do workflow, das Issues e do cookie | `watch.yml`, `reliability/*`, `auth.ts` | Alertas e sessões das lojas se misturam |

## Opções consideradas
1. **Copiar o repositório por loja (fork).** Rápido no primeiro dia. Depois, cada correção precisa ser feita duas vezes, e as duas cópias rodariam crawlers separados contra a Arsenal. Isso dobra a carga no site de origem e fere a regra 2.
2. **Um repositório, uma vitrine que atende várias lojas (multi-tenant em runtime, por domínio).** Um deploy só, mas tudo passa a depender de "qual loja é esta requisição": cache, painel, cookies, uploads. É complexo demais para duas lojas e aumenta o risco de vazamento entre elas.
3. **Um repositório, uma configuração por loja e um deploy por loja, com fontes isoladas em adaptadores.** O código é um só, e cada loja é um serviço no Railway com `STORE_ID` e volume próprios. Cada fornecedor é coletado uma vez, mesmo que várias lojas o usem.

## Decisão (proposta)
Adotar a **opção 3**. Ela separa dois conceitos:

- **Fonte**: de onde vem o catálogo. Exemplo: `arsenal`. Cada fonte gera um snapshot próprio e tem seus próprios limites de coleta.
- **Loja**: quem vende. Exemplo: `hunting-world`. Cada loja escolhe de quais fontes lê e tem marca, preços, painel e dados próprios.

```mermaid
flowchart LR
  subgraph GH["GitHub Actions (1x por dia)"]
    A["Adaptador: arsenal"] --> N["Núcleo comum<br/>histórico · overrides<br/>filtro anti-poluição · alertas"]
    X["Adaptador: fornecedor-x<br/>(futuro)"] -.-> N
    N --> S1["backend/snapshot.json<br/>(arsenal — caminho atual)"]
    N -.-> S2["backend/snapshots/fornecedor-x.json"]
  end
  S1 --> L1["Loja: hunting-world<br/>Railway + volume próprio"]
  S1 --> L2["Loja: loja-b<br/>Railway + volume próprio"]
  S2 -.-> L2
```

### 1. Fonte como adaptador (backend)
Cada fonte vira uma pasta `backend/src/fontes/<id>/` que implementa um contrato único:

```ts
interface FonteAdapter {
  id: string;                       // "arsenal"
  currency: "USD" | "BRL";          // moeda do preço coletado
  categories: FonteCategoria[];     // URL de listagem → slug da taxonomia comum
  limits: { maxConcurrency: number; maxRequestRetries: number; requestHandlerTimeoutSecs: number };
  paginate(url: string, page: number): string;
  extractListing($: CheerioAPI, categoria: FonteCategoria): Product[];
  extractDetails($: CheerioAPI): ExtractedProductDetails;
  cleanText(text: string): string;  // remove o nome do fornecedor e links dele
  isProductUrl(url: string): boolean;
  extraExcludedKeywords?: string[]; // somam ao filtro global, nunca o substituem
}
```

O **núcleo comum** continua com `history.ts`, `overrides.ts`, `reliability/*`, `enforceCategory` e `EXCLUDED_KEYWORDS`. O `index.ts` passa a receber a fonte por argumento (`npm start -- --fonte arsenal`).

Regras que não mudam:
- **Limites (regra 2):** os valores atuais da Arsenal vão para `fontes/arsenal/limits` sem alteração. Cada fonte nova precisa ter os limites registrados no `03-crawler-spec.md` antes de rodar.
- **Histórico (regra 3):** a Arsenal **continua gravando em `backend/snapshot.json`**. Não há migração de arquivo nesta fase. Fontes novas gravam em `backend/snapshots/<id>.json`.
- **Filtro anti-poluição (regra 5):** a lista global continua valendo para todas as fontes. Uma fonte só pode acrescentar palavras à lista.
- **IDs:** os IDs da Arsenal ficam como estão, porque links `/produto/34272` e carrinhos salvos dependem deles. Fontes novas usam prefixo (`fx-1234`) para não colidir.
- **Snapshot:** ganha `source: { id, currency }` no topo. Snapshot sem esse campo é lido como `{ id: "arsenal", currency: "USD" }`.

### 2. Agendamento (GitHub Actions)
O `watch.yml` passa a ter uma matriz por fonte, com `max-parallel: 1` e `fail-fast: false`:
- Cada fonte é coletada **uma vez por dia**, não importa quantas lojas a usem.
- Rodar uma fonte por vez evita conflito de `git push` no snapshot.
- Se uma fonte falhar, as outras continuam rodando.
- Os títulos das Issues de alerta (REQ-018 e REQ-019) ganham o id da fonte. Exemplo: `crawler-watch[arsenal]: queda brusca...`.

### 3. Loja configurável (frontend)
- `frontend/src/config/stores/<id>.ts` guarda a configuração de cada loja: marca, logo, tema, WhatsApp, vendedores, fontes lidas e margens padrão. O `siteConfig` passa a ser escolhido por `NEXT_PUBLIC_STORE_ID`. Sem essa variável, vale `hunting-world`, e a loja atual não muda nada.
- **Fontes por loja:** a configuração lista as URLs dos snapshots. O endereço fixo do GitHub no `page.tsx` e no `productsService.ts` sai do código. O catálogo de reserva vem da configuração da loja.
- **Preço:** `calculateBRLPrice` passa a olhar a moeda da fonte. Em `BRL`, aplica só a margem, sem câmbio. Preço, botão de WhatsApp e carrinho continuam no card (regra 4).
- **Detalhes sob demanda:** a busca sob demanda só aceita URLs que a fonte do produto declara como suas. A lista fica num arquivo de metadados das fontes, compartilhado com o backend.
- **Painel e dados:** cada loja tem `DATA_DIR` próprio (volume próprio no Railway). Margens, produtos manuais, itens ocultos, rifas e uploads não se misturam.
- **Segurança:** em produção, `AUTH_SECRET`, `ADMIN_PASSWORD` e `CAMBIO_PASSWORD` passam a ser **obrigatórios**. Sem eles, o servidor não sobe. O nome do cookie leva o id da loja. Isso também corrige um risco que já existe hoje na loja atual.

### 4. Ordem de entrega (cada item vira um REQ)
| Fase | Entrega | Risco | Depende de |
|---|---|---|---|
| 1 | Loja configurável + segurança do painel. Abre a segunda vitrine com o catálogo da Arsenal | Baixo: só frontend | Respostas do PM-015 |
| 2 | Arsenal como adaptador, com saída **idêntica** à de hoje (teste compara a extração antiga e a nova em HTML de exemplo) | Médio: mexe no crawler | Fase 1 não é obrigatória |
| 3 | Moeda da fonte no snapshot e no cálculo de preço | Baixo | Fase 2 |
| 4 | Segundo fornecedor, se houver | Depende do site | Fases 2 e 3, robots.txt e termos do site revisados |

Se a nova loja usar só o catálogo da Arsenal, **basta a fase 1**.

**Confirmado em 2026-11-27:** a JJ Airsoft Store vende o catálogo da Arsenal. A fase 1 vira o [[REQ-027 Configurar cada loja por STORE_ID com dados e painel separados]]. O layout próprio da JJ vira o [[REQ-028 Vitrine da JJ Airsoft Store com banner, sem destaque de reposição e filtros recolhíveis]]. As fases 2 a 4 ficam para quando houver um segundo fornecedor.

A configuração da loja também escolhe o layout da vitrine (`layout`, `showRestock`, `hero`). Assim, lojas com o mesmo catálogo podem ter vitrines diferentes sem duplicar a lógica de filtros, preço e carrinho.

## Consequências
- A loja atual continua funcionando sem nenhuma variável nova.
- Cada loja nova custa um serviço e um volume no Railway.
- Correções no código chegam a todas as lojas no próximo deploy. Uma mudança feita para uma loja também precisa ser testada nas outras.
- O site de origem não recebe mais acessos por causa da nova loja.
- A taxonomia de categorias passa a ser comum. Uma fonte nova precisa mapear as categorias dela para os slugs que já existem, ou registrar slugs novos.

## Evidências / learnings relacionados
`backend/src/index.ts`, `backend/src/crawler.ts`, `backend/src/config.ts`, `frontend/src/config/site.ts`, `frontend/src/lib/productsService.ts`, `frontend/src/lib/productDetailsService.ts`, `frontend/src/lib/pricingConfig.ts`, `frontend/src/lib/auth.ts`, `.github/workflows/watch.yml`.

## Histórico
| Data | O que mudou | Quem | Referência |
|---|---|---|---|
| 2026-11-27 | Decisão proposta com o desenho de fontes e lojas separadas | Claude | [[PM-015 Isolar crawlers por fonte e permitir uma segunda vitrine de outra loja]] |
| 2026-11-27 | Confirmado que a JJ usa o catálogo da Arsenal: só a fase 1 é necessária agora; layout passa a ser escolhido por loja | Claude | [[REQ-027 Configurar cada loja por STORE_ID com dados e painel separados]] |
