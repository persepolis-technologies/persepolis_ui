import { Actor, HttpAgent, type Identity } from "@icp-sdk/core/agent";
import { idlFactory } from "@/lib/idl";

export const CANISTER_ID = "ruzk3-viaaa-aaaae-qku6a-cai";
export const IC_HOST = "https://icp-api.io";
const QUERY_TIMEOUT_MS = 8_000;

const fetchWithTimeout: typeof fetch = (input, init) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), QUERY_TIMEOUT_MS);
  return fetch(input, { ...init, signal: controller.signal }).finally(() => clearTimeout(timer));
};

export type Miner = {
  btcAddress: string;
  name: string;
  owner: string;
  hashrateHs: bigint;
  bestDifficulty: bigint;
  active: boolean;
  paused: boolean;
  firstSeen: bigint;
  lastSeen: bigint;
  userAgent: string | null;
  deviceCount: bigint;
};

export type IntentStatus = "pending" | "ok" | "failed" | "expired";

export type IntentView = {
  id: bigint;
  btcAddress: string;
  name: string;
  createdAt: bigint;
  status: IntentStatus;
  reason: string | null;
};

export function isMining(miner: Pick<Miner, "active" | "paused">): boolean {
  return miner.active && !miner.paused;
}

export type PoolSnapshot = {
  minerCount: bigint;
  activeMinerCount: bigint;
  addressCount: bigint;
  totalHashrateHs: bigint;
  paused: boolean;
  asOf: bigint;
};

export type AddressSnapshot = {
  btcAddress: string;
  minerCount: bigint;
  activeMinerCount: bigint;
  totalHashrateHs: bigint;
  bestDifficulty: bigint;
  asOf: bigint;
};

export type FoundBlock = {
  height: bigint;
  btcAddress: string;
  name: string;
  sessionId: string | null;
  foundAt: bigint;
};

export type HashratePoint = {
  at: bigint;
  hashrateHs: bigint;
};

type Opt<T> = [] | [T];

type RawMiner = {
  btcAddress: string;
  name: string;
  owner: { toText: () => string };
  hashrateHs: bigint;
  bestDifficulty: bigint;
  active: boolean;
  paused: boolean;
  firstSeen: bigint;
  lastSeen: bigint;
  userAgent: Opt<string>;
  deviceCount?: bigint;
};

type RawIntent = {
  id: bigint;
  btcAddress: string;
  name: string;
  createdAt: bigint;
  status: Record<string, unknown>;
};

type RawPool = {
  minerCount: bigint;
  activeMinerCount: bigint;
  addressCount: bigint;
  totalHashrateHs: bigint;
  paused: boolean;
  asOf: bigint;
};

type RawAddress = {
  btcAddress: string;
  minerCount: bigint;
  activeMinerCount: bigint;
  totalHashrateHs: bigint;
  bestDifficulty: bigint;
  asOf: bigint;
};

type RawBlock = {
  height: bigint;
  btcAddress: string;
  name: string;
  sessionId: Opt<string>;
  foundAt: bigint;
};

type RawPoint = {
  at: bigint;
  hashrateHs: bigint;
};

type PersepolisQueries = {
  poolStats: () => Promise<RawPool>;
  getMiners: () => Promise<RawMiner[]>;
  getBlocks: () => Promise<RawBlock[]>;
  addressStats: (btcAddress: string) => Promise<RawAddress>;
  hashrateHistory: (
    btcAddress: string,
    name: string,
    since: Opt<bigint>,
  ) => Promise<Opt<RawPoint[]>>;
};

type PersepolisControl = PersepolisQueries & {
  canControl: (btcAddress: string, name: string) => Promise<boolean>;
  enqueueReboot: (
    btcAddress: string,
    name: string,
  ) => Promise<{ ok: RawIntent } | { err: Record<string, unknown> }>;
  getIntent: (btcAddress: string, name: string) => Promise<Opt<RawIntent>>;
};

let actor: PersepolisQueries | null = null;

function getActor(): PersepolisQueries {
  if (!actor) {
    // Query signatures need a second round trip for subnet keys and retry on
    // clock skew. These reads are public hashrate figures, so one direct query
    // is the call that should finish in about a second.
    const agent = HttpAgent.createSync({
      host: IC_HOST,
      verifyQuerySignatures: false,
      retryTimes: 0,
      fetch: fetchWithTimeout,
    });
    actor = Actor.createActor(idlFactory, {
      agent,
      canisterId: CANISTER_ID,
    }) as PersepolisQueries;
  }
  return actor;
}

function text(value: Opt<string>): string | null {
  return value[0] ?? null;
}

function toMiner(miner: RawMiner): Miner {
  return {
    btcAddress: miner.btcAddress,
    name: miner.name,
    owner: miner.owner.toText(),
    hashrateHs: miner.hashrateHs,
    bestDifficulty: miner.bestDifficulty,
    active: miner.active,
    paused: miner.paused,
    firstSeen: miner.firstSeen,
    lastSeen: miner.lastSeen,
    userAgent: text(miner.userAgent),
    deviceCount: miner.deviceCount && miner.deviceCount > 0n ? miner.deviceCount : 1n,
  };
}

function intentStatus(status: Record<string, unknown>): Pick<IntentView, "status" | "reason"> {
  if ("pending" in status) return { status: "pending", reason: null };
  if ("ok" in status) return { status: "ok", reason: null };
  if ("expired" in status) return { status: "expired", reason: null };
  if ("failed" in status) return { status: "failed", reason: String(status.failed ?? "") };
  return { status: "failed", reason: "Unknown reboot status." };
}

function toIntent(intent: RawIntent): IntentView {
  return {
    id: intent.id,
    btcAddress: intent.btcAddress,
    name: intent.name,
    createdAt: intent.createdAt,
    ...intentStatus(intent.status),
  };
}

let controlCache: { principal: string; actor: PersepolisControl } | null = null;

async function controlActor(identity: Identity): Promise<PersepolisControl> {
  const principal = identity.getPrincipal().toText();
  if (controlCache?.principal === principal) return controlCache.actor;
  const agent = await HttpAgent.create({
    host: IC_HOST,
    identity,
  });
  const actor = Actor.createActor(idlFactory, {
    agent,
    canisterId: CANISTER_ID,
  }) as PersepolisControl;
  controlCache = { principal, actor };
  return actor;
}

export async function fetchCanControl(
  identity: Identity,
  miner: Pick<Miner, "btcAddress" | "name">,
): Promise<boolean> {
  return (await controlActor(identity)).canControl(miner.btcAddress, miner.name);
}

export async function fetchIntent(
  identity: Identity,
  miner: Pick<Miner, "btcAddress" | "name">,
): Promise<IntentView | null> {
  const result = await (await controlActor(identity)).getIntent(miner.btcAddress, miner.name);
  return result[0] ? toIntent(result[0]) : null;
}

export async function enqueueReboot(
  identity: Identity,
  miner: Pick<Miner, "btcAddress" | "name">,
): Promise<IntentView> {
  const result = await (await controlActor(identity)).enqueueReboot(miner.btcAddress, miner.name);
  if ("ok" in result) return toIntent(result.ok);
  const reason = Object.keys(result.err)[0] ?? "rejected";
  throw new Error(reason);
}

function toBlock(block: RawBlock): FoundBlock {
  return {
    height: block.height,
    btcAddress: block.btcAddress,
    name: block.name,
    sessionId: text(block.sessionId),
    foundAt: block.foundAt,
  };
}

export async function fetchPoolStats(): Promise<PoolSnapshot> {
  return getActor().poolStats();
}

export async function fetchPoolShare(): Promise<{ pool: PoolSnapshot; bestDifficulty: bigint }> {
  const queries = getActor();
  const [pool, miners] = await Promise.all([queries.poolStats(), queries.getMiners()]);
  let bestDifficulty = 0n;
  for (const miner of miners) {
    if (miner.bestDifficulty > bestDifficulty) bestDifficulty = miner.bestDifficulty;
  }
  return { pool, bestDifficulty };
}

export async function fetchPool(): Promise<{
  pool: PoolSnapshot;
  miners: Miner[];
  blocks: FoundBlock[];
}> {
  const queries = getActor();
  const [pool, miners, blocks] = await Promise.all([
    queries.poolStats(),
    queries.getMiners(),
    queries.getBlocks().catch(() => [] as RawBlock[]),
  ]);
  return {
    pool,
    miners: miners
      .map(toMiner)
      .sort((a, b) =>
        a.btcAddress === b.btcAddress
          ? a.name.localeCompare(b.name)
          : a.btcAddress.localeCompare(b.btcAddress),
      ),
    blocks: blocks
      .map(toBlock)
      .sort((a, b) => (a.height === b.height ? 0 : a.height > b.height ? -1 : 1)),
  };
}

export async function fetchAddress(btcAddress: string): Promise<AddressSnapshot> {
  return getActor().addressStats(btcAddress);
}

const HISTORY_CONCURRENCY = 8;

export async function fetchHistories(
  miners: Pick<Miner, "btcAddress" | "name">[],
  sinceMs: number,
  onEach?: (key: string, points: HashratePoint[]) => void,
): Promise<Map<string, HashratePoint[]>> {
  const queries = getActor();
  const since = BigInt(sinceMs) * 1_000_000n;
  const histories = new Map<string, HashratePoint[]>();
  const queue = miners.map((miner) => ({ miner }));
  let cursor = 0;

  async function worker() {
    while (cursor < queue.length) {
      const index = cursor;
      cursor += 1;
      const { miner } = queue[index];
      const key = minerKey(miner);
      let points: HashratePoint[] = [];
      try {
        const result = await queries.hashrateHistory(miner.btcAddress, miner.name, [since]);
        points = result[0] ?? [];
      } catch {
        points = [];
      }
      histories.set(key, points);
      onEach?.(key, points);
    }
  }

  const workers = Math.min(HISTORY_CONCURRENCY, queue.length);
  await Promise.all(Array.from({ length: workers }, () => worker()));
  return histories;
}

export function minerKey(miner: Pick<Miner, "btcAddress" | "name">): string {
  return `${miner.btcAddress}\n${miner.name}`;
}

export function resolveAddress(input: string, miners: Miner[]): string {
  const trimmed = input.trim();
  const exact = miners.find((miner) => miner.btcAddress === trimmed);
  if (exact) return exact.btcAddress;
  const loose = miners.find(
    (miner) => miner.btcAddress.toLowerCase() === trimmed.toLowerCase(),
  );
  return loose?.btcAddress ?? trimmed;
}
