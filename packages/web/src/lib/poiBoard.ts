const configuredAddress = import.meta.env.VITE_POI_BOARD_ADDRESS;

if (!configuredAddress) {
  throw new Error("Missing VITE_POI_BOARD_ADDRESS");
}

export const poiBoardAddress = configuredAddress as `0x${string}`;

export const CommitmentStatus = { Open: 0, Completed: 1, Penalized: 2 } as const;
export type CommitmentStatusValue = (typeof CommitmentStatus)[keyof typeof CommitmentStatus];

export const poiBoardAbi = [
  {
    type: "function",
    name: "createCommitment",
    stateMutability: "payable",
    inputs: [
      { name: "title", type: "string" },
      { name: "description", type: "string" },
      { name: "link", type: "string" },
      { name: "deadline", type: "uint256" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "complete",
    stateMutability: "nonpayable",
    inputs: [{ name: "commitmentId", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "donate",
    stateMutability: "payable",
    inputs: [{ name: "commitmentId", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "attest",
    stateMutability: "nonpayable",
    inputs: [{ name: "commitmentId", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "penalize",
    stateMutability: "nonpayable",
    inputs: [{ name: "commitmentId", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "withdraw",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },
  {
    type: "function",
    name: "getCommitmentCount",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "commitments",
    stateMutability: "view",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [
      { name: "author", type: "address" },
      { name: "title", type: "string" },
      { name: "description", type: "string" },
      { name: "link", type: "string" },
      { name: "createdAt", type: "uint256" },
      { name: "deadline", type: "uint256" },
      { name: "stake", type: "uint256" },
      { name: "totalDonated", type: "uint256" },
      { name: "status", type: "uint8" },
    ],
  },
  {
    type: "function",
    name: "claimable",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "attestations",
    stateMutability: "view",
    inputs: [
      { name: "", type: "uint256" },
      { name: "", type: "address" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "attestationCount",
    stateMutability: "view",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "event",
    name: "CommitmentCreated",
    inputs: [
      { name: "commitmentId", type: "uint256", indexed: true },
      { name: "author", type: "address", indexed: true },
      { name: "title", type: "string", indexed: false },
      { name: "deadline", type: "uint256", indexed: false },
      { name: "stake", type: "uint256", indexed: false },
      { name: "createdAt", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "CommitmentCompleted",
    inputs: [
      { name: "commitmentId", type: "uint256", indexed: true },
      { name: "author", type: "address", indexed: true },
      { name: "completedAt", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "Donated",
    inputs: [
      { name: "commitmentId", type: "uint256", indexed: true },
      { name: "donor", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "Attested",
    inputs: [
      { name: "commitmentId", type: "uint256", indexed: true },
      { name: "attester", type: "address", indexed: true },
    ],
  },
  {
    type: "event",
    name: "Penalized",
    inputs: [
      { name: "commitmentId", type: "uint256", indexed: true },
      { name: "caller", type: "address", indexed: true },
      { name: "totalSlashed", type: "uint256", indexed: false },
      { name: "penalizedAt", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "Withdrawn",
    inputs: [
      { name: "recipient", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
] as const;
