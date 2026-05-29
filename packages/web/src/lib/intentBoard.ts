const configuredIntentBoardAddress = import.meta.env.VITE_INTENT_BOARD_ADDRESS;

if (!configuredIntentBoardAddress) {
  throw new Error("Missing VITE_INTENT_BOARD_ADDRESS");
}

export const intentBoardAddress =
  configuredIntentBoardAddress as `0x${string}`;  
export const intentBoardAbi = [
  {
    type: "function",
    name: "createIntent",
    stateMutability: "nonpayable",
    inputs: [
      { name: "title", type: "string" },
      { name: "description", type: "string" },
      { name: "link", type: "string" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "completeIntent",
    stateMutability: "nonpayable",
    inputs: [{ name: "intentId", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "getIntentCount",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "intents",
    stateMutability: "view",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [
      { name: "author", type: "address" },
      { name: "title", type: "string" },
      { name: "description", type: "string" },
      { name: "link", type: "string" },
      { name: "createdAt", type: "uint256" },
      { name: "completed", type: "bool" },
    ],
  },
] as const;