export function isSameAddress(addressA?: string, addressB?: string) {
  return addressA?.toLowerCase() === addressB?.toLowerCase();
}

export function formatAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatTimestamp(timestamp: bigint) {
  return new Date(Number(timestamp) * 1000).toLocaleString();
}

export function toUnixTimestamp(dateStr: string): bigint {
  if (!dateStr) return 0n;
  return BigInt(Math.floor(new Date(dateStr).getTime() / 1000));
}

export function isDeadlinePassed(deadline: bigint): boolean {
  if (deadline === 0n) return false;
  return BigInt(Math.floor(Date.now() / 1000)) > deadline;
}

export function formatDeadline(deadline: bigint): string {
  if (deadline === 0n) return "No deadline";
  return new Date(Number(deadline) * 1000).toLocaleDateString();
}
