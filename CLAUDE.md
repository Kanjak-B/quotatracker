# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Source of truth

- `prompt/00-regles-et-methode.md`: working rules (git, code quality, design, CI/CD, docs). Read first.
- `prompt/01-fondations.md`, `02-ecrans.md`, `03-sms-et-livraison.md`: phase specs. Only start a phase once the user has sent it.
- `doc/architecture.md`, `doc/ecrans.md`, `doc/composants.md`, `doc/calculs.md`, `doc/format-sms.md`, `doc/ci-cd.md`: what is built so far (keep them in sync with the code).
- `doc/context-app.md`: product context. `doc/exemple_quota_internet_2026-12_2027-01.md`: reference dataset for tests.

## Current state

Expo SDK 58, npm, Expo Router (routes in `src/app/` are thin re-exports of screens in `src/features/`). Layout described in `doc/architecture.md`.

## Commands

`npm start`, `npm run lint` (`eslint .`), `npm run typecheck`, `npm run format`, `npm test` (Jest + `jest-expo`). Single test: `npx jest <path>` or `npx jest -t "<name>"`. `npx expo install … -- --dev` from Git Bash put packages in `dependencies`: check `package.json` after installing dev deps.


Le commit toujours en francais, conventional commit.