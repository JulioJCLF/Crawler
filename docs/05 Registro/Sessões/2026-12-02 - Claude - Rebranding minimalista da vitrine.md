---
tipo: sessao
data: "2026-12-02"
responsavel: claude
objetivo: Fazer um pequeno rebranding da vitrine com as cores da logo e um visual mais minimalista
reqs:
  - REQ-029
pedidos:
  - PM-016
decisoes: []
commits: []
tags:
  - crawler/sessao
---
# Rebranding minimalista da vitrine

## Resumo em linguagem simples
A vitrine ganhou a cara da logo da Hunting World: fundo quase preto, texto creme, botão de WhatsApp em oliva e detalhes em caqui. Ficou mais limpa. Os filtros viraram uma lista simples, as categorias viraram abas de texto e o card do produto perdeu a borda e ganhou foto em fundo branco. As novidades continuam numa faixa que passa de lado em cima do catálogo, agora com cards maiores e setas. Preço, "Pedir via WhatsApp" e "+ Carrinho" continuam em todo card. Depois, a faixa de novidades passou a andar sozinha, e a página do produto e as páginas de rifa ganharam o mesmo estilo. No caminho, as contagens das rifas (pagas, reservadas, livres) voltaram a mostrar os números certos.

## O que foi feito
- Dois mockups: um "tático" (fonte condensada, selos cheios, linha da mira) e um minimalista. Julio escolheu o minimalista, mantendo a faixa de novidades em cima do catálogo, maior.
- Registrados o [[PM-016 Rebranding minimalista da vitrine]] e o [[REQ-029 Rebranding minimalista da vitrine com as cores da logo]].
- Cores do tema `hunting` trocadas pelas da logo e criado o token `khaki`.
- Nome da marca agora vem de `siteConfig.brandName` (componente `BrandMark`), sem texto fixo no código.
- Lateral, faixa de novidades, abas, card, paginação e rodapé no estilo novo.
- Conferido no navegador em 1440px e 390px.
- Atualizada a seção de identidade visual do `05-frontend-guidelines.md`.
- Novidades passando sozinhas (4s por card, pausa com mouse, dedo ou foco, respeita "reduzir movimento").
- Página do produto, lista de rifas e página de cada rifa no estilo novo, com o mesmo cabeçalho.
- Corrigido bug antigo das rifas: a lista mostrava "pagas" e "livres" sem número, e a página da rifa mostrava 0 pagas e 0 reservadas. A API devolve `paidCount`/`availableCount` (e, na página da rifa, as estatísticas ficam fora do objeto `raffle`), mas as páginas liam outros nomes.

## Arquivos alterados
- `frontend/src/app/globals.css`, `frontend/src/app/layout.tsx`, `frontend/src/app/page.tsx`
- `frontend/src/components/ProductCard.tsx`, `frontend/src/components/ProductCard.test.tsx`
- `frontend/src/components/layout/Filters.tsx`, `frontend/src/components/layout/Radar.tsx`, `frontend/src/components/layout/Logo.tsx`
- `frontend/src/app/produto/[id]/page.tsx`, `frontend/src/app/rifas/page.tsx`, `frontend/src/app/rifas/[id]/page.tsx`
- `frontend/src/lib/raffleStats.ts`, `frontend/src/lib/raffleStats.test.ts`
- `docs/05-frontend-guidelines.md`, PM-016, REQ-029, Registro de Mudanças, painéis

## Critérios de aceite cobertos
- REQ-029 CA1 a CA4 em `frontend/src/components/ProductCard.test.tsx`; CA5 em `frontend/src/lib/raffleStats.test.ts`.

## Pendências e dúvidas
- O painel `/admin` pega as cores novas, mas o layout continua o antigo.
- A página do produto não mostra mais o quadro de destaques acima dos botões. Ele repetia as 6 primeiras linhas da tabela de especificações, que continua completa.
- O componente `Hero` não é usado em nenhuma página.
- O guia antigo citava `Space Mono`, mas o código já usava `Geist Mono`. O guia foi alinhado ao código.
- Os erros de lint de `page.tsx` (uso de `any`) já existiam e não foram mexidos.
