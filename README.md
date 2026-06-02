# luminus OS

Ecossistema proprietario da luminus em Next.js 16, React 19 e Tailwind v4.

## Zonas

- Publica: `/`, `/servicos`, `/trabalhos`, `/aplicar`
- Relatorios publicos: `/r/[slug]` e dominios configurados via manifesto
- Interna protegida: `/dashboard`, `/marca`, `/ofertas`, `/conteudo`, `/processos`, `/documentos`, `/relatorios`, `/midia`, `/clientes`, `/projetos`, `/entregas`, `/financeiro`

## Rodar local

```powershell
npm install
npm run dev
```

Abrir:

```txt
http://localhost:3000
```

## Acesso interno

Em desenvolvimento, as credenciais padrao sao:

- usuario: `equipe`
- senha: `luminus`

Em producao, configurar no ambiente:

```txt
AUTH_USERNAME
AUTH_PASSWORD
AUTH_SECRET
```

`AUTH_SECRET` e obrigatorio em producao.

## Verificacao

```powershell
npm run lint
npm run build
```

## Deploy

Leia `DEPLOY.md`.

## Relatorios

A pasta `Relatorio/` dentro do app guarda os manifestos e HTMLs deployaveis.

Cada relatorio segue:

```txt
Relatorio/
  clientes/
    cliente-slug/
      data-ou-periodo/
        manifest.json
        relatorio/
          index.html
```

Arquivos fonte como CSV/XLS/XLSX devem ficar privados quando tiverem leads ou dados sensiveis.

## Estrutura

- `src/app/(public)` e `src/app/(internal)` - rotas por zona
- `src/app/login/` - login e server actions
- `src/app/r/[slug]/` - publicacao isolada de relatorios
- `src/app/api/relatorios/[...path]/` - servidor dos HTMLs de relatorio
- `src/lib/auth.ts` e `src/proxy.ts` - auth da zona interna
- `src/lib/report-library.ts` - leitura da biblioteca de relatorios
- `src/components/` - UI, app shell e navegacao publica
- `supabase/` - schemas e migracoes SQL

