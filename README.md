# OptraCare website

Production Next.js website for OptraCare Ortho Sports Clinic.

## Run locally

```bash
npm ci
npm run build
npm start
```

## Structure

- `app/` - routes, API handlers, metadata and crawl files
- `components/` - site shell, runtime and lead form code
- `content/` - sanitized page content and frontmatter
- `data/pages/` - generated page assets used by the renderer
- `lib/` - site facts, content loading, schema and WhatsApp helpers
- `public/` - production images, brand files and static files
- `proxy.ts` - redirects, legacy 410s and image negotiation

For an indexable production deployment, set `NEXT_PUBLIC_ALLOW_INDEXING=true`.
