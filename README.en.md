# Rotina Mágica — Google AI Studio prototype

A repository containing an implementation/prototype of Rotina Mágica, a children's routine application built around missions, stars, rewards, and guardian supervision.

## Documented scope

- React 19 and TypeScript interface with Tailwind CSS v4.
- Express server integrated with Vite.
- Guardian authentication and family-level data isolation described in the project documentation.
- Password and guardian PIN hashing using scrypt.
- Single-use password recovery tokens with expiration and hashed storage.
- Local JSON persistence and a documented PostgreSQL/Supabase schema.
- Stripe checkout and webhook workflows described in the code/documentation.

## Run and validate

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
```

Check `package.json` for the exact scripts available in the current branch. Do not enable real payments without server-side credentials, webhook testing, external approval, and explicit authorization.

## Relationship to other repositories

This repository appears to represent a version or development stage related to [Rotina Mágica](https://github.com/kovacsruan-stack/rotina-magica). Compare history, contents, and purpose before consolidating or archiving either repository.

## Security and privacy

Because this product involves children's data, keep this repository private until data, guardian authentication, family isolation, retention, and Git history have been audited. Never publish real test data or credentials.

## Status

Prototype/development version. Do not assume feature parity with the main Rotina Mágica repository or production readiness.

## AI-assisted development (Vibecoding)

This project is built using Vibecoding, an AI-assisted software development approach. AI tools support solution exploration, implementation, refactoring, documentation, and testing. Requirements, architecture decisions, code review, technical validation, and accountability for the result remain under human direction. AI assistance does not replace tests, security review, or functional validation.

## Languages

- [Português (Brasil)](README.pt-BR.md)
- [English](README.en.md)

## Documentation index

Browse the [English index](docs/README.en.md) or [Portuguese index](docs/README.md) for project structure, database security, validation, privacy, and the relationship with the main Rotina Mágica repository.
