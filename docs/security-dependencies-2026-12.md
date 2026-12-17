# Atualização de segurança — dezembro de 2026

Branch independente `security/dependencies-2026-12`, criada de `origin/master`
em `8a032f19179cd9751235dcf1b54b44121b4e3052`. Não inclui as customizações
do PR #1 e não altera código de produto, schema ou dados.

## Dependências de produção

Versões estáveis consultadas no registry npm e comparadas com os advisories
oficiais do GitHub em 17/12/2026 UTC:

| Pacote | Antes | Depois | Referência de correção |
| --- | --- | --- | --- |
| next | 16.2.6 | 16.5.2 | [SVG bypass, corrigido em 16.4.5](https://github.com/advisories/GHSA-7qx7-33qx-rqx2) e demais advisories do audit |
| eslint-config-next | 16.2.6 | 16.5.2 | Alinhado ao framework |
| sharp | 0.34.5 | 0.35.6 | [librsvg, corrigido em 0.35.5](https://github.com/advisories/GHSA-wq5f-xc86-pv6w) |
| postcss | 8.5.10 | 8.5.35 | [source maps, corrigido em 8.5.23](https://github.com/advisories/GHSA-fxqj-rqcc-2cmp) |
| nanoid | 3.3.12 | 3.3.20 | [loop com tamanho zero, corrigido em 3.3.18](https://github.com/advisories/GHSA-2v37-7h3g-55p8) |
| source-map-js | 1.2.1 | 1.3.0 | [DoS, corrigido em 1.2.2](https://github.com/advisories/GHSA-68fv-2mgg-jv7q) |
| baseline-browser-mapping | 2.10.30 | 2.11.44 | [terminação de processo, corrigido em 2.11.0](https://github.com/advisories/GHSA-w5vr-8v7q-w6rv) |
| semver, linha 7 | 7.8.0 | 7.8.6 | [ReDoS, corrigido em 7.8.6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) |

As cópias transitivas de semver 6.3.2 já estão na versão corrigida dessa linha.
O override de PostCSS foi explicitamente atualizado: manter 8.5.10 teria
preservado a vulnerabilidade mesmo com Next atualizado. O lockfile foi
regenerado pelo npm; sem edição manual dos registros de resolução/integridade.

Next permanece na linha major 16; React e React DOM permanecem em 19.2.4.
Sharp muda de 0.34 para 0.35, dentro da dependência opcional declarada pelo Next
atualizado; por estar antes de 1.0, há risco de compatibilidade dessa mudança
minor. Os testes locais exercitam AVIF, WebP e SVG confiável com a biblioteca
nativa instalada. Next e sharp declaram Node >=20.9; validação local em Node 24.

## Validação do estado atual

- Audit de produção antes: 7 pacotes afetados, 2 moderados, 4 altos e 1 crítico.
- Audit de produção depois: zero vulnerabilidades.
- Quatro testes passaram: AVIF/WebP, SVG e regressões de sessão/proxy.
- Lint passou com os dois avisos de imagens preexistentes.
- Build passou, incluindo TypeScript e geração de 37 páginas.
- Workflow de PR acrescenta instalação pelo lock, testes, audit de produção,
  lint e build, sem publicação.

## Findings residuais e limite de escopo

A auditoria completa ainda aponta 13 pacotes de desenvolvimento: 1 baixo,
7 moderados, 4 altos e 1 crítico. Os 13 pacotes são @babel/core,
@typescript-eslint/eslint-plugin, @typescript-eslint/parser,
@typescript-eslint/type-utils, @typescript-eslint/typescript-estree,
@typescript-eslint/utils, brace-expansion, browserslist, cross-spawn, js-yaml,
minimatch, typescript-eslint e zod.
A ocorrência crítica residual é cross-spawn (execução de comandos no Windows,
GHSA-ghv9-86vm-4v8m); não integra a árvore de produção, mas afeta ferramentas
locais/CI nas condições do advisory.

`npm audit fix --dry-run --ignore-scripts` propõe correções dentro das linhas
atuais para vários deles, mas também `minimatch` 10.2.5 → 11.0.13 pela atualização
de typescript-eslint 8.59.3 → 8.76.0. Esse plano não foi aplicado.
A decisão de escopo foi abrir este PR limitado às sete dependências de produção
já corrigidas e tratar desenvolvimento em outro PR autorizado. A major
transitiva de minimatch permanece fora desta alteração.

Nenhum `.env`, segredo, banco ou dado operacional foi copiado. Não houve
alteração de Vercel, produção, merge, release ou deploy direto. A integração
existente pode criar preview automaticamente após o push; nenhum segredo ou
dado de produção foi adicionado a esta branch.
