# Deployment checks

Run these checks in the target environment:

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run db:generate
npm run db:migrate
npm run db:seed
npm run db:verify-seed
npm run test:e2e
```

After starting the production server, request `/api/health` and confirm a 200 response. `scripts/db-reset.ts` only allows localhost database names containing `campusmart` or `test`. Database migration and seed checks require a disposable PostgreSQL database.
