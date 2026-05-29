import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { parseGwei } from "viem";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  useAccount,
  useReadContract,
  useReadContracts,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";

import { intentBoardAbi, intentBoardAddress } from "./lib/intentBoard";

type Intent = {
  id: number;
  author: `0x${string}`;
  title: string;
  description: string;
  link: string;
  createdAt: bigint;
  completed: boolean;
};

const feeOverrides = {
  maxFeePerGas: parseGwei("0.05"),
  maxPriorityFeePerGas: parseGwei("0.001"),
} as const;

function isSameAddress(addressA?: string, addressB?: string) {
  return addressA?.toLowerCase() === addressB?.toLowerCase();
}

function formatAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function formatTimestamp(timestamp: bigint) {
  return new Date(Number(timestamp) * 1000).toLocaleString();
}

function App() {
  const { address, isConnected } = useAccount();

  const [title, setTitle] = useState("Build on Arbitrum");
  const [description, setDescription] = useState(
    "Deploy and use my first useful open-source smart contract."
  );
  const [link, setLink] = useState("https://github.com/numbxs");
  const [lastAction, setLastAction] = useState<"create" | "complete" | null>(
    null
  );

  const {
    data: intentCount,
    refetch: refetchIntentCount,
    isLoading: isReadingCount,
  } = useReadContract({
    address: intentBoardAddress,
    abi: intentBoardAbi,
    functionName: "getIntentCount",
  });

  const intentIds = useMemo(() => {
    const count = Number(intentCount ?? 0n);
    return Array.from({ length: count }, (_, index) => BigInt(index));
  }, [intentCount]);

  const intentContracts = useMemo(
    () =>
      intentIds.map(
        (intentId) =>
          ({
            address: intentBoardAddress,
            abi: intentBoardAbi,
            functionName: "intents",
            args: [intentId],
          }) as const
      ),
    [intentIds]
  );

  const {
    data: intentResults,
    refetch: refetchIntents,
    isLoading: isReadingIntents,
  } = useReadContracts({
    contracts: intentContracts,
    query: {
      enabled: intentContracts.length > 0,
    },
  });

  const intents = useMemo(() => {
    if (!intentResults) return [];

    return intentResults
      .map((item, index) => {
        if (item.status !== "success") return null;

        const [author, title, description, link, createdAt, completed] =
          item.result as readonly [
            `0x${string}`,
            string,
            string,
            string,
            bigint,
            boolean,
          ];

        return {
          id: index,
          author,
          title,
          description,
          link,
          createdAt,
          completed,
        };
      })
      .filter((intent): intent is Intent => intent !== null)
      .reverse();
  }, [intentResults]);

  const {
    writeContract,
    data: hash,
    isPending: isWritePending,
    error: writeError,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  useEffect(() => {
    if (isConfirmed) {
      refetchIntentCount();
      refetchIntents();
    }
  }, [isConfirmed, refetchIntentCount, refetchIntents]);

  function handleCreateIntent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLastAction("create");

    writeContract({
      address: intentBoardAddress,
      abi: intentBoardAbi,
      functionName: "createIntent",
      args: [title, description, link],
      ...feeOverrides,
    });
  }

  function handleCompleteIntent(intentId: number) {
    setLastAction("complete");

    writeContract({
      address: intentBoardAddress,
      abi: intentBoardAbi,
      functionName: "completeIntent",
      args: [BigInt(intentId)],
      ...feeOverrides,
    });
  }

  const isBusy = isWritePending || isConfirming;

  return (
    <main className="page">
      <section className="hero">
        <div>
          <p className="eyebrow">Arbitrum Sepolia</p>
          <h1>Proof of Intent Board</h1>
          <p className="subtitle">
            Create public builder commitments onchain.
          </p>
        </div>

        <ConnectButton />
      </section>

      <section className="card">
        <h2>Contract</h2>

        <p>
          <strong>Address:</strong>{" "}
          <a
            href={`https://sepolia.arbiscan.io/address/${intentBoardAddress}`}
            target="_blank"
            rel="noreferrer"
          >
            {intentBoardAddress}
          </a>
        </p>

        <p>
          <strong>Connected wallet:</strong>{" "}
          {isConnected && address ? formatAddress(address) : "Not connected"}
        </p>

        <p>
          <strong>Total intents:</strong>{" "}
          {isReadingCount ? "Loading..." : intentCount?.toString() ?? "0"}
        </p>

        <button
          className="secondary"
          onClick={() => {
            refetchIntentCount();
            refetchIntents();
          }}
        >
          Refresh
        </button>
      </section>

      <section className="card">
        <h2>Create intent</h2>

        <form onSubmit={handleCreateIntent} className="form">
          <label>
            Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              required
            />
          </label>

          <label>
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1000}
              required
            />
          </label>

          <label>
            Link
            <input
              value={link}
              onChange={(event) => setLink(event.target.value)}
              placeholder="https://github.com/..."
            />
          </label>

          <button type="submit" disabled={!isConnected || isBusy}>
            {!isConnected
              ? "Connect wallet first"
              : isWritePending && lastAction === "create"
                ? "Waiting for wallet..."
                : isConfirming && lastAction === "create"
                  ? "Confirming..."
                  : "Create intent"}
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
              {formatAddress(hash)}
            </a>
          </p>
        )}

        {isConfirmed && (
          <p className="success">
            Transaction confirmed. The list should update automatically.
          </p>
        )}

        {writeError && <p className="error">{writeError.message}</p>}
      </section>

      <section className="card">
        <h2>Intents</h2>

        {isReadingIntents && <p className="muted">Loading intents...</p>}

        {!isReadingIntents && intents.length === 0 && (
          <p className="empty">No intents yet. Create the first one.</p>
        )}

        <div className="intent-list">
          {intents.map((intent) => {
            const isAuthor = isSameAddress(intent.author, address);

            return (
              <article key={intent.id} className="intent-card">
                <div className="intent-header">
                  <div>
                    <p className="intent-id">Intent #{intent.id}</p>
                    <h3>{intent.title}</h3>
                  </div>

                  <span
                    className={
                      intent.completed ? "status completed" : "status open"
                    }
                  >
                    {intent.completed ? "Completed" : "Open"}
                  </span>
                </div>

                <p>{intent.description}</p>

                {intent.link && (
                  <p>
                    <a href={intent.link} target="_blank" rel="noreferrer">
                      {intent.link}
                    </a>
                  </p>
                )}

                <p className="meta">
                  Author:{" "}
                  <a
                    href={`https://sepolia.arbiscan.io/address/${intent.author}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {formatAddress(intent.author)}
                  </a>{" "}
                  · Created: {formatTimestamp(intent.createdAt)}
                </p>

                {isAuthor && !intent.completed && (
                  <button
                    onClick={() => handleCompleteIntent(intent.id)}
                    disabled={isBusy}
                  >
                    {isWritePending && lastAction === "complete"
                      ? "Waiting for wallet..."
                      : isConfirming && lastAction === "complete"
                        ? "Confirming..."
                        : "Mark complete"}
                  </button>
                )}

                {!isAuthor && !intent.completed && (
                  <p className="muted">
                    Only the author can mark this intent complete.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

export default App;