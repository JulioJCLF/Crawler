---
tipo: sessao
data: "2026-11-27"
responsavel: claude
objetivo: Desenhar como isolar os crawlers por fonte e abrir uma segunda vitrine para outra loja de airsoft
reqs:
  - REQ-027
  - REQ-028
pedidos:
  - PM-015
decisoes:
  - DEC-010
commits: []
tags:
  - crawler/sessao
---
# Desenho de fontes e lojas separadas para uma segunda vitrine

## Resumo em linguagem simples
Registramos o pedido de atender uma segunda loja de airsoft com a mesma base e propusemos como fazer isso. A ideia é separar **fonte** (de onde vem o catálogo) de **loja** (quem vende). Cada loja ganha deploy, marca, preços e painel próprios. Cada fornecedor continua sendo coletado uma vez por dia. Depois, com as respostas, a nova loja ganhou nome (JJ Airsoft Store), dois requisitos e um protótipo visual. Nada mudou para quem usa o sistema hoje: só documentação.

## O que foi feito
- Criado o [[PM-015 Isolar crawlers por fonte e permitir uma segunda vitrine de outra loja]] com status `recebido` e as perguntas em aberto.
- Criada a [[DEC-010 Separar fonte de catálogo e loja para atender mais de uma vitrine]] com status `proposta`: contrato do adaptador de fonte, configuração por loja, agendamento por matriz e entrega em 4 fases.
- Com as respostas (catálogo da Arsenal, margens separadas, nome JJ Airsoft Store), criados o [[REQ-027 Configurar cada loja por STORE_ID com dados e painel separados]] e o [[REQ-028 Vitrine da JJ Airsoft Store com banner, sem destaque de reposição e filtros recolhíveis]], ambos em `rascunho`.
- Feito o protótipo visual da vitrine da JJ (`jj-airsoft-store.html`): banner de destaque, atalhos de categoria, filtros laterais recolhíveis, gaveta de filtros no celular e cards sem o selo "Restock". Usa produtos reais do snapshot, com preço ilustrativo.
- Levantados os pontos do código que ainda prendem o sistema à Arsenal e à Hunting World.

## Arquivos alterados
- `docs/04 Pedidos de Mudança/PM-015 Isolar crawlers por fonte e permitir uma segunda vitrine de outra loja.md`
- `docs/03 Decisões/DEC-010 Separar fonte de catálogo e loja para atender mais de uma vitrine.md`
- `docs/02 Requisitos/REQ-027 Configurar cada loja por STORE_ID com dados e painel separados.md`
- `docs/02 Requisitos/REQ-028 Vitrine da JJ Airsoft Store com banner, sem destaque de reposição e filtros recolhíveis.md`
- `docs/05 Registro/Registro de Mudanças.md`
- `docs/Painéis/*` (regenerados)

## Critérios de aceite cobertos
- Nenhum. Os REQs ainda estão em rascunho; nenhum código foi escrito.

## Pendências e dúvidas
- O Luiz precisa analisar o PM-015, aceitar a DEC-010 e aprovar o REQ-027 e o REQ-028 antes de qualquer código.
- Logo, cores e WhatsApp da JJ; se o selo "Restock" também sai do card; como escolher o produto do banner.
- Achado de segurança que já vale para a loja atual: `frontend/src/lib/auth.ts` tem valores padrão para `AUTH_SECRET` e para as senhas do painel. Se o Railway não tiver essas variáveis definidas, qualquer pessoa que leia o código consegue entrar no painel.
