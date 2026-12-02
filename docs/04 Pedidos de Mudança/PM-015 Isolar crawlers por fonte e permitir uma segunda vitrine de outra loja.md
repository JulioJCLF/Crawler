---
tipo: pedido-mudanca
id: PM-015
titulo: Isolar crawlers por fonte e permitir uma segunda vitrine de outra loja
pedido_por: Julio
data: "2026-11-27"
status: recebido
urgencia: normal
afeta: ["[[REQ-027 Configurar cada loja por STORE_ID com dados e painel separados]]", "[[REQ-028 Vitrine da JJ Airsoft Store com banner, sem destaque de reposição e filtros recolhíveis]]", "[[DEC-010 Separar fonte de catálogo e loja para atender mais de uma vitrine]]", "[[DEC-002 Estado em arquivo de snapshot versionado, sem banco]]", "[[DEC-005 GitHub Actions como agendador]]", "[[DEC-008 Servidor dinâmico Next.js no Railway com autenticação e gestão de preços]]", "[[DEC-009 Catálogo híbrido com persistência de produtos manuais e bloqueios no Railway Volume]]", "[[REQ-001 Monitorar as categorias do catálogo]]", "[[REQ-003 Respeitar os limites do site de origem]]", "[[REQ-009 Rodar sozinho todo dia e guardar o resultado]]", "[[REQ-013 Mostrar preço em reais com o preço anterior]]", "[[REQ-014 Oferecer contato direto e carrinho em cada card]]", "[[REQ-020 Painel visual de gestão de margens e câmbio com autenticação]]", "[[REQ-024 Controle de acesso por perfis e recuperação de senha por e-mail]]", "[[REQ-026 Extrair e exibir página de detalhes do equipamento com descrição, especificações e galeria]]", "[[02-data-model]]", "[[03-crawler-spec]]"]
decidido_por:
aplicado_em:
tags:
  - crawler/pedido
---
# Isolar crawlers por fonte e permitir uma segunda vitrine de outra loja

## O que precisa mudar?
Hoje o sistema atende uma loja só (Hunting World) com um catálogo só (Arsenal Sports). O pedido é poder montar **uma segunda vitrine, para outra loja de airsoft**, sem copiar o projeto inteiro e sem misturar os dados das duas.

Isso se divide em duas partes:

1. **Loja configurável.** Marca, logo, tema, WhatsApp, vendedores, margens, usuários do painel e produtos manuais passam a ser de cada loja. Cada loja tem seu próprio deploy.
2. **Crawler por fonte.** O que é específico da Arsenal (endereços, seletores, moeda, limpeza de texto) fica isolado num "adaptador de fonte". Assim dá para acrescentar um segundo fornecedor sem mexer no histórico, no filtro anti-poluição e nos alertas, que continuam iguais para todos.

Proposta técnica completa em [[DEC-010 Separar fonte de catálogo e loja para atender mais de uma vitrine]].

## Por quê?
Para atender outra loja de airsoft com a mesma base. Hoje a marca está quase toda num arquivo só (`frontend/src/config/site.ts`), mas vários pontos ainda levam a Arsenal direto no código:
- a vitrine busca o catálogo de reserva num endereço fixo do GitHub;
- a página do produto só completa os detalhes quando o link é da Arsenal;
- o preço coletado é sempre tratado como dólar;
- senhas e a chave de sessão do painel têm valores padrão iguais para qualquer deploy.

Se uma segunda loja subir assim, uma falha pode mostrar o catálogo errado. Pior: quem conhece a senha padrão de uma loja entra no painel da outra.

## Exemplo
- **Antes:** para abrir a "Loja B", seria preciso copiar o repositório, trocar a marca à mão e manter dois crawlers que batem na Arsenal duas vezes por dia.
- **Depois:** a "Loja B" é um segundo serviço no Railway com `STORE_ID=loja-b`. Ela lê o mesmo catálogo da Arsenal que já é coletado uma vez por dia. Tem logo, WhatsApp, margens, usuários e produtos manuais próprios. Se a Loja B passar a vender produtos de outro fornecedor, entra um adaptador novo (`fontes/fornecedor-x`) com seu próprio snapshot, e o da Arsenal não é tocado.

## Respostas (2026-11-27)
1. **Fornecedor:** a nova loja também vende o catálogo da **Arsenal**. Basta a fase 1 da DEC-010; o crawler não muda.
2. **Margens:** separadas por loja.
3. **Nome:** **JJ Airsoft Store**.
4. **Layout:** diferente da Hunting World, com banner de destaque (hero), sem a parte de reposição à mostra e com filtros laterais recolhíveis.

Viraram os requisitos [[REQ-027 Configurar cada loja por STORE_ID com dados e painel separados]] e [[REQ-028 Vitrine da JJ Airsoft Store com banner, sem destaque de reposição e filtros recolhíveis]], ambos em `rascunho`.

Ainda em aberto: custo de mais um serviço no Railway, logo, cores e WhatsApp da JJ.

---
*Preenchido por Luiz:*

## Análise
- Requisitos e decisões afetados:
- Impacto (prazo, esforço, risco):
- Respeita as regras do produto (IA sugere, humano valida; ética; gates)?

## Decisão
- Resultado: aprovado / recusado — motivo:
- Decidido por: — data:

## O que foi alterado
| Arquivo | Mudança |
|---|---|
