# Cloudflare deployment policy

## Credential boundary

This repository is public. GitHub Actions is used for source verification only and must not receive Cloudflare or client-service credentials.

- Do not add Cloudflare API tokens, account identifiers used as deployment credentials, Supabase secret keys, service-role keys, publishable keys, database passwords, or client access tokens to GitHub Actions secrets or variables.
- Do not commit `.env`, `.env.local`, `.dev.vars`, Wrangler state, credential files, or local audit output.
- Keep real values in the client-owned provider console or the developer's ignored local environment files.
- Never copy credentials between client projects.
- The public Supabase URL is an endpoint identifier, not a password. Still prefer server-only Worker bindings for this project to avoid publishing unnecessary client configuration.

## CI behavior

`.github/workflows/deploy-cloudflare.yml` is retained as a historical workflow path, but it now performs build verification only. It runs lint, type checks, unit tests, the Next.js production build, and the OpenNext Worker build. It does not authenticate to Cloudflare, upload a Worker, or deploy.

The general CI and SEO workflows continue to run independently.

## Local production deployment

Deployment is an explicit local operator action. Before deploying:

1. Confirm the active repository, branch, diff, tests, and production build.
2. Confirm the correct Cloudflare account and the `velvet-salon-spa` Worker are selected.
3. Confirm the Worker has the required client-specific server-side bindings in the Cloudflare dashboard. Store privileged Supabase keys only as Worker secrets.
4. Do not place secret values in command arguments, shell history, source files, screenshots, or support messages.

Authenticate Wrangler locally using the interactive login flow:

```powershell
npx.cmd wrangler whoami
```

To configure a Worker secret, run the command without putting the value on the command line; Wrangler prompts for the value:

```powershell
npx.cmd wrangler secret put SUPABASE_SECRET_KEY
```

Use only the secret names required by the deployed application. The actual values must be entered directly into the interactive prompt or managed in the Cloudflare dashboard. Never paste them into GitHub.

After reviewing and approving the production build, an operator may run:

```powershell
npm.cmd run deploy
```

This command performs a production deployment. Do not run it as part of automated CI.

## Local preview

Use an ignored local `.dev.vars` file for local Worker preview values when needed. Never commit that file. Keep a placeholder-only `.dev.vars.example` if a template is useful.

## Verification

For each change, record only whether a required binding is present, not its value. Logs and audit reports must not print credentials, access tokens, request authorization headers, booking personal data, or full environment dumps.
