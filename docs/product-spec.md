
# Product Spec: Proof of Intent Board



## Summary



Proof of Intent Board is an open-source Arbitrum app where builders can create public onchain commitments and mark them completed.



## Problem



Builders often want to prove progress, credibility, and consistency, but their work history is fragmented across platforms.



Existing reputation systems are often either too centralized, too noisy, or too complex for early builders.



## Target Users



- Hackathon builders

- Open-source contributors

- Web3 developers

- People learning in public

- Early-stage teams looking for lightweight accountability



## Core User Story



As a builder, I want to publish an intent onchain so others can see what I committed to and whether I completed it.



## MVP Scope



### In Scope



- Connect wallet

- Create intent

- Read all intents

- Mark own intent as complete

- Link to GitHub, demo, writeup, or transaction

- Deploy contract on Arbitrum Sepolia



### Out of Scope



- Tokens

- Payments

- User custody of funds

- Complex reputation scoring

- ZK proofs

- Mainnet deployment

- Editable/deletable intents



## Smart Contract Model



Each intent contains:



- author

- title

- description

- link

- createdAt

- completed



Only the author can mark their own intent complete.



## Success Criteria



The MVP is successful when a user can:



1. Connect a wallet

2. Create an intent from the browser

3. See the intent in the list

4. Mark the intent complete

5. Verify the actions on Arbiscan



## Future Ideas



- Endorsements

- Evidence links

- GitHub verification

- Attestations

- Anonymous proof of group membership

- Builder profile pages

- Event-based indexer

