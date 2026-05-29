import { createConfig, http } from "wagmi";
import { arbitrumSepolia } from "wagmi/chains";
import { injected } from "wagmi/connectors";

const arbitrumSepoliaRpcUrl = import.meta.env.VITE_ARBITRUM_SEPOLIA_RPC_URL;

if (!arbitrumSepoliaRpcUrl) {
  throw new Error("Missing VITE_ARBITRUM_SEPOLIA_RPC_URL");
}

export const config = createConfig({
  chains: [arbitrumSepolia],
  connectors: [injected()],
  transports: {
    [arbitrumSepolia.id]: http(arbitrumSepoliaRpcUrl),
  },
});