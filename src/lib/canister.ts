import { Actor, HttpAgent } from "@icp-sdk/core/agent";
import { idlFactory } from "@/lib/idl";

export const CANISTER_ID = "ruzk3-viaaa-aaaae-qku6a-cai";
const IC_HOST = "https://icp-api.io";

export type Miner = {
  btcAddress: string;
  name: string;
  hashrateHs: bigint;
  bestDifficulty: bigint;
  active: boolean;
  paused: boolean;
  firstSeen: bigint;
  lastSeen: bigint;
  userAgent: string | null;
};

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

export type HashratePoint = {
  at: bigint;
  hashrateHs: bigint;
};

type Opt<T> = [] | [T];

type RawMiner = {
  btcAddress: string;
  name: string;
  hashrateHs: bigint;
  bestDifficulty: bigint;
  active: boolean;
  paused: boolean;
  firstSeen: bigint;
  lastSeen: bigint;
  userAgent: Opt<string>;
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

type RawPoint = {
  at: bigint;
  hashrateHs: bigint;
};

type PersepolisQueries = {
  poolStats: () => Promise<RawPool>;
  getMiners: () => Promise<RawMiner[]>;
  addressStats: (btcAddress: string) => Promise<RawAddress>;
  hashrateHistory: (
    btcAddress: string,
    name: string,
    since: Opt<bigint>,
  ) => Promise<Opt<RawPoint[]>>;
};

let actorPromise: Promise<PersepolisQueries> | null = null;

function getActor() {
  if (!actorPromise) {
    actorPromise = HttpAgent.create({ host: IC_HOST }).then((agent) =>
      Actor.createActor(idlFactory, {
        agent,
        canisterId: CANISTER_ID,
      }),
    );
  }
  return actorPromise;
}

function text(value: Opt<string>): string | null {
  return value[0] ?? null;
}

function toMiner(miner: RawMiner): Miner {
  return {
    btcAddress: miner.btcAddress,
    name: miner.name,
    hashrateHs: miner.hashrateHs,
    bestDifficulty: miner.bestDifficulty,
    active: miner.active,
    paused: miner.paused,
    firstSeen: miner.firstSeen,
    lastSeen: miner.lastSeen,
    userAgent: text(miner.userAgent),
  };
}

export async function fetchPool(): Promise<{
  pool: PoolSnapshot;
  miners: Miner[];
}> {
  const actor = await getActor();
  const [pool, miners] = await Promise.all([
    actor.poolStats(),
    actor.getMiners(),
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
  };
}

export async function fetchAddress(btcAddress: string): Promise<AddressSnapshot> {
  const actor = await getActor();
  return actor.addressStats(btcAddress);
}

export async function fetchHistories(
  miners: Pick<Miner, "btcAddress" | "name">[],
  sinceMs: number,
): Promise<Map<string, HashratePoint[]>> {
  const actor = await getActor();
  const since = BigInt(sinceMs) * 1_000_000n;
  const histories = new Map<string, HashratePoint[]>();
  const queue = miners.map((miner) => ({ miner }));
  let cursor = 0;

  async function worker() {
    while (cursor < queue.length) {
      const index = cursor;
      cursor += 1;
      const { miner } = queue[index];
      const result = await actor.hashrateHistory(miner.btcAddress, miner.name, [
        since,
      ]);
      histories.set(minerKey(miner), result[0] ?? []);
    }
  }

  const workers = Math.min(8, queue.length);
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
