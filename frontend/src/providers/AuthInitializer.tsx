//This restores auth before app renders.


import { useSession } from "../features/auth/useSession";

interface Props {
    children: React.ReactNode;
}

export function AuthInitializer({
    children,
}: Props) {
    const { isLoading } = useSession();

    if (isLoading) {
        return <div>Loading...</div>;
    }

    return <>{children}</>;
}


// Why This Exists

// Without this:

// 1 app renders before auth restored
// 2 causes flickering
// 3 protected routes fail briefly

// This solves it.