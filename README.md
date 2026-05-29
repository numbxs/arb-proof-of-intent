
# Proof of Intent Board



An open-source Arbitrum app for builders to publish public commitments, progress updates, and completion proofs onchain.



## Why



Builders often share intentions and progress across fragmented platforms like GitHub, X, Telegram, Discord, and hackathon pages.



This project explores a simple onchain primitive:



> A builder can publicly commit to an intent, link supporting work, and later mark it completed.



The first version is intentionally simple. The goal is to learn, ship, and create a base that can later support attestations, reputation, and privacy-preserving proofs.



## Current MVP



- Create builder intents on Arbitrum Sepolia

- Store title, description, link, author, timestamp, and completion status

- Read all intents from the frontend

- Mark your own intents as completed

- View contract and transactions on Arbiscan



## Tech Stack



- Solidity

- Foundry

- Arbitrum Sepolia

- React

- TypeScript

- Vite

- wagmi

- viem

- RainbowKit

- pnpm



## Deployed Contract



Network: Arbitrum Sepolia



Contract:



```txt

0x78dDE3176c03357281BF737B7FD98A665fEA3cC0

```



Explorer:



```txt

https://sepolia.arbiscan.io/address/0x78dDE3176c03357281BF737B7FD98A665fEA3cC0

```



## Local Setup



Clone the repo:



```bash

git clone <repo-url>

cd arbitrum-proof-of-intent

```



Install frontend dependencies:



```bash

cd packages/web

pnpm install

cp .env.example .env.local

pnpm run dev

```



Run contract tests:



```bash

cd packages/contracts

forge test

```



Or from the repo root:



```bash

pnpm contracts:test

pnpm web:build

pnpm web:dev

```



## Environment Variables



Frontend environment variables live in:



```txt

packages/web/.env.local

```



Example:



```env

VITE_INTENT_BOARD_ADDRESS=0x78dDE3176c03357281BF737B7FD98A665fEA3cC0

VITE_ARBITRUM_SEPOLIA_RPC_URL=https://sepolia-rollup.arbitrum.io/rpc

```



## Project Structure



```txt

arbitrum-proof-of-intent/

  packages/

    contracts/

      src/

      test/

      script/

    web/

      src/

      public/

  docs/

```

## Live Demo
https://numbxs.github.io/arb-proof-of-intent/

## Roadmap



### v0.1



- Basic smart contract

- Contract tests

- Arbitrum Sepolia deployment

- Frontend wallet connection

- Create intents

- Read intents

- Complete intents



### v0.2



- Better event-based indexing

- Intent tags

- Better user profiles

- Filter by author

- Frontend deployment



### v0.3



- Attestations

- GitHub-linked proof

- Farcaster/X sharing

- Optional privacy-preserving proof experiments



## License



MIT

