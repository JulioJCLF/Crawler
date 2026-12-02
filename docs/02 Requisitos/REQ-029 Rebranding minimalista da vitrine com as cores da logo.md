---
tipo: requisito
id: REQ-029
titulo: Rebranding minimalista da vitrine com as cores da logo
autora: Julio
data: "2026-12-02"
status: implementado
categoria: ux
etapa: E3
prioridade: should
sprint: 8
escopo: mvp
area: frontend
implementado_em: frontend/src/app/globals.css, frontend/src/app/layout.tsx, frontend/src/app/page.tsx, frontend/src/components/ProductCard.tsx, frontend/src/components/layout/Filters.tsx, frontend/src/components/layout/Radar.tsx, frontend/src/components/layout/Logo.tsx, frontend/src/app/produto/[id]/page.tsx, frontend/src/app/rifas/page.tsx, frontend/src/app/rifas/[id]/page.tsx, frontend/src/lib/raffleStats.ts
usa_ia: false
usuarios:
  - comprador
relacionados: ["[[PM-016 Rebranding minimalista da vitrine]]", "[[REQ-014 Oferecer contato direto e carrinho em cada card]]", "[[REQ-027 Configurar cada loja por STORE_ID com dados e painel separados]]"]
tags:
  - crawler/requisito
---
# Rebranding minimalista da vitrine com as cores da logo

## Problema / Contexto
A vitrine usava só o verde da logo e um visual carregado (caixas, ícones, textos em maiúsculas). A marca quase não aparecia e as fotos de produto ficavam como quadrados brancos soltos nos cards escuros.

## História de usuário
**Como** comprador, **quero** uma vitrine limpa, com a cara da marca, **para** achar o equipamento e pedir pelo WhatsApp sem distração.

## Comportamento esperado
1. As cores do tema `hunting` vêm da logo: fundo quase preto, texto creme, oliva no botão principal e caqui nos detalhes.
2. O topo da lateral mostra a logo e o nome da marca, lido de `siteConfig.brandName`.
3. A lateral mostra a busca, os atalhos de busca, os filtros em lista recolhível (categoria, faixa de preço, marca, ordenar) e o link da Rifa.
4. Acima do catálogo, a faixa "Novidades" mostra os itens novos e repostos em cards grandes. Ela passa sozinha, um card a cada 4 segundos, e volta ao início no fim. Para enquanto o mouse, o dedo ou o foco do teclado está em cima, e fica parada para quem pediu menos movimento no sistema. Também dá para arrastar, usar as setas ou recolher a faixa.
5. As categorias aparecem como abas de texto; a ativa tem um traço caqui embaixo.
6. O card do produto não tem borda: foto em fundo branco, nome, referência, preço e os dois botões.
7. Em cards estreitos (celular), os botões "Pedir via WhatsApp" e "+ Carrinho" ficam um embaixo do outro.
8. A página do produto, a lista de rifas e a página de cada rifa usam o mesmo estilo: cabeçalho com a marca e o botão de voltar, foto em fundo branco, títulos sem caixa alta e as mesmas cores.
9. As contagens das rifas (pagas, reservadas, livres) mostram os números que a API devolve.

## Regras de negócio
- RN1: Preço em reais, "Pedir via WhatsApp" e "+ Carrinho" continuam em todo card (REQ-014).
- RN2: O nome da marca nunca fica escrito no código; vem da configuração da loja (white-label, REQ-027).
- RN3: Nenhum filtro, atalho ou link existente some com a mudança visual.

## Critérios de aceite
- [x] **Dado** um produto com preço, **quando** o card aparece, **então** mostra o preço em R$, "Pedir via WhatsApp", "+ Carrinho", a referência e o selo "Novo" quando for novidade.
- [x] **Dado** uma lista com itens novos, repostos e comuns, **quando** a faixa "Novidades" aparece, **então** mostra só os novos e repostos, com a contagem e o botão para passar.
- [x] **Dado** a configuração da loja, **quando** a marca aparece na lateral, **então** o nome e o texto alternativo da logo vêm de `siteConfig`.
- [x] **Dado** a faixa "Novidades" aberta, **quando** passam 4 segundos, **então** ela avança um card; **e** com o mouse em cima ela não avança.
- [x] **Dado** uma rifa com 1 cota paga e 10 reservadas na API, **quando** a página mostra as contagens, **então** aparecem 1 paga, 10 reservadas e 89 livres.

## Fora do escopo
- O painel `/admin` pega as cores novas, mas o layout continua o antigo.

## Histórico
| Data | O que mudou | Quem | Referência |
|---|---|---|---|
| 2026-12-02 | Criado e implementado a partir de dois mockups; escolhida a versão minimalista | Claude | [[PM-016 Rebranding minimalista da vitrine]] |
| 2026-12-02 | Novidades passando sozinhas; página do produto e páginas de rifa no mesmo estilo; corrigidas as contagens das rifas | Claude | [[PM-016 Rebranding minimalista da vitrine]] |
