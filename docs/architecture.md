
# Architecture



## Overview



Proof of Intent Board has two main components:



1. Solidity smart contract deployed to Arbitrum Sepolia

2. React frontend that reads and writes to the contract through the user's wallet



## Contract



`IntentBoard.sol`



Responsibilities:



- Store intents

- Emit creation/completion events

- Enforce that only the author can complete an intent



## Frontend



The frontend uses:



- React for UI

- wagmi for wallet and contract hooks

- viem for EVM utilities

- RainbowKit for wallet connection UI

- Vite for local development/builds



## Network



Current network:



```txt

Arbitrum Sepolia

Chain ID: 421614

RPC: https://sepolia-rollup.arbitrum.io/rpc

Explorer: https://sepolia.arbiscan.io

```



## Data Flow



### Create Intent



```txt

User fills form

→ Frontend calls createIntent

→ MetaMask signs transaction

→ Transaction is sent to Arbitrum Sepolia

→ Contract stores intent

→ Frontend refreshes intent list

```



### Complete Intent



```txt

Author clicks Mark complete

→ Frontend calls completeIntent

→ MetaMask signs transaction

→ Contract checks msg.sender == author

→ Contract marks intent completed

→ Frontend refreshes intent list

```



## Current Limitations



- Frontend reads intents by calling `intents(id)` for each ID

- This is okay for the MVP but will not scale well

- Later versions should use events or an indexer

- No profile system yet

- No moderation

- No spam prevention

