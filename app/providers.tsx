"use client";

import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as amp from "@amplitude/analytics-browser";

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_AMPLITUDE_KEY) {
      amp.init(process.env.NEXT_PUBLIC_AMPLITUDE_KEY, undefined, { defaultTracking: true });
    }
  }, []);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
