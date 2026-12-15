# FakNoi Public Code Library

FakNoi is a public code library built with Next.js and Supabase. Visitors can
browse active code and post code without a sign-in prompt. Anonymous posts are
owned by the browser session that created them; account sign-in can preserve
that ownership when the anonymous session is linked to an identity.

## Local development

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, then run:

```bash
npm install
npm run dev
```

Enable anonymous sign-in in Supabase before testing anonymous uploads.

## Verification

```bash
npm test
npm run typecheck
npm run lint
npm run build
npm run test:e2e
```
