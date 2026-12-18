"use client";

import { useEffect, useState } from "react";
import {
  Box,
  DialogBackdrop,
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogHeader,
  DialogPositioner,
  DialogRoot,
  DialogTitle,
  Flex,
  Grid,
  Portal,
  Text,
  chakra,
} from "@chakra-ui/react";
import { StatusDot } from "@/components/status-dot";
import { useAuth } from "@/lib/auth";
import {
  enqueueReboot,
  fetchCanControl,
  fetchIntent,
  isMining,
  type IntentView,
  type Miner,
} from "@/lib/canister";
import { formatAgo, formatDifficulty, formatRate } from "@/lib/hashrate";

export function MinerControls({
  miner,
  onClose,
}: {
  miner: Miner | null;
  onClose: () => void;
}) {
  return (
    <DialogRoot
      open={miner !== null}
      placement="center"
      onOpenChange={(details) => {
        if (!details.open) onClose();
      }}
    >
      <Portal>
        <DialogBackdrop bg="rgba(34, 28, 22, 0.35)" />
        <DialogPositioner px="4">
          <DialogContent
            maxW="26rem"
            w="full"
            bg="bg"
            color="fg"
            borderWidth="1px"
            borderColor="border"
            rounded="lg"
            boxShadow="none"
          >
            {miner ? <MinerControlsBody miner={miner} /> : null}
          </DialogContent>
        </DialogPositioner>
      </Portal>
    </DialogRoot>
  );
}

function MinerControlsBody({ miner }: { miner: Miner }) {
  const quiet = !isMining(miner);
  const { identity } = useAuth();
  const [paired, setPaired] = useState(false);
  const [intent, setIntent] = useState<IntentView | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setConfirming(false);
    setError(null);
    if (!identity) {
      setPaired(false);
      setIntent(null);
      return;
    }
    const signedIn = identity;
    let ignore = false;
    const target = { btcAddress: miner.btcAddress, name: miner.name };
    async function load() {
      try {
        const allowed = await fetchCanControl(signedIn, target);
        if (ignore) return;
        setPaired(allowed);
        if (!allowed) {
          setIntent(null);
          return;
        }
        const current = await fetchIntent(signedIn, target);
        if (!ignore) setIntent(current);
      } catch {
        if (!ignore) setPaired(false);
      }
    }
    void load();
    const timer = window.setInterval(() => void load(), 3000);
    return () => {
      ignore = true;
      window.clearInterval(timer);
    };
  }, [identity, miner.btcAddress, miner.name]);

  const pending = busy || intent?.status === "pending";
  const canReboot = Boolean(identity && paired) && !busy && intent?.status !== "pending";
  const many = miner.deviceCount > 1n;
  const rebootLabel = many ? "Reboot all" : "Reboot";
  const status = rebootStatus({
    busy,
    error,
    identity: Boolean(identity),
    paired,
    intent,
  });
  const showLast = Boolean(identity && paired && intent && !error);

  async function reboot() {
    if (!identity || !paired || busy || pending) return;
    setBusy(true);
    setError(null);
    try {
      setIntent(await enqueueReboot(identity, miner));
      setConfirming(false);
    } catch (caught) {
      const reason = caught instanceof Error ? caught.message : "rejected";
      setError(
        reason === "busy"
          ? "A reboot is already pending."
          : reason === "notController"
            ? "This login is not paired with the Persepolis app on your Umbrel."
            : "Could not request a reboot.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <DialogHeader px="5" pt="5" pb="0" pr="14">
        <Flex align="center" gap="2">
          <StatusDot live={!quiet} pending={pending} />
          <DialogTitle fontFamily="heading" fontSize="2xl" fontWeight="normal" lineHeight="1.2">
            {miner.name}
          </DialogTitle>
        </Flex>
        <Text mt="1" fontSize="sm" color="fg.muted">
          {miner.paused ? "Paused" : quiet ? "Inactive" : "Mining"}
          {many ? ` · ${miner.deviceCount.toString()} miners` : ""}
        </Text>
      </DialogHeader>
      <DialogCloseTrigger
        top="4"
        insetEnd="4"
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
        boxSize="8"
        borderWidth="1px"
        borderColor="#e6dfd4"
        bg="#f7f4ee"
        color="fg"
        rounded="lg"
        cursor="pointer"
        aria-label="Close"
        _hover={{ bg: "#efeae2" }}
      >
        <CloseIcon />
      </DialogCloseTrigger>
      <DialogBody px="5" pt="5" pb="5">
        <Grid templateColumns="1fr 1fr" gap="4">
          <Fact label="Hashrate" value={quiet ? "—" : formatRate(miner.hashrateHs)} />
          <Fact label="Best difficulty" value={formatDifficulty(miner.bestDifficulty)} />
          <Fact label="Seen" value={formatAgo(miner.lastSeen)} />
        </Grid>
        <Box mt="6" pt="5" borderTopWidth="1px" borderColor="border">
          <Box minH="2.75rem">
            {showLast && intent ? (
              <Flex justify="space-between" align="baseline" gap="4">
                <Box>
                  <Text fontSize="xs" color="fg.muted">
                    Last reboot
                  </Text>
                  <Text mt="1" fontFamily="mono" fontSize="sm">
                    {formatAgo(intent.createdAt)}
                  </Text>
                </Box>
                <Box textAlign="right">
                  <Text fontSize="xs" color="fg.muted">
                    Status
                  </Text>
                  <Text mt="1" fontSize="sm" color={intent.status === "failed" ? "accent" : "fg"}>
                    {status}
                  </Text>
                </Box>
              </Flex>
            ) : (
              <>
                <Text fontSize="xs" color="fg.muted">
                  Status
                </Text>
                <Text mt="1" fontSize="sm" color={error ? "accent" : "fg"} role={error ? "alert" : undefined}>
                  {status}
                </Text>
              </>
            )}
            {intent?.status === "failed" && intent.reason && !error ? (
              <Text mt="1" fontSize="sm" color="accent" role="alert">
                {intent.reason}
              </Text>
            ) : null}
          </Box>
          {confirming ? (
            <Box mt="3">
              <Text fontSize="sm">
                {many
                  ? `Reboot all ${miner.deviceCount.toString()} miners named ${miner.name}?`
                  : `Reboot ${miner.name}?`}
              </Text>
              <Flex mt="3" gap="2">
                <chakra.button
                  type="button"
                  onClick={() => setConfirming(false)}
                  flex="1"
                  h="10"
                  py="0"
                  borderWidth="1px"
                  borderColor="#e6dfd4"
                  bg="#f7f4ee"
                  color="fg"
                  rounded="lg"
                  appearance="none"
                  fontSize="sm"
                  cursor="pointer"
                  _hover={{ bg: "#efeae2" }}
                >
                  Cancel
                </chakra.button>
                <chakra.button
                  type="button"
                  onClick={() => void reboot()}
                  disabled={busy}
                  flex="1"
                  display="inline-flex"
                  alignItems="center"
                  justifyContent="center"
                  gap="2"
                  h="10"
                  py="0"
                  borderWidth="1px"
                  borderColor="#e6dfd4"
                  bg="#f7f4ee"
                  color="fg"
                  rounded="lg"
                  appearance="none"
                  fontSize="sm"
                  cursor="pointer"
                  _hover={{ bg: "#efeae2" }}
                  _disabled={{ opacity: 0.55, cursor: "default" }}
                >
                  <RebootIcon />
                  {rebootLabel}
                </chakra.button>
              </Flex>
            </Box>
          ) : (
            <chakra.button
              type="button"
              mt="3"
              w="full"
              display="inline-flex"
              alignItems="center"
              justifyContent="center"
              gap="2"
              h="10"
              py="0"
              borderWidth="1px"
              borderColor="#e6dfd4"
              bg="#f7f4ee"
              color="fg"
              rounded="lg"
              appearance="none"
              fontSize="sm"
              cursor={canReboot ? "pointer" : "default"}
              disabled={!canReboot}
              opacity={canReboot ? 1 : 0.55}
              onClick={() => setConfirming(true)}
              _hover={canReboot ? { bg: "#efeae2" } : undefined}
              _disabled={{ cursor: "default", opacity: 0.55 }}
            >
              <RebootIcon />
              {rebootLabel}
            </chakra.button>
          )}
        </Box>
      </DialogBody>
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Text fontSize="xs" color="fg.muted">
        {label}
      </Text>
      <Text mt="1" fontFamily="mono" fontSize="sm">
        {value}
      </Text>
    </Box>
  );
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3 3 11 11M11 3 3 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function RebootIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M13.2 8A5.2 5.2 0 1 1 11.4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M11.2 1.8v2.6H8.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function rebootStatus({
  busy,
  error,
  identity,
  paired,
  intent,
}: {
  busy: boolean;
  error: string | null;
  identity: boolean;
  paired: boolean;
  intent: IntentView | null;
}): string {
  if (error) return error;
  if (busy) return "Pending";
  if (!identity) return "Log in and pair with the Persepolis app on your Umbrel to use controls.";
  if (!paired) return "Pair this login with the Persepolis app on your Umbrel to use controls.";
  if (!intent || intent.status === "ok") return "Ready";
  if (intent.status === "pending") return "Pending";
  if (intent.status === "expired") return "Expired";
  return "Failed";
}
