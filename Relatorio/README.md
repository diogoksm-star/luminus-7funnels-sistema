# Padrao interno de relatorios Luminus

Esta pasta guarda os relatorios gerados para clientes e os arquivos usados como base.

## Estrutura oficial

```txt
Relatorio/
  clientes/
    {cliente-slug}/
      {aaaa-mm-dd-ou-periodo}/
        manifest.json
        relatorio/
          index.html
          outros-relatorios.html
        fontes/
          meta-campanhas...
          meta-conjuntos...
          meta-anuncios...
          forms...
  _modelos/
    ...
```

## Regra

- `manifest.json` e a fonte de verdade da publicacao.
- `relatorio/index.html` e o relatorio principal.
- `fontes/` guarda tudo que alimentou o relatorio: campanha, conjunto, anuncios, forms, aplicacoes e apoios.
- Relatorios de trafego pago devem exibir investimento sem imposto, imposto Meta estimado e investimento com imposto.
- Padrao atual de imposto Meta Ads Brasil: 12,15% sobre o gasto de midia, usando `gasto_com_imposto = gasto_sem_imposto x 1,1215`.
- Cada entrega pode ter um dominio proprio em `publication.domain`.
- Enquanto o dominio real nao existir, usar `publication.suggestedDomain`.
- No sistema, cada manifesto fica disponivel em `/r/{slug}` para facilitar apontamento de dominio.
- No deploy, manter aqui apenas `manifest.json` e `relatorio/*.html`. Arquivos de `fontes/` ficam privados/local se tiverem leads ou dados sensiveis.

## Fluxo atual

1. Baixar Meta Ads em campanha/conjunto/anuncio.
2. Colocar arquivos em `fontes/`.
3. Gerar HTML seguindo o padrao do cliente.
4. Salvar como `relatorio/index.html`.
5. Atualizar `manifest.json`.
6. Rodar `node scripts/apply-meta-tax-to-reports.mjs`.
7. Abrir no sistema em `/relatorios`.
