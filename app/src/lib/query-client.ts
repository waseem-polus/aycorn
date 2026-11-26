import { QueryClient } from "@tanstack/react-query";

/**
 * The app's single QueryClient. It lives here, not in main.tsx, because
 * importing the entry module from elsewhere lets Vite's HMR load it a second
 * time under a new `?t=` URL, which re-runs `createRoot` and mounts a second
 * copy of the whole app (and a second QueryClient) on the same page.
 */
export const queryClient = new QueryClient();
