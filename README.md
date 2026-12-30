# ZAARLAY Web

Single-vendor e-commerce website for ZAARLAY, serving customers across Pakistan.

## Stack
- Next.js 16 App Router, React 19 and TypeScript
- Tailwind CSS v4
- Prisma ORM with PostgreSQL (Vercel Prisma Postgres preview)
- Zod validation
- Signed HTTP-only admin sessions

## Admin setup
- Open `/admin/setup` on the deployed site to create the first administrator.
- Choose and enter your own name, email and password (minimum 12 characters).
- The setup endpoint only works while no administrator exists.
- Sign in at `/admin/login`; dashboard: `/admin`.

## Environment variables
- `DATABASE_URL`: PostgreSQL connection string provided by Prisma Postgres.
- `AUTH_SECRET`: private random secret of at least 32 characters.
- `NEXT_PUBLIC_SITE_URL`: canonical public URL, if configured.

Never commit passwords, database credentials, or production secrets.

## Deployment
Vercel is being used as a temporary preview environment. Confirm the deployment build and database initialization before using the store. Vercel Hobby is restricted to personal/non-commercial use; do not operate a commercial customer-facing store on it. The intended production deployment is the owner's existing Hostinger plan, after verifying runtime and database compatibility.

## Checks
- `npm run build`
