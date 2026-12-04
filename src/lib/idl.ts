export const idlFactory = ({ IDL }: { IDL: Record<string, any> }) => {
  const AddressStats = IDL.Record({
    totalHashrateHs: IDL.Nat,
    bestDifficulty: IDL.Nat,
    asOf: IDL.Int,
    btcAddress: IDL.Text,
    minerCount: IDL.Nat,
    activeMinerCount: IDL.Nat,
  });
  const MinerView = IDL.Record({
    firstSeen: IDL.Int,
    active: IDL.Bool,
    sessionStartedAt: IDL.Opt(IDL.Int),
    bestDifficulty: IDL.Nat,
    owner: IDL.Principal,
    name: IDL.Text,
    hashrateHs: IDL.Nat,
    btcAddress: IDL.Text,
    sessionId: IDL.Opt(IDL.Text),
    userAgent: IDL.Opt(IDL.Text),
    lastSeen: IDL.Int,
    paused: IDL.Bool,
  });
  const BlockView = IDL.Record({
    btcAddress: IDL.Text,
    foundAt: IDL.Int,
    height: IDL.Nat,
    name: IDL.Text,
    sessionId: IDL.Opt(IDL.Text),
  });
  const HashratePoint = IDL.Record({
    at: IDL.Int,
    hashrateHs: IDL.Nat,
  });
  const PoolStats = IDL.Record({
    totalHashrateHs: IDL.Nat,
    asOf: IDL.Int,
    addressCount: IDL.Nat,
    minerCount: IDL.Nat,
    activeMinerCount: IDL.Nat,
    paused: IDL.Bool,
  });

  return IDL.Service({
    addressStats: IDL.Func([IDL.Text], [AddressStats], ["query"]),
    getBlocks: IDL.Func([], [IDL.Vec(BlockView)], ["query"]),
    getMiners: IDL.Func([], [IDL.Vec(MinerView)], ["query"]),
    hashrateHistory: IDL.Func(
      [IDL.Text, IDL.Text, IDL.Opt(IDL.Int)],
      [IDL.Opt(IDL.Vec(HashratePoint))],
      ["query"],
    ),
    poolStats: IDL.Func([], [PoolStats], ["query"]),
  });
};
