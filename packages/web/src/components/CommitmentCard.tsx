import { useState } from "react";
import { formatEther, parseEther, parseGwei } from "viem";
import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { CommitmentStatus, poiBoardAbi, poiBoardAddress } from "../lib/poiBoard";
import {
  formatAddress,
  formatDeadline,
  formatTimestamp,
  isSameAddress,
  isDeadlinePassed,
} from "../lib/utils";

const feeOverrides = {
  maxFeePerGas: parseGwei("0.05"),
  maxPriorityFeePerGas: parseGwei("0.001"),
} as const;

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

type Props = {
  commitment: Commitment;
  connectedAddress?: `0x${string}`;
  onAction?: () => void;
};

export function CommitmentCard({ commitment, connectedAddress, onAction }: Props) {
  const isAuthor = isSameAddress(commitment.author, connectedAddress);
  const isOpen = commitment.status === CommitmentStatus.Open;
  const canPenalize =
    isOpen &&
    commitment.deadline > 0n &&
    isDeadlinePassed(commitment.deadline);

  const [donateInput, setDonateInput] = useState("");
  const [showDonateForm, setShowDonateForm] = useState(false);

  // Read attestation state for connected wallet
  const { data: hasAttested } = useReadContract({
    address: poiBoardAddress,
    abi: poiBoardAbi,
    functionName: "attestations",
    args: [BigInt(commitment.id), connectedAddress ?? "0x0000000000000000000000000000000000000000"],
    query: { enabled: !!connectedAddress },
  });

  const {
    writeContract,
    data: hash,
    isPending,
    reset,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash });

  if (isConfirmed) {
    reset();
    onAction?.();
  }

  const isBusy = isPending || isConfirming;

  const statusLabel =
    commitment.status === CommitmentStatus.Completed
      ? "Completed"
      : commitment.status === CommitmentStatus.Penalized
        ? "Penalized"
        : "Open";

  const statusClass =
    commitment.status === CommitmentStatus.Completed
      ? "status completed"
      : commitment.status === CommitmentStatus.Penalized
        ? "status penalized"
        : "status open";

  function callWrite(fn: () => void) {
    fn();
  }

  return (
    <article className="intent-card">
      <div className="intent-header">
        <div>
          <p className="intent-id">Commitment #{commitment.id}</p>
          <h3>{commitment.title}</h3>
        </div>
        <span className={statusClass}>{statusLabel}</span>
      </div>

      <p>{commitment.description}</p>

      {commitment.link && (
        <p>
          <a href={commitment.link} target="_blank" rel="noreferrer">
            {commitment.link}
          </a>
        </p>
      )}

      <p className="meta">
        Author:{" "}
        <a
          href={`https://sepolia.arbiscan.io/address/${commitment.author}`}
          target="_blank"
          rel="noreferrer"
        >
          {formatAddress(commitment.author)}
        </a>{" "}
        · Created: {formatTimestamp(commitment.createdAt)}
      </p>

      {commitment.deadline > 0n && (
        <p className="meta">
          Deadline: {formatDeadline(commitment.deadline)}
          {canPenalize && <span className="badge-expired"> · Expired</span>}
        </p>
      )}

      {(commitment.stake > 0n || commitment.totalDonated > 0n) && (
        <p className="meta">
          {commitment.stake > 0n && <>Stake: {formatEther(commitment.stake)} ETH</>}
          {commitment.stake > 0n && commitment.totalDonated > 0n && " · "}
          {commitment.totalDonated > 0n && (
            <>Donations: {formatEther(commitment.totalDonated)} ETH</>
          )}
        </p>
      )}

      <p className="meta">
        Attestations: {commitment.status === CommitmentStatus.Open ? <AttestedCount id={commitment.id} /> : "—"}
      </p>

      {/* Author actions */}
      {isAuthor && isOpen && (
        <button
          onClick={() =>
            callWrite(() =>
              writeContract({
                address: poiBoardAddress,
                abi: poiBoardAbi,
                functionName: "complete",
                args: [BigInt(commitment.id)],
                ...feeOverrides,
              })
            )
          }
          disabled={isBusy}
        >
          {isPending ? "Waiting..." : isConfirming ? "Confirming..." : "Mark complete"}
        </button>
      )}

      {/* Non-author actions */}
      {!isAuthor && isOpen && connectedAddress && (
        <>
          {/* Attest */}
          {!hasAttested && (
            <button
              className="secondary"
              onClick={() =>
                callWrite(() =>
                  writeContract({
                    address: poiBoardAddress,
                    abi: poiBoardAbi,
                    functionName: "attest",
                    args: [BigInt(commitment.id)],
                    ...feeOverrides,
                  })
                )
              }
              disabled={isBusy}
            >
              {isBusy ? "Confirming..." : "Endorse"}
            </button>
          )}
          {hasAttested && <p className="muted">You endorsed this commitment.</p>}

          {/* Donate */}
          {!showDonateForm && (
            <button
              className="secondary"
              onClick={() => setShowDonateForm(true)}
            >
              Donate ETH
            </button>
          )}
          {showDonateForm && (
            <div className="donate-form">
              <input
                type="number"
                min="0"
                step="0.001"
                placeholder="0.01 ETH"
                value={donateInput}
                onChange={(e) => setDonateInput(e.target.value)}
              />
              <button
                onClick={() => {
                  callWrite(() =>
                    writeContract({
                      address: poiBoardAddress,
                      abi: poiBoardAbi,
                      functionName: "donate",
                      args: [BigInt(commitment.id)],
                      value: parseEther(donateInput || "0"),
                      ...feeOverrides,
                    })
                  );
                  setShowDonateForm(false);
                  setDonateInput("");
                }}
                disabled={isBusy || !donateInput}
              >
                Confirm donation
              </button>
              <button
                className="secondary"
                onClick={() => setShowDonateForm(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </>
      )}

      {/* Penalize */}
      {canPenalize && connectedAddress && (
        <button
          className="danger"
          onClick={() =>
            callWrite(() =>
              writeContract({
                address: poiBoardAddress,
                abi: poiBoardAbi,
                functionName: "penalize",
                args: [BigInt(commitment.id)],
                ...feeOverrides,
              })
            )
          }
          disabled={isBusy}
        >
          {isBusy ? "Confirming..." : "Trigger penalty"}
        </button>
      )}
    </article>
  );
}

function AttestedCount({ id }: { id: number }) {
  const { data: count } = useReadContract({
    address: poiBoardAddress,
    abi: poiBoardAbi,
    functionName: "attestationCount",
    args: [BigInt(id)],
  });
  return <>{count?.toString() ?? "0"}</>;
}
