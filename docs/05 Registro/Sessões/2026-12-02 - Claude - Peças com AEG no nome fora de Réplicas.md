---
tipo: sessao
data: 2026-12-02
quem: Claude
requisitos: [REQ-001]
---
# Peças com AEG no nome fora de Réplicas

**Problema:** o adaptador de coronha "ANGRY GUN CNC STOCK ADAPTER KIT FOR KRISS VECTOR AEG & GBBR" aparecia em Réplicas. A regra que garante que arma de verdade fica em Réplicas olhava só se o nome tinha "AEG" e ignorava apenas quando vinha escrito "for aeg" colado. Com o modelo no meio ("for Kriss Vector AEG"), a peça passava como arma.

**O que mudou:** a regra agora ignora qualquer nome com a palavra "for". Item feito "para" alguma arma é peça, não arma. O resto segue as regras de sempre: coronha, handguard e grip vão para Peças Externas, e pistão, cilindro, mola e engrenagem vão para Peças Internas.

**Efeito:** 64 itens saíram de Réplicas (de 2124 para 2060). O snapshot foi corrigido na hora, só trocando a categoria. O histórico de preços ficou intacto. O próximo crawl já aplica a regra nova.

**Teste:** `backend/test/crawler.test.ts`, caso "peça FOR <modelo> AEG não vira réplica".
