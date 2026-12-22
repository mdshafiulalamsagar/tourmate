import type { BudgetTransaction } from '../types/budget';

/**
 * Per-member financial snapshot.
 * - contributed: total money this member has put into the pool.
 * - share: their fair share of total expenses.
 * - balance: contributed - share.
 *   Positive means the pool owes them; negative means they owe the pool.
 */
export interface MemberBudgetSummary {
  memberId: string;
  contributed: number;
  share: number;
  balance: number;
}

/**
 * Aggregated budget view for the entire room.
 */
export interface BudgetSummary {
  totalCollected: number;
  totalSpent: number;
  poolBalance: number;
  memberCount: number;
  perMemberShare: number;
  members: MemberBudgetSummary[];
}

/**
 * Computes aggregated budget figures from a list of transactions.
 * Expenses are split evenly across all current members.
 */
export function computeBudgetSummary(
  transactions: BudgetTransaction[],
  memberIds: string[],
): BudgetSummary {
  let totalCollected = 0;
  let totalSpent = 0;

  for (const tx of transactions) {
    if (tx.type === 'collection') totalCollected += tx.amount;
    else totalSpent += tx.amount;
  }

  const memberCount = memberIds.length;
  const perMemberShare = memberCount > 0 ? totalSpent / memberCount : 0;

  // Tally per-member contributions.
  const contributedById = new Map<string, number>();
  for (const id of memberIds) contributedById.set(id, 0);

  for (const tx of transactions) {
    if (tx.type === 'collection' && tx.memberId) {
      contributedById.set(
        tx.memberId,
        (contributedById.get(tx.memberId) ?? 0) + tx.amount,
      );
    }
  }

  const members: MemberBudgetSummary[] = memberIds.map((memberId) => {
    const contributed = contributedById.get(memberId) ?? 0;
    return {
      memberId,
      contributed,
      share: perMemberShare,
      balance: contributed - perMemberShare,
    };
  });

  return {
    totalCollected,
    totalSpent,
    poolBalance: totalCollected - totalSpent,
    memberCount,
    perMemberShare,
    members,
  };
}