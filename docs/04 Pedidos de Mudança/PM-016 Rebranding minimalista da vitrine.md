---
tipo: pedido-mudanca
id: PM-016
titulo: Rebranding minimalista da vitrine
pedido_por: Julio
data: "2026-12-02"
status: aplicado
urgencia: normal
afeta: ["[[REQ-029 Rebranding minimalista da vitrine com as cores da logo]]", "[[REQ-014 Oferecer contato direto e carrinho em cada card]]", "[[05-frontend-guidelines]]"]
decidido_por: Julio
aplicado_em: "2026-12-02"
tags:
  - crawler/pedido
---
# Rebranding minimalista da vitrine

## O que precisa mudar?
Um pequeno rebranding da vitrine da Hunting World. Usar as cores da logo (oliva, caqui e creme) e deixar a tela mais limpa e minimalista. As novidades continuam numa faixa em cima do catálogo, maiores e passando sozinhas. A página do produto e as páginas de rifa seguem o mesmo estilo.

## Por quê?
A vitrine usava só o verde da logo e um visual de "terminal tático" cheio de caixas e textos em maiúsculas. A marca quase não aparecia (logo pequena no canto). As fotos de fundo branco ficavam como quadrados soltos no card escuro.

## Exemplo
- **Antes:** filtros em caixas com ícones, cards com borda, selos em contorno por cima da foto, faixa "Radar de Novidades" pequena e reduzida.
- **Depois:** logo e nome da marca no topo da lateral, filtros em lista simples, abas de categoria em texto, card sem borda com foto em fundo branco, faixa "Novidades" com cards grandes e setas para passar.

## Análise
- Requisitos e decisões afetados: [[REQ-029 Rebranding minimalista da vitrine com as cores da logo]]. Respeita o [[REQ-014 Oferecer contato direto e carrinho em cada card]]: preço, "Pedir via WhatsApp" e "+ Carrinho" continuam em todo card.
- Impacto: só visual. Nenhuma regra de filtro, preço ou carrinho muda.
- Sem mudança de stack: Saira Condensed vem do `next/font/google`, que já é usado.

## Decisão
- Resultado: aprovado — direção escolhida em cima de dois mockups (versão "tática" e versão minimalista); Julio ficou com a minimalista.
- Decidido por: Julio — data: 2026-12-02

## O que foi alterado
| Arquivo | Mudança |
|---|---|
| `frontend/src/app/globals.css` | Cores do tema `hunting` tiradas da logo, token `khaki` e fonte `font-brand` |
| `frontend/src/app/layout.tsx` | Carrega a Saira Condensed para o nome da marca |
| `frontend/src/components/layout/Logo.tsx` | `BrandMark`: logo + nome da marca vindo de `siteConfig.brandName` |
| `frontend/src/components/layout/Filters.tsx` | Lateral minimalista: busca com linha, filtros em lista recolhível |
| `frontend/src/components/layout/Radar.tsx` | Faixa "Novidades" maior, com setas |
| `frontend/src/components/ProductCard.tsx` | Card sem borda, foto em fundo branco, selos com ponto colorido |
| `frontend/src/app/page.tsx` | Abas de categoria em texto, título "Catálogo", paginação e rodapé simples |
| `frontend/src/app/produto/[id]/page.tsx` | Página do produto no estilo novo |
| `frontend/src/app/rifas/page.tsx`, `frontend/src/app/rifas/[id]/page.tsx` | Páginas de rifa no estilo novo e contagens corrigidas |
| `frontend/src/lib/raffleStats.ts` | Lê as contagens da rifa no formato que a API devolve |
| `docs/05-frontend-guidelines.md` | Nova seção de identidade visual |
