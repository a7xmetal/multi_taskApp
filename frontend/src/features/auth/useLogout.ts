import { useMutation } from "@tanstack/react-query";
import { logout } from "./auth.api";
import { useAuthStore } from "../../store/authStore";

export function useLogout() {
    const clearAuth = useAuthStore(
        (state) => state.logout
    );

    return useMutation({
        mutationFn: logout,

        onSuccess: () => {
            clearAuth();
        },
    });
}