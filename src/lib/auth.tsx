"use client";

import { AuthClient } from "@icp-sdk/auth/client";
import type { Identity } from "@icp-sdk/core/agent";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { IC_HOST } from "@/lib/canister";

type AuthStore = {
  ready: boolean;
  principal: string | null;
  identity: Identity | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthStore | null>(null);

let client: AuthClient | null = null;

function getClient(): AuthClient {
  if (!client) {
    // Session mint and revoke calls go to the Internet Computer boundary.
    client = new AuthClient({
      agentOptions: { host: IC_HOST },
    });
  }
  return client;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [principal, setPrincipal] = useState<string | null>(null);
  const [identity, setIdentity] = useState<Identity | null>(null);

  useEffect(() => {
    const auth = getClient();

    async function sync() {
      try {
        if (!auth.isAuthenticated()) {
          setIdentity(null);
          setPrincipal(null);
          setReady(true);
          return;
        }
        const next = await auth.getIdentity();
        const text = next.getPrincipal().toText();
        setIdentity(next);
        setPrincipal(text === "2vxsx-fae" ? null : text);
        setReady(true);
      } catch {
        setIdentity(null);
        setPrincipal(null);
        setReady(true);
      }
    }

    void sync();
    return auth.subscribe(() => {
      void sync();
    });
  }, []);

  const value = useMemo<AuthStore>(
    () => ({
      ready,
      principal,
      identity,
      async login() {
        const auth = getClient();
        const next = await auth.signIn();
        setIdentity(next);
        setPrincipal(next.getPrincipal().toText());
      },
      async logout() {
        await getClient().signOut();
        setIdentity(null);
        setPrincipal(null);
      },
    }),
    [ready, principal, identity],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const store = useContext(AuthContext);
  if (!store) throw new Error("useAuth must be used within AuthProvider");
  return store;
}
