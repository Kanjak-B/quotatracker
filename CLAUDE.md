# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Source of truth

- `prompt/00-regles-et-methode.md`: working rules (git, code quality, design, CI/CD, docs). Read first.
- `prompt/01-fondations.md`, `02-ecrans.md`, `03-sms-et-livraison.md`: phase specs. Only start a phase once the user has sent it.
- `doc/context-app.md`: product context. `doc/exemple_quota_internet_2026-12_2027-01.md`: reference dataset for tests.

## Current state

Expo SDK 58 starter (`index.ts` → `App.tsx`), npm. No Expo Router, `src/`, lint, or tests yet (added in phase 1).

## Commands

`npm start` / `npm run android`. Phase 1 adds `lint`, `typecheck`, `format`, `test` scripts (Jest + `jest-expo`); single test: `npx jest <path>` or `npx jest -t "<name>"`.
