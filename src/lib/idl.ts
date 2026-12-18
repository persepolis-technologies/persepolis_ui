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
    deviceCount: IDL.Nat,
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
  const IntentStatus = IDL.Variant({
    expired: IDL.Null,
    failed: IDL.Text,
    ok: IDL.Null,
    pending: IDL.Null,
  });
  const IntentView = IDL.Record({
    btcAddress: IDL.Text,
    createdAt: IDL.Int,
    expiresAt: IDL.Int,
    id: IDL.Nat,
    name: IDL.Text,
    requester: IDL.Principal,
    status: IntentStatus,
  });
  const EnqueueError = IDL.Variant({
    anonymous: IDL.Null,
    busy: IDL.Null,
    notController: IDL.Null,
    unknownMiner: IDL.Null,
  });
  const EnqueueResult = IDL.Variant({
    err: EnqueueError,
    ok: IntentView,
  });
  const AckResult = IDL.Variant({
    failed: IDL.Text,
    ok: IDL.Null,
  });
  const AckError = IDL.Variant({
    anonymous: IDL.Null,
    emptyReason: IDL.Null,
    notOwner: IDL.Null,
    notPending: IDL.Null,
    reasonTooLong: IDL.Null,
    unknownIntent: IDL.Null,
  });
  const AckIntentResult = IDL.Variant({
    err: AckError,
    ok: IntentView,
  });
  const ControllerError = IDL.Variant({
    anonymous: IDL.Null,
    anonymousController: IDL.Null,
    duplicateController: IDL.Null,
    tooManyControllers: IDL.Null,
  });
  const ControllerResult = IDL.Variant({
    err: ControllerError,
    ok: IDL.Null,
  });
  const AdminError = IDL.Variant({
    emptyReason: IDL.Null,
    notAdmin: IDL.Null,
    notOwner: IDL.Null,
    reasonTooLong: IDL.Null,
    unknownMiner: IDL.Null,
  });
  const AdminResult = IDL.Variant({
    err: AdminError,
    ok: IDL.Null,
  });
  const AdminsResult = IDL.Variant({
    err: AdminError,
    ok: IDL.Vec(IDL.Principal),
  });
  const AuditAction = IDL.Variant({
    pause: IDL.Null,
    remove: IDL.Null,
    resume: IDL.Null,
  });
  const AuditTarget = IDL.Variant({
    canister: IDL.Null,
    miner: IDL.Record({
      btcAddress: IDL.Text,
      name: IDL.Text,
    }),
  });
  const AuditEntry = IDL.Record({
    action: AuditAction,
    at: IDL.Int,
    by: IDL.Principal,
    reason: IDL.Text,
    target: AuditTarget,
  });
  const AuditResult = IDL.Variant({
    err: AdminError,
    ok: IDL.Vec(AuditEntry),
  });
  const Pause = IDL.Variant({
    pause: IDL.Null,
    resume: IDL.Null,
  });
  const Report = IDL.Record({
    bestDifficulty: IDL.Nat,
    btcAddress: IDL.Text,
    hashrateHs: IDL.Nat,
    name: IDL.Text,
    sessionId: IDL.Opt(IDL.Text),
    sessionStartedAt: IDL.Opt(IDL.Int),
    userAgent: IDL.Opt(IDL.Text),
    deviceCount: IDL.Opt(IDL.Nat),
  });
  const ReportProblem = IDL.Variant({
    addressTooLong: IDL.Null,
    difficultyTooHigh: IDL.Null,
    duplicateMiner: IDL.Null,
    emptyAddress: IDL.Null,
    emptyName: IDL.Null,
    hashrateTooHigh: IDL.Null,
    invalidAddress: IDL.Null,
    invalidName: IDL.Null,
    invalidSession: IDL.Null,
    invalidUserAgent: IDL.Null,
    nameTooLong: IDL.Null,
    negativeSession: IDL.Null,
    sessionInFuture: IDL.Null,
    sessionTooLong: IDL.Null,
    sessionTooOld: IDL.Null,
    userAgentTooLong: IDL.Null,
  });
  const SubmitError = IDL.Variant({
    anonymous: IDL.Null,
    canisterPaused: IDL.Null,
    emptyBatch: IDL.Null,
    invalidReport: IDL.Record({
      index: IDL.Nat,
      problem: ReportProblem,
    }),
    minerPaused: IDL.Record({ index: IDL.Nat }),
    notOwner: IDL.Record({ index: IDL.Nat }),
    tooManyReports: IDL.Null,
  });
  const BlockReport = IDL.Record({
    btcAddress: IDL.Text,
    height: IDL.Nat,
    name: IDL.Text,
    sessionId: IDL.Opt(IDL.Text),
  });
  const BlockProblem = IDL.Variant({
    addressTooLong: IDL.Null,
    duplicateBlock: IDL.Null,
    emptyAddress: IDL.Null,
    emptyName: IDL.Null,
    heightTooHigh: IDL.Null,
    heightTooLow: IDL.Null,
    invalidAddress: IDL.Null,
    invalidName: IDL.Null,
    invalidSession: IDL.Null,
    nameTooLong: IDL.Null,
    sessionTooLong: IDL.Null,
  });
  const SubmitBlocksError = IDL.Variant({
    anonymous: IDL.Null,
    blockConflict: IDL.Record({ index: IDL.Nat }),
    canisterPaused: IDL.Null,
    emptyBatch: IDL.Null,
    invalidBlock: IDL.Record({
      index: IDL.Nat,
      problem: BlockProblem,
    }),
    notOwner: IDL.Record({ index: IDL.Nat }),
    tooManyBlocks: IDL.Null,
    unknownAddress: IDL.Record({ index: IDL.Nat }),
  });
  const SubmitReceipt = IDL.Record({
    accepted: IDL.Nat,
    at: IDL.Int,
  });
  const SubmitResult = IDL.Variant({
    err: SubmitError,
    ok: SubmitReceipt,
  });
  const SubmitBlocksResult = IDL.Variant({
    err: SubmitBlocksError,
    ok: SubmitReceipt,
  });

  return IDL.Service({
    ackIntent: IDL.Func([IDL.Nat, AckResult], [AckIntentResult], []),
    addressStats: IDL.Func([IDL.Text], [AddressStats], ["query"]),
    canControl: IDL.Func([IDL.Text, IDL.Text], [IDL.Bool], ["query"]),
    enqueueReboot: IDL.Func([IDL.Text, IDL.Text], [EnqueueResult], []),
    getAdmins: IDL.Func([], [AdminsResult], ["query"]),
    getAuditLog: IDL.Func([], [AuditResult], ["query"]),
    getBlocks: IDL.Func([], [IDL.Vec(BlockView)], ["query"]),
    getBlocksByAddress: IDL.Func([IDL.Text], [IDL.Vec(BlockView)], ["query"]),
    getControllers: IDL.Func([], [IDL.Vec(IDL.Principal)], ["query"]),
    getIntent: IDL.Func([IDL.Text, IDL.Text], [IDL.Opt(IntentView)], ["query"]),
    getMiner: IDL.Func([IDL.Text, IDL.Text], [IDL.Opt(MinerView)], ["query"]),
    getMiners: IDL.Func([], [IDL.Vec(MinerView)], ["query"]),
    hashrateHistory: IDL.Func(
      [IDL.Text, IDL.Text, IDL.Opt(IDL.Int)],
      [IDL.Opt(IDL.Vec(HashratePoint))],
      ["query"],
    ),
    pauseCanister: IDL.Func([Pause, IDL.Text], [AdminResult], []),
    pauseMiner: IDL.Func([IDL.Text, IDL.Text, Pause, IDL.Text], [AdminResult], []),
    poolStats: IDL.Func([], [PoolStats], ["query"]),
    pullIntents: IDL.Func([], [IDL.Vec(IntentView)], ["query"]),
    removeMiner: IDL.Func([IDL.Text, IDL.Text, IDL.Text], [AdminResult], []),
    setControllers: IDL.Func([IDL.Vec(IDL.Principal)], [ControllerResult], []),
    submitBlocks: IDL.Func([IDL.Vec(BlockReport)], [SubmitBlocksResult], []),
    submitReports: IDL.Func([IDL.Vec(Report)], [SubmitResult], []),
  });
};
