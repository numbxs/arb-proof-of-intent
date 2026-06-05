export function isSameAddress(addressA?: string, addressB?: string) {
  return addressA?.toLowerCase() === addressB?.toLowerCase();
}

export function formatAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatTimestamp(timestamp: bigint) {
  return new Date(Number(timestamp) * 1000).toLocaleString();
}
