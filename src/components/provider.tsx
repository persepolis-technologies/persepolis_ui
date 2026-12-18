"use client";

import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { ChakraProvider } from "@chakra-ui/react";
import { useServerInsertedHTML } from "next/navigation";
import { useState } from "react";
import { AuthProvider } from "@/lib/auth";
import { PoolProvider } from "@/lib/use-miners";
import { system } from "@/lib/theme";

export function Provider({ children }: { children: React.ReactNode }) {
  const [{ cache, flush }] = useState(() => {
    const cache = createCache({ key: "css" });
    cache.compat = true;
    const previousInsert = cache.insert;
    let inserted: string[] = [];

    // compat mode stores rules on the cache instead of emitting a <style> beside
    // each element. Those inline tags were inside tables, so the browser moved
    // them and hydration failed.
    cache.insert = (...args) => {
      const serialized = args[1];
      if (cache.inserted[serialized.name] === undefined) {
        inserted.push(serialized.name);
      }
      return previousInsert(...args);
    };

    const flush = () => {
      const previouslyInserted = inserted;
      inserted = [];
      return previouslyInserted;
    };

    return { cache, flush };
  });

  useServerInsertedHTML(() => {
    const names = flush();
    if (names.length === 0) return null;
    let styles = "";
    for (const name of names) {
      const rules = cache.inserted[name];
      if (typeof rules === "string") styles += rules;
    }
    if (!styles) return null;
    return (
      <style
        data-emotion={`${cache.key} ${names.join(" ")}`}
        dangerouslySetInnerHTML={{ __html: styles }}
      />
    );
  });

  return (
    <CacheProvider value={cache}>
      <ChakraProvider value={system}>
        <AuthProvider>
          <PoolProvider>{children}</PoolProvider>
        </AuthProvider>
      </ChakraProvider>
    </CacheProvider>
  );
}
