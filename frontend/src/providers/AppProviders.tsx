import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../app/queryClient";

import { AuthInitializer } from "./AuthInitializer";


interface Props {
    children: React.ReactNode;
}

export function AppProviders({ children }: Props) {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthInitializer>{children}</AuthInitializer>
        </QueryClientProvider>
    );
}


// By creating an AppProviders.tsx wrapper wrapper early on, you keep your main.tsx clean.

// Any time you need to inject a new global utility (like a Toast notification engine or a dark mode provider), you drop it here.