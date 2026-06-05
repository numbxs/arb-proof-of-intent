import { formatUnits } from "viem";
import { useReadContract } from "wagmi";
import { poiTokenAbi, poiTokenAddress } from "../lib/poiToken";

type Props = {
  address: `0x${string}`;
};

export function TokenBalance({ address }: Props) {
  const { data: balance } = useReadContract({
    address: poiTokenAddress,
    abi: poiTokenAbi,
    functionName: "balanceOf",
    args: [address],
  });

  const formatted = balance !== undefined ? formatUnits(balance, 18) : "—";

  return (
    <span className="token-balance">
      {formatted} POI
    </span>
  );
}
