---
tipo: requisito
id: REQ-028
titulo: Vitrine da JJ Airsoft Store com banner, sem destaque de reposição e filtros recolhíveis
autora: Julio
data: 2026-11-27
status: rascunho
categoria: ux
area: frontend
prioridade: must
sprint:
escopo: mvp
implementado_em:
usa_ia: false
relacionados: ["[[REQ-027 Configurar cada loja por STORE_ID com dados e painel separados]]", "[[REQ-011 Listar produtos com filtros e paginação]]", "[[REQ-014 Oferecer contato direto e carrinho em cada card]]", "[[REQ-017 Mostrar filtros ativos e permitir limpá-los de uma vez]]", "[[PM-015 Isolar crawlers por fonte e permitir uma segunda vitrine de outra loja]]", "[[05-frontend-guidelines]]"]
tags:
  - crawler/requisito
---
# Vitrine da JJ Airsoft Store com banner, sem destaque de reposição e filtros recolhíveis

## Problema / Contexto
A JJ Airsoft Store usa o mesmo catálogo da Hunting World, mas precisa de outra cara. A vitrine atual tem visual de "painel tático": cabeçalho com status do sistema, "Radar de Novidades" com reposições e filtros laterais sempre abertos. A JJ quer uma vitrine com cara de loja: banner de destaque no topo, sem mostrar reposições e com filtros que dobram.

Depende do [[REQ-027 Configurar cada loja por STORE_ID com dados e painel separados]].

## História de usuário
**Como** cliente da JJ Airsoft Store, **quero** ver um banner de destaque, chegar rápido às categorias e esconder os filtros quando não preciso deles, **para** encontrar o equipamento e pedir pelo WhatsApp sem distração.

## Comportamento esperado
1. **Topo:** marca "JJ Airsoft Store", busca e botões de Atendimento (WhatsApp) e Carrinho com contador.
2. **Banner de destaque (hero):** título, texto curto, botões "Ver catálogo" (desce até a lista) e "Falar com um vendedor" (abre o WhatsApp). Ao lado, um produto em destaque com foto e preço em reais.
3. **Atalhos de categoria:** seis blocos (Réplicas, Peças, Ópticos, Magazines, Equipamento, Suprimentos) que aplicam o filtro e descem até a lista.
4. **Filtros laterais recolhíveis:**
   - cada grupo (Categoria, Marca, Faixa de preço, Peso da BB) abre e fecha sozinho; Categoria começa aberto;
   - um botão recolhe a coluna inteira numa faixa estreita, e a lista de produtos ganha a largura;
   - no celular, os filtros abrem numa gaveta lateral pelo botão "Filtros".
5. **Sem destaque de reposição:** a JJ não mostra o "Radar de Novidades" nem o selo "Restock" no card.
6. **Card:** foto, selos "Novo" e "-X%", nome, Ref., preço em R$ com o preço anterior riscado, "Pedir via WhatsApp" e "+ Carrinho".

Protótipo visual: `jj-airsoft-store.html`, gerado na sessão de 2026-11-27.

## Papel da IA
Não se aplica.

## Regras de negócio
- RN1: O layout é escolhido pela configuração da loja (ex.: `layout: "storefront"`, `showRestock: false`, `hero: {...}`). A Hunting World continua com o layout atual.
- RN2: Preço, "Pedir via WhatsApp" e "+ Carrinho" são obrigatórios no card e na página do produto (regra 4 e `05-frontend-guidelines.md`).
- RN3: O produto em destaque do banner é escolhido pelo admin da JJ ou por uma regra fixa. Ele nunca aparece sem preço ("Sob Consulta" não entra no banner).
- RN4: Os números do banner ("+12 mil itens") vêm do catálogo real, sem valores escritos à mão.
- RN5: Nenhum link ou nome do fornecedor aparece na vitrine.
- RN6: Filtros ativos continuam como chips com "Limpar filtros" (REQ-017), mesmo com a coluna recolhida.

## Dados envolvidos
- `hero` — título, texto e produto em destaque — obrigatório para o layout `storefront` — configuração da loja ou painel.
- `showRestock` — se mostra reposições — obrigatório — configuração da loja.
- Estado aberto/fechado dos filtros — conveniência do visitante — opcional — navegador.

## Critérios de aceite
- [ ] **Dado** a loja JJ, **quando** a vitrine abre, **então** aparece o banner com os dois botões e o produto em destaque com preço em R$.
- [ ] **Dado** a loja JJ, **quando** existem produtos com `changeType: "restock"`, **então** não aparece o Radar nem o selo "Restock".
- [ ] **Dado** a loja Hunting World, **quando** a vitrine abre, **então** o Radar e o selo "Restock" continuam como hoje.
- [ ] **Dado** o desktop, **quando** o visitante clica em recolher filtros, **então** a coluna vira uma faixa estreita e a grade usa a largura livre; clicar de novo reabre.
- [ ] **Dado** um grupo de filtro fechado, **quando** o visitante clica no título, **então** o grupo abre sem afetar os outros.
- [ ] **Dado** largura menor que 768px, **quando** o visitante toca em "Filtros", **então** os filtros abrem numa gaveta lateral que fecha pelo "✕" ou tocando fora.
- [ ] **Dado** um atalho de categoria, **quando** o visitante clica, **então** o filtro é aplicado, aparece o chip e a página desce até a lista.
- [ ] **Dado** qualquer card da JJ, **quando** renderiza, **então** tem preço em R$, "Pedir via WhatsApp" e "+ Carrinho".

## Exceções e erros
- Produto em destaque oculto ou sem preço: o banner usa o próximo produto válido, ou mostra só o texto.
- Sem foto no produto em destaque: o banner mostra só o texto.

## Fora de escopo
- Logo definitiva da JJ (o protótipo usa um selo "JJ" provisório).
- Mudança no layout da Hunting World.
- Carrossel com vários banners.

## Dúvidas em aberto
- [ ] "Sem a parte de reestoque" inclui o selo "Restock" no card ou só o Radar? O protótipo esconde os dois.
- [ ] Logo, cores e números de WhatsApp da JJ. O protótipo usa grafite com laranja.
- [ ] O produto em destaque do banner é escolhido no painel ou por regra (ex.: réplica mais recente com preço)?
- [ ] O banner pode ter foto própria da loja, em vez da foto do produto?

## Histórico
| Data | O que mudou | Quem | Referência |
|---|---|---|---|
| 2026-11-27 | Criado com protótipo visual a partir das respostas do PM-015 | Claude | [[PM-015 Isolar crawlers por fonte e permitir uma segunda vitrine de outra loja]] |
