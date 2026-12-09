# Documentation — Google AI Studio Projects

Index for the Rotina Mágica implementation/prototype originating in Google AI Studio. Treat this repository as a separate development stage/prototype related to the main project, not as an automatically equivalent copy.

## Start here

| Goal | Document |
|---|---|
| Understand documented scope and architecture | [Main README](../README.md) |
| Review status and limitations | [Project status](../PROJECT_STATUS.md) |
| Review upcoming work | [Roadmap](../ROADMAP.md) |
| Review general security | [Security policy](../SECURITY.md) |
| Understand database security and RLS | [RLS security architecture](../db/RLS_SECURITY_ARCHITECTURE.md) |
| Review schema | [SQL schema](../db/schema.sql) |
| Review guardian PIN migration | [Migration 0002](../db/migrations/0002_parent_pin_security_migration.sql) |

## Project structure

### Application
- `src/App.tsx` and `src/main.tsx` — application entry and composition.
- `src/components/` — child experience, mascot, missions, authentication, and guardian dashboard.
- `src/domain/` — business rules, security, types, and tests.
- `src/index.css` — global styles.
- `index.html` — web document and metadata.

### Backend and persistence
- `server.ts` — Express server and API.
- `server/store.ts` — local persistence.
- `db/schema.sql` — reference schema.
- `db/migrations/` — versioned SQL scripts.
- `data/` — local data directory; do not commit personal or family data.

### Configuration and automation
- `package.json`, `tsconfig.json`, `vite.config.ts` — scripts and configuration.
- `.env.example` — variable names without secrets.
- `.github/workflows/` — audit and history/security workflows.

## Validation

Check the scripts actually available in `package.json`:

```bash
npm test
npm run lint
npm run build
```

Do not assume commands or test results from the other Rotina Mágica repository apply to this implementation.

## Relationship to the main repository

[Rotina Mágica](https://github.com/kovacsruan-stack/rotina-magica) is a separate repository with its own structure and history. Before consolidating, archiving, or synchronizing code:
1. compare Git histories and implementation origins;
2. compare business rules, authentication, and data models;
3. identify differences in schemas, migrations, APIs, and environment variables;
4. run tests and homologation on the resulting version;
5. preserve evidence and references to each source.

## Security and privacy

- The product involves children and guardian data; keep the repository private until data, fixtures, logs, images, and Git history have been audited.
- The existence of SQL schemas and migrations does not prove the server uses PostgreSQL/Supabase as its active persistence layer.
- Validate guardian authentication, family-level isolation, server-side authorization, retention, deletion, and backups before real-world use.
- Never publish secrets, tokens, real data, exports, or database files.
- History audit/rewrite workflows are separate processes; do not execute them without a validated backup, target review, and explicit authorization.

## Maintenance conventions

1. Update this index when documentation is added.
2. Preserve paths used by imports, scripts, CI, schemas, and migrations.
3. Do not reorder or rewrite applied migrations without a compatibility strategy.
4. Distinguish prototype, implementation, local testing, homologation, and production.
5. Keep Vibecoding transparent; review, decisions, testing, and technical accountability remain human responsibilities.

## Contributor and agent instructions

Read the repository-specific [AGENTS.md](../AGENTS.md) before changing code, documentation, or infrastructure. It defines project scope, validation commands, security boundaries, generated-file policy, and safe structural-change criteria.


## Root file catalog

- [Root file catalog](ROOT_FILE_CATALOG.md) — purpose of root-level manifests, server, build, and security configuration.
