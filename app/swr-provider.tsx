"use client";

import { SWRConfig, type SWRConfiguration } from "swr";
import { fetcher } from "@/lib/fetcher";

// Shared by every hook. Values that match SWR's defaults are written out so the
// requirements they meet (R4) can be read here. See assumptions.md for the numbers.
const swrConfig: SWRConfiguration = {
  fetcher,
  revalidateOnReconnect: true,
  shouldRetryOnError: true,
  errorRetryCount: 3,
  errorRetryInterval: 2000,
};

export function SWRProvider({ children }: { children: React.ReactNode }) {
  return <SWRConfig value={swrConfig}>{children}</SWRConfig>;
}
