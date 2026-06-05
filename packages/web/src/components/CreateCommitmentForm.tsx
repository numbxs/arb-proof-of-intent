import type { FormEvent } from "react";
import { useState } from "react";
import { parseEther, parseGwei } from "viem";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { poiBoardAbi, poiBoardAddress } from "../lib/poiBoard";
import { toUnixTimestamp } from "../lib/utils";

const feeOverrides = {
  maxFeePerGas: parseGwei("0.05"),
  maxPriorityFeePerGas: parseGwei("0.001"),
} as const;

type Props = {
  onCreated?: () => void;
};

export function CreateCommitmentForm({ onCreated }: Props) {
  const { isConnected } = useAccount();

  const [title, setTitle] = useState("Build on Arbitrum");
  const [description, setDescription] = useState(
    "Deploy and use my first useful open-source smart contract."
  );
  const [link, setLink] = useState("https://github.com/numbxs");
  const [stakeInput, setStakeInput] = useState("");
  const [deadlineInput, setDeadlineInput] = useState("");

  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash });

  if (isConfirmed) {
    onCreated?.();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const stakeWei = stakeInput ? parseEther(stakeInput) : 0n;
    const deadline = toUnixTimestamp(deadlineInput);

    writeContract({
      address: poiBoardAddress,
      abi: poiBoardAbi,
      functionName: "createCommitment",
      args: [title, description, link, deadline],
      value: stakeWei,
      ...feeOverrides,
    });
  }

  const isBusy = isPending || isConfirming;

  return (
    <section className="card">
      <h2>Create commitment</h2>

      <form onSubmit={handleSubmit} className="form">
        <label>
          Title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            required
          />
        </label>

        <label>
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={1000}
            required
          />
        </label>

        <label>
          Link
          <input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://github.com/..."
          />
        </label>

        <label>
          Stake (ETH) — optional
          <input
            type="number"
            min="0"
            step="0.001"
            value={stakeInput}
            onChange={(e) => setStakeInput(e.target.value)}
            placeholder="0.01"
          />
        </label>

        <label>
          Deadline — optional
          <input
            type="datetime-local"
            value={deadlineInput}
            onChange={(e) => setDeadlineInput(e.target.value)}
          />
        </label>

        <button type="submit" disabled={!isConnected || isBusy}>
          {!isConnected
            ? "Connect wallet first"
            : isPending
              ? "Waiting for wallet..."
              : isConfirming
                ? "Confirming..."
                : "Create commitment"}
        </button>
      </form>

      {hash && (
        <p>
          Transaction:{" "}
          <a
            href={`https://sepolia.arbiscan.io/tx/${hash}`}
            target="_blank"
            rel="noreferrer"
          >
            {hash.slice(0, 10)}...
          </a>
        </p>
      )}

      {isConfirmed && (
        <p className="success">Commitment created.</p>
      )}

      {error && <p className="error">{error.message}</p>}
    </section>
  );
}
