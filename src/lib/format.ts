export function formatUsd(amount: number, decimals = 2): string {
  if (!Number.isFinite(amount)) return "$0.00";
  if (amount > 0 && amount < 0.01) {
    return `$${amount.toFixed(4)}`;
  }
  return `$${amount.toFixed(decimals)}`;
}

/**
 * Formats per-1M-token prices accurately without truncating sub-cent or 3-decimal rates
 * (e.g. $0.257 stays $0.257, $0.005 stays $0.005, $2.5 becomes $2.50).
 */
export function formatTokenPrice(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return "$0.00";
  if (amount === 0) return "$0.00";
  if (amount < 0.01) {
    return `$${Number(amount.toFixed(4))}`;
  }
  const rounded3 = Math.round(amount * 1000) / 1000;
  if (Math.round(rounded3 * 100) !== rounded3 * 100) {
    return `$${rounded3.toFixed(3)}`;
  }
  return `$${rounded3.toFixed(2)}`;
}

export function formatContextWindow(tokens: number): string {
  if (!Number.isFinite(tokens) || tokens <= 0) return "—";
  if (tokens >= 1_000_000) {
    return `${(tokens / 1_000_000).toFixed(tokens % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  if (tokens >= 1_000) {
    return `${Math.round(tokens / 1_000)}K`;
  }
  return `${tokens}`;
}

export function safeDate(input?: string | Date | null): Date {
  if (input instanceof Date && !Number.isNaN(input.getTime())) {
    return input;
  }
  if (typeof input === "string" && input.trim()) {
    const parsed = new Date(input);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}
