---
tipo: requisito
id: REQ-027
titulo: Configurar cada loja por STORE_ID com dados e painel separados
autora: Julio
data: 2026-11-27
status: rascunho
categoria: funcional
area: frontend
prioridade: must
sprint:
escopo: mvp
implementado_em:
usa_ia: false
relacionados: ["[[PM-015 Isolar crawlers por fonte e permitir uma segunda vitrine de outra loja]]", "[[DEC-010 Separar fonte de catálogo e loja para atender mais de uma vitrine]]", "[[REQ-020 Painel visual de gestão de margens e câmbio com autenticação]]", "[[REQ-023 Gestão visual de produtos (cadastro, ocultação e catálogo híbrido)]]", "[[REQ-024 Controle de acesso por perfis e recuperação de senha por e-mail]]", "[[REQ-028 Vitrine da JJ Airsoft Store com banner, sem destaque de reposição e filtros recolhíveis]]"]
tags:
  - crawler/requisito
---
# Configurar cada loja por STORE_ID com dados e painel separados

## Problema / Contexto
A JJ Airsoft Store vai vender o mesmo catálogo da Arsenal que a Hunting World já vende. Hoje o frontend atende uma loja só: a marca fica fixa em `config/site.ts`, e o catálogo de reserva aponta para um endereço fixo. As senhas do painel também têm valores padrão iguais em qualquer deploy. Para abrir a segunda loja, cada deploy precisa saber qual loja é e guardar os próprios dados.

Esta é a fase 1 da [[DEC-010 Separar fonte de catálogo e loja para atender mais de uma vitrine]]. O crawler não muda.

## História de usuário
**Como** dono de uma loja, **quero** ter minha vitrine, minhas margens e meu painel separados dos da outra loja, **para** definir meus preços sem afetar a outra loja e sem que ela veja os meus dados.

## Comportamento esperado
1. Cada deploy define `NEXT_PUBLIC_STORE_ID` (ex.: `hunting-world`, `jj-airsoft`).
2. A vitrine carrega a configuração dessa loja: nome, logo, tema, layout, WhatsApp, vendedores e endereço do catálogo.
3. O painel `/admin` lê e grava margens, câmbio, produtos manuais, itens ocultos, rifas e uploads no `DATA_DIR` daquele deploy (volume próprio no Railway).
4. As duas lojas leem o mesmo catálogo da Arsenal, que é coletado uma vez por dia.

## Papel da IA
Não se aplica.

## Regras de negócio
- RN1: Sem `NEXT_PUBLIC_STORE_ID`, vale `hunting-world`. A loja atual continua igual sem nenhuma variável nova.
- RN2: Margens e câmbio são de cada loja. Alterar a margem na JJ não muda o preço na Hunting World, e vice-versa.
- RN3: O catálogo de reserva (quando `/api/products` falha) vem da configuração da loja, nunca de um endereço fixo no código.
- RN4: Em produção, o servidor só sobe se `AUTH_SECRET`, `ADMIN_PASSWORD` e `CAMBIO_PASSWORD` estiverem definidos. Não existe senha padrão.
- RN5: O cookie de sessão leva o id da loja. Uma sessão aberta numa loja não vale na outra.
- RN6: Preço, botão de WhatsApp e carrinho continuam em todo card, em todas as lojas (regra 4 do AGENTS.md).

## Dados envolvidos
- `NEXT_PUBLIC_STORE_ID` — qual loja este deploy atende — não obrigatório (padrão `hunting-world`) — variável de ambiente.
- Configuração da loja (`frontend/src/config/stores/<id>.ts`) — marca, logo, tema, layout, WhatsApp, vendedores, URL do catálogo — obrigatório — definido pelo dono da loja.
- `DATA_DIR` — pasta dos dados do painel — obrigatório em produção — volume do Railway de cada loja.
- `AUTH_SECRET`, `ADMIN_PASSWORD`, `CAMBIO_PASSWORD` — segredos do painel — obrigatórios em produção — variáveis de ambiente de cada loja.

## Critérios de aceite
- [ ] **Dado** um deploy sem `NEXT_PUBLIC_STORE_ID`, **quando** a vitrine abre, **então** mostra a Hunting World exatamente como hoje.
- [ ] **Dado** `NEXT_PUBLIC_STORE_ID=jj-airsoft`, **quando** a vitrine abre, **então** mostra nome, logo, tema e WhatsApp da JJ Airsoft Store.
- [ ] **Dado** duas lojas com `DATA_DIR` diferentes, **quando** o admin da JJ muda a margem de Réplicas, **então** o preço das réplicas muda só na JJ.
- [ ] **Dado** `/api/products` fora do ar, **quando** a vitrine busca o catálogo de reserva, **então** usa a URL definida na configuração da loja.
- [ ] **Dado** produção sem `AUTH_SECRET` (ou sem uma das senhas), **quando** o servidor inicia, **então** ele para com uma mensagem clara dizendo qual variável falta.
- [ ] **Dado** uma sessão aberta no painel da Hunting World, **quando** o mesmo navegador abre o painel da JJ, **então** pede login.
- [ ] **Dado** um id de loja que não existe, **quando** o build roda, **então** falha com mensagem clara em vez de subir uma loja sem marca.

## Exceções e erros
- `NEXT_PUBLIC_STORE_ID` com id desconhecido: o build falha.
- Volume sem arquivos ainda (loja nova): o painel começa com as margens padrão da configuração da loja.

## Fora de escopo
- Separar o crawler em adaptadores (fase 2 da DEC-010).
- Um deploy só atendendo várias lojas por domínio.
- Segundo fornecedor.

## Dúvidas em aberto
- [ ] Margens padrão da JJ ao começar: as mesmas da Hunting World ou outras?
- [ ] A JJ terá rifas (`/rifas`) como a Hunting World?
- [ ] Domínio da JJ no Railway.

## Histórico
| Data | O que mudou | Quem | Referência |
|---|---|---|---|
| 2026-11-27 | Criado a partir das respostas do PM-015 | Claude | [[PM-015 Isolar crawlers por fonte e permitir uma segunda vitrine de outra loja]] |
