import { useMemo } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useReadContract, useReadContracts } from "wagmi";

import { poiBoardAbi, poiBoardAddress } from "./lib/poiBoard";
import { ClaimableBalance } from "./components/ClaimableBalance";
import { CommitmentCard } from "./components/CommitmentCard";
import { CreateCommitmentForm } from "./components/CreateCommitmentForm";
import { TokenBalance } from "./components/TokenBalance";

type Commitment = {
  id: number;
  author: `0x${string}`;
  title: string;
  description: string;
  link: string;
  createdAt: bigint;
  deadline: bigint;
  stake: bigint;
  totalDonated: bigint;
  status: number;
};

function App() {
  const { address, isConnected } = useAccount();

  const {
    data: commitmentCount,
    refetch: refetchCount,
    isLoading: isLoadingCount,
  } = useReadContract({
    address: poiBoardAddress,
    abi: poiBoardAbi,
    functionName: "getCommitmentCount",
  });

  const commitmentContracts = useMemo(() => {
    const count = Number(commitmentCount ?? 0n);
    return Array.from({ length: count }, (_, i) => ({
      address: poiBoardAddress,
      abi: poiBoardAbi,
      functionName: "commitments" as const,
      args: [BigInt(i)] as const,
    }));
  }, [commitmentCount]);

  const {
    data: commitmentResults,
    refetch: refetchCommitments,
    isLoading: isLoadingCommitments,
  } = useReadContracts({
    contracts: commitmentContracts,
    query: { enabled: commitmentContracts.length > 0 },
  });

  const commitments = useMemo<Commitment[]>(() => {
    if (!commitmentResults) return [];

    return commitmentResults
      .map((item, index) => {
        if (item.status !== "success") return null;

        const [
          author,
          title,
          description,
          link,
          createdAt,
          deadline,
          stake,
          totalDonated,
          status,
        ] = item.result as readonly [
          `0x${string}`,
          string,
          string,
          string,
          bigint,
          bigint,
          bigint,
          bigint,
          number,
        ];

        return {
          id: index,
          author,
          title,
          description,
          link,
          createdAt,
          deadline,
          stake,
          totalDonated,
          status,
        };
      })
      .filter((c): c is Commitment => c !== null)
      .reverse();
  }, [commitmentResults]);

  function refetchAll() {
    refetchCount();
    refetchCommitments();
  }

  const isLoading = isLoadingCount || isLoadingCommitments;

  return (
    <main className="page">
      <section className="hero">
        <div>
          <p className="eyebrow">Arbitrum Sepolia</p>
          <h1>Proof of Intent Board</h1>
          <p className="subtitle">
            Make public commitments. Back them with ETH. Earn POI tokens when you deliver.
          </p>
        </div>

        <div className="hero-wallet">
          <ConnectButton />
          {isConnected && address && <TokenBalance address={address} />}
        </div>
      </section>

      {isConnected && address && (
        <ClaimableBalance address={address} onClaimed={refetchAll} />
      )}

      <section className="card">
        <h2>Board</h2>

        <p>
          <strong>Contract:</strong>{" "}
          <a
            href={`https://sepolia.arbiscan.io/address/${poiBoardAddress}`}
            target="_blank"
            rel="noreferrer"
          >
            {poiBoardAddress}
          </a>
        </p>

        <p>
          <strong>Connected:</strong>{" "}
          {isConnected && address ? address : "Not connected"}
        </p>

        <p>
          <strong>Total commitments:</strong>{" "}
          {isLoadingCount ? "Loading..." : commitmentCount?.toString() ?? "0"}
        </p>

        <button className="secondary" onClick={refetchAll}>
          Refresh
        </button>
      </section>

      <CreateCommitmentForm onCreated={refetchAll} />

      <section className="card">
        <h2>Commitments</h2>

        {isLoading && <p className="muted">Loading commitments...</p>}

        {!isLoading && commitments.length === 0 && (
          <p className="empty">No commitments yet. Create the first one.</p>
        )}

        <div className="intent-list">
          {commitments.map((commitment) => (
            <CommitmentCard
              key={commitment.id}
              commitment={commitment}
              connectedAddress={address}
              onAction={refetchAll}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

export default App;
