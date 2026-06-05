# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Arbitrum Proof of Intent — pnpm monorepo with two packages:
- `packages/contracts/` — Foundry (Solidity `^0.8.24`)
- `packages/web/` — React 19 + Vite + wagmi/viem/RainbowKit, deploys to GitHub Pages

No backend. Frontend reads contract events directly from chain.

## Commands

Run from repo root:

```bash
pnpm contracts:test   # forge test
pnpm web:dev          # Vite dev server
pnpm web:build        # tsc -b && vite build
pnpm lint             # ESLint (web package only)
```

Direct in `packages/contracts/`:
```bash
forge test
forge build
forge fmt
```

## Environment

`packages/web/.env.local` required (not committed):
```
VITE_POI_BOARD_ADDRESS=0x5b73C5498c1E3b4dbA84de0F1833c4a029d90519
VITE_POI_TOKEN_ADDRESS=0x7FA9385bE102ac3EAc297483Dd6233D62b3e1496
VITE_ARBITRUM_SEPOLIA_RPC_URL=https://sepolia-rollup.arbitrum.io/rpc
```

Legacy v0.1: `IntentBoard` at `0x78dDE3176c03357281BF737B7FD98A665fEA3cC0` (historical, no longer used by frontend).

## Non-Obvious Gotchas

- **GitHub Pages base path**: `vite.config.ts` sets base to `/arb-proof-of-intent/` when `GITHUB_PAGES=true`. Local dev uses `/`. Don't hardcode paths.
- **TypeScript strict**: `noUnusedLocals` and `noUnusedParameters` are on — unused vars break the build.
- **RainbowKit CSS**: Must import `@rainbow-me/rainbowkit/styles.css` or wallet UI breaks.
- **Contract events only**: No indexer/backend. All data comes from `getLogs` / wagmi hooks reading `IntentBoard` events on Arbitrum Sepolia.
- **Deployment artifacts**: `packages/contracts/broadcast/` contains deployed contract addresses.

## TypeScript Style

Strict mode. Target ES2023. ESLint flat config (`eslint.config.js` in `packages/web/`).
