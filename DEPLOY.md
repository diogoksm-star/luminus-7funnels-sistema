# Deploy luminus OS

## Antes de subir

```powershell
npm run lint
npm run build
```

Confira tambem:

- `.env.local` nao deve ir para o GitHub.
- `Relatorio/` dentro do app deve conter HTML/manifestos deployaveis.
- Arquivos em `fontes/` devem ficar privados quando tiverem leads ou dados sensiveis.

## GitHub

```powershell
git status
git add .
git commit -m "prepare luminus os for deploy"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/SEU_REPO.git
git push -u origin main
```

Use repositorio privado se houver qualquer chance de dados de cliente entrarem no projeto.

## Vercel

1. Importar o repositorio no painel da Vercel.
2. Framework: Next.js.
3. Build command: `npm run build`.
4. Configurar env vars:

```txt
AUTH_USERNAME=
AUTH_PASSWORD=
AUTH_SECRET=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
CRON_SECRET=
```

`AUTH_SECRET` e `CRON_SECRET` devem ser valores longos e aleatorios.

## Hostinger -> Vercel

Compre o dominio na Hostinger e adicione esse dominio no projeto da Vercel.

Depois, na Hostinger, configure o DNS conforme a Vercel pedir:

- dominio raiz/apex: normalmente `A` para `76.76.21.21`
- subdominio: normalmente `CNAME` para o alvo indicado pela Vercel

Sempre confira o valor exato no painel da Vercel para o dominio adicionado.

## Dominios de relatorio

Cada relatorio tem um `manifest.json` com `slug`, `publication.domain` e `publication.suggestedDomain`.

Sem dominio proprio:

```txt
https://dominio-principal.com/r/clube-carvao-2026-06-01
```

Com dominio proprio:

```txt
relatorio-clube-carvao.com
```

ou:

```txt
clube-carvao.relatorios.seudominio.com
```

Depois de apontar esse dominio para a Vercel, preencher `publication.domain` no manifesto. Quando esse dominio acessar `/`, o app detecta o host e entrega o relatorio correspondente.

