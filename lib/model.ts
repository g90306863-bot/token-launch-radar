export interface Protocol {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  symbol: string | null;
}

export interface Snapshot {
  as_of: string;
  protocols: Protocol[];
  watchlist: string[];
}

export interface BoardRow {
  slug: string;
  name: string;
  rank: number;
  implied_value_usd: number;
  farm_steps: string[];
  details: {
    tvl_usd: number;
    change_7d: number | null;
    category: string | null;
    chains: string[];
    listed_at: string | null;
    age_days: number | null;
    watchlist: boolean;
    category_multiple: number;
    momentum_factor: number;
    maturity_factor: number;
    breadth_factor: number;
    scale_taper: number;
    score_before_rounding: number;
  };
}

const CATEGORY_MULTIPLE: Record<string, number> = {
  'Dexs': 1.65, 'Lending': 1.2, 'Uncollateralized Lending': 1.05,
  'Liquid Staking': 0.85, 'Liquid Restaking': 1.0, 'Restaking': 1.05,
  'Bridge': 0.55, 'Canonical Bridge': 0.6, 'Cross Chain Bridge': 0.6,
  'Derivatives': 1.8, 'Options': 1.7, 'Interest Rate Derivatives': 1.5,
  'Yield': 0.9, 'Yield Aggregator': 1.05, 'Farm': 0.8,
  'CDP': 1.25, 'CDP Manager': 0.95, 'Stablecoin Issuer': 0.9,
  'Stablecoin Wrapper': 0.75, 'Dual-Token Stablecoin': 0.8,
  'RWA': 1.15, 'CEX': 0.4, 'Synthetics': 1.45,
};

function hashSlug(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) h = Math.imul(h ^ slug.charCodeAt(i), 16777619);
  return h >>> 0;
}

function ageAt(listedAt: string | null, asOf: string): number | null {
  if (!listedAt) return null;
  const then = Date.parse(`${listedAt}T00:00:00Z`);
  const now = Date.parse(`${asOf}T00:00:00Z`);
  if (!Number.isFinite(then) || !Number.isFinite(now)) return null;
  return Math.max(0, Math.floor((now - then) / 86400000));
}

const usd = (n: number): string => `$${Math.max(1, Math.round(n)).toLocaleString('en-US')}`;
function archetype(category: string | null): string {
  const c = (category ?? '').toLowerCase();
  if (c.includes('dex') || c.includes('marketplace') || c === 'otc marketplace') return 'dex';
  if (c.includes('lend') || c.includes('collateral market')) return 'lending';
  if (c.includes('staking') || c.includes('restak') || c.includes('staking pool')) return 'stake';
  if (c.includes('bridge') || c.includes('cross chain')) return 'bridge';
  if (c.includes('derivative') || c.includes('perp') || c.includes('option') || c.includes('synthetic')) return 'perps';
  if (c.includes('yield') || c.includes('farm') || c.includes('allocator')) return 'yield';
  if (c.includes('cdp') || c.includes('stablecoin') || c.includes('reserve currency')) return 'stable';
  if (c === 'rwa' || c.includes('real world')) return 'rwa';
  if (c === 'cex') return 'cex';
  return 'generic';
}

function farmPlan(p: Protocol, chains: string[], change: number | null): string[] {
  const chain = chains[0] ?? "the project’s primary chain";
  const second = chains[1] ?? chain;
  const third = chains[2] ?? second;
  const move = change === null ? 'with no reported weekly move' : `with a ${change >= 0 ? '+' : ''}${change.toFixed(1)}% reported 7d move`;
  const min = p.tvl_usd < 5_000_000 ? 10 : 25;
  const plans: Record<string, string[]> = {
    dex: [
      `Make a small spot swap through ${p.name} on ${chain}, using about ${usd(min)} and checking the quoted route before signing.`,
      `Provide a balanced ${usd(min * 2)} liquidity position in ${p.name} on ${chain}; review fees and impermanent-loss exposure first.`,
      `Return to ${p.name} on ${chain} weekly for 6-8 weeks and make a genuine swap or LP adjustment each visit ${move}.`,
      `Use a single wallet for ${p.name}, save transaction links and pool details, and reconcile fees once each week.`,
      `Keep a small gas reserve on ${chain}, verify the official ${p.name} URL, and follow official channels for snapshot announcements.`,
    ],
    lending: [
      `Supply at least ${usd(min)} of an asset to ${p.name} on ${chain} and record the market and receipt-token balance.`,
      `If collateral terms suit you, borrow and promptly repay a small ${usd(min)} amount in ${p.name} on ${chain}; avoid leverage.`,
      `Check your ${p.name} position on ${chain} weekly for 6-8 weeks and make a small supply or repayment when useful ${move}.`,
      `Keep one consistent wallet and a dated ledger of supply, borrow, repayment, and interest transactions.`,
      `Leave enough native token for one low-cost interaction on ${chain}; use the official app and follow official snapshot updates.`,
    ],
    stake: [
      `Stake at least ${usd(min)} through ${p.name} on ${chain}, inspect the exchange rate, and save the receipt-token transaction.`,
      `Claim or restake rewards through ${p.name} on ${chain} when fees are reasonable; confirm the unstaking terms first.`,
      `Revisit ${p.name} weekly for 6-8 weeks and make a sensible stake or reward action ${move}; do not churn solely for activity.`,
      `Track stake amount, receipt balance, unlock dates, and transaction links in one wallet record.`,
      `Use a low-fee time on ${chain}, keep a small gas balance, and follow the project's official channels for snapshot news.`,
    ],
    bridge: [
      `Bridge a test-sized ${usd(min)} asset through ${p.name} from ${chain} to ${second}, checking the destination and fee before approval.`,
      `After confirming finality, use the received asset for one ordinary action on ${second} and retain both transaction links.`,
      `Repeat a useful cross-chain transfer through ${p.name} once weekly for 6-8 weeks ${move}, only when fees make sense.`,
      `Use the same wallet on both networks and keep a dated record of source, destination, amount, and bridge receipts.`,
      `Start with a low-value transfer, verify the official bridge domain, and follow official channels for snapshot announcements.`,
    ],
    perps: [
      `Place a tiny, unlevered or lowest-risk test position in ${p.name} on ${chain} and set a firm loss limit before entry.`,
      `Close or reduce the test position in ${p.name} on ${chain} after checking funding, fees, and settlement details.`,
      `Review ${p.name} weekly for 6-8 weeks and make only a measured trade when justified ${move}; never trade for points alone.`,
      `Keep order history and funding receipts in one wallet ledger; avoid increasing size to chase activity.`,
      `Check the official ${p.name} URL and start with minimum size during a quiet gas period on ${chain}.`,
    ],
    yield: [
      `Deposit a manageable ${usd(min)} amount into a live ${p.name} strategy on ${chain} after reading its risks and withdrawal terms.`,
      `Claim or compound rewards in ${p.name} on ${chain} only when the expected value exceeds transaction costs.`,
      `Review the strategy weekly for 6-8 weeks and make a useful deposit or withdrawal when appropriate ${move}.`,
      `Record vault shares, deposits, reward claims, and withdrawals with transaction links in one consistent wallet.`,
      `Keep a little native token for a low-cost claim, verify the official strategy page, and watch official snapshot updates.`,
    ],
    stable: [
      `Mint, borrow, or acquire a small ${usd(min)} position through ${p.name} on ${chain} after checking collateral and peg risks.`,
      `Use the resulting stable asset for one ordinary payment or swap on ${second}, then retain both transaction records.`,
      `Review ${p.name} weekly for 6-8 weeks and make a sensible repay, mint, or liquidity action ${move}.`,
      `Track collateral ratio, debt, wallet address, and transaction receipts in a dated personal ledger.`,
      `Keep the first interaction small, reserve gas on ${chain}, and follow official project channels for snapshot announcements.`,
    ],
    rwa: [
      `Review eligibility and disclosures, then make the minimum suitable ${usd(min)} subscription to ${p.name} on ${chain}.`,
      `Check distribution and redemption terms for your ${p.name} position; record any claim or transfer only when eligible.`,
      `Recheck the position weekly for 6-8 weeks and complete a legitimate account or portfolio action ${move}.`,
      `Save subscription documents and transaction receipts, using one wallet and the required identity account consistently.`,
      `Read official investor notices before signing and follow ${p.name}'s official channels for snapshot announcements.`,
    ],
    cex: [
      `Create or verify an account directly with ${p.name} and complete only the minimum eligible deposit on ${chain} if supported.`,
      `Make one small spot trade of about ${usd(min)} on ${p.name}, reviewing trading and withdrawal fees before confirming.`,
      `Return weekly for 6-8 weeks to review balances and complete a genuine low-cost account action ${move}.`,
      `Keep deposit IDs and trade records in one secure ledger; never share credentials or sign an unrelated wallet prompt.`,
      `Use the official ${p.name} domain, enable account security, and follow official channels for snapshot announcements.`,
    ],
    generic: [
      `Use the core ${p.name} product on ${chain} with a test-sized amount near ${usd(min)} after checking its official instructions.`,
      `Complete one follow-up action in ${p.name} on ${second}, such as a useful transfer, claim, or position adjustment.`,
      `Return to ${p.name} weekly for 6-8 weeks for genuine product use ${move}; skip actions whose fees exceed their value.`,
      `Use one consistent wallet and save dated transaction links and notes about each ${p.name} interaction.`,
      `Reserve a small gas balance on ${third}, verify the official site, and follow official channels for snapshot announcements.`,
    ],
  };
  return plans[archetype(p.category)];
}

export function rankProtocols(snapshot: Snapshot): BoardRow[] {
  const watched = new Set(snapshot.watchlist);
  const ranked = snapshot.protocols
    .filter((p) => p.mcap_usd === null && p.symbol === null)
    .map((p) => {
      const categoryMultiple = CATEGORY_MULTIPLE[p.category ?? ''] ?? 0.6;
      const clampedChange = p.change_7d === null ? null : Math.max(-30, Math.min(30, p.change_7d));
      const momentumFactor = clampedChange === null ? 1 : 1 + clampedChange / 100 * 0.9;
      const ageDays = ageAt(p.listed_at, snapshot.as_of);
      const maturityFactor = ageDays === null ? 0.9 : 0.75 + 0.45 * (1 - Math.exp(-ageDays / 540));
      const chains = [...(p.chains ?? [])].sort((a, b) => a.localeCompare(b));
      const breadthFactor = 1 + 0.03 * Math.min(Math.max(chains.length - 1, 0), 6);
      const taper = Math.pow(Math.max(0, p.tvl_usd) / (Math.max(0, p.tvl_usd) + 25_000_000), 0.12);
      const score = Math.max(1, p.tvl_usd * categoryMultiple * momentumFactor * maturityFactor * breadthFactor * taper);
      return { p, score, categoryMultiple, momentumFactor, maturityFactor, breadthFactor, taper, ageDays, chains };
    })
    .sort((a, b) => b.score - a.score || b.p.tvl_usd - a.p.tvl_usd || hashSlug(a.p.slug) - hashSlug(b.p.slug) || a.p.slug.localeCompare(b.p.slug));
  let prior = Number.POSITIVE_INFINITY;
  return ranked.map((item, index) => {
    const value = Math.max(1, Math.min(prior, Math.round(item.score)));
    prior = value;
    const change = item.p.change_7d;
    return {
      slug: item.p.slug,
      name: item.p.name,
      rank: index + 1,
      implied_value_usd: value,
      farm_steps: farmPlan(item.p, item.chains.slice(0, 3), change),
      details: {
        tvl_usd: item.p.tvl_usd,
        change_7d: change,
        category: item.p.category,
        chains: item.chains,
        listed_at: item.p.listed_at,
        age_days: item.ageDays,
        watchlist: watched.has(item.p.slug),
        category_multiple: item.categoryMultiple,
        momentum_factor: item.momentumFactor,
        maturity_factor: item.maturityFactor,
        breadth_factor: item.breadthFactor,
        scale_taper: item.taper,
        score_before_rounding: item.score,
      },
    };
  });
}
