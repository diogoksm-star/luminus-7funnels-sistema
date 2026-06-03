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

## Fluxo correto com IA

O usuario nao deve montar HTML manualmente. A IA deve gerar o relatorio a partir dos arquivos brutos.

### 1. Preparar o espaco do relatorio

Rodar, dentro de `sistema/`:

```powershell
npm run relatorio:preparar -- --cliente="Nome do Cliente" --data="2026-06-30" --periodo="01/06/2026 a 30/06/2026"
```

Opcionalmente:

```powershell
npm run relatorio:preparar -- --cliente="Clube Carvao" --cliente-slug="clube-carvao" --data="2026-06-01" --periodo="02/05/2026 a 31/05/2026" --slug="clube-carvao-2026-06-01"
```

O script cria:

```txt
../Relatorio/clientes/{cliente}/{periodo}/
  fontes/
  relatorio/
  manifest.json
  briefing-ia.md

sistema/Relatorio/clientes/{cliente}/{periodo}/
  relatorio/
  manifest.json
```

### 2. Colocar os arquivos brutos

Colocar em `../Relatorio/clientes/{cliente}/{periodo}/fontes/`:

- Meta campanhas
- Meta conjuntos
- Meta anuncios/criativos
- Forms Nativos, Respondi ou Google Forms quando existir
- Invoice/cobrancas quando existir
- Apoios comerciais/contexto quando necessario

### 3. Pedir para a IA gerar

Pedir no Codex:

```txt
Gere o relatorio do cliente {cliente} no periodo {periodo} usando a pasta fontes.
```

A IA deve:

- ler `briefing-ia.md`
- analisar todos os arquivos de `fontes/`
- gerar `relatorio/index.html`
- gerar complementares como `forms-utm.html` quando houver Forms
- copiar os HTMLs finais para `sistema/Relatorio/.../relatorio/`
- atualizar `manifest.json` quando necessario

### 4. Validar e publicar

```powershell
npm run lint
npm run build
git add .
git commit -m "Add relatorio nome cliente periodo"
git push
npx -y vercel@latest --prod --yes
```

Abrir:

```txt
https://grupoluminus.com.br/r/{slug}
```
