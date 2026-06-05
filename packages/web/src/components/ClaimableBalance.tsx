import { formatEther } from "viem";
import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { poiBoardAbi, poiBoardAddress } from "../lib/poiBoard";

type Props = {
  address: `0x${string}`;
  onClaimed?: () => void;
};

export function ClaimableBalance({ address, onClaimed }: Props) {
  const { data: claimable, refetch } = useReadContract({
    address: poiBoardAddress,
    abi: poiBoardAbi,
    functionName: "claimable",
    args: [address],
  });

  const { writeContract, data: hash, isPending } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash });

  if (isConfirmed) {
    refetch();
    onClaimed?.();
  }

  if (!claimable || claimable === 0n) return null;

  return (
    <div className="claimable-banner">
      <span>
        Claimable: <strong>{formatEther(claimable)} ETH</strong>
      </span>
      <button
        className="secondary"
        disabled={isPending || isConfirming}
        onClick={() =>
          writeContract({
            address: poiBoardAddress,
            abi: poiBoardAbi,
            functionName: "withdraw",
          })
        }
      >
        {isPending ? "Waiting..." : isConfirming ? "Confirming..." : "Claim ETH"}
      </button>
    </div>
  );
}
