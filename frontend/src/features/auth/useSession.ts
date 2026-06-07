import { useQuery } from "@tanstack/react-query";
import { me } from "./auth.api";
import { useAuthStore } from "../../store/authStore";
import { useEffect } from "react";

export function useSession() {
    const setUser = useAuthStore(
        (state) => state.setUser
    );

    const query = useQuery({
        queryKey: ["session"],

        queryFn: me,

        retry: false,

        // onSuccess: (data) => {
        //     setUser(data.user);
        // },

        // onError: () => {
        //     setUser(null);
        // },
    });

    useEffect(() => {
        if (query.data?.user) {
            setUser(query.data.user);
        }

        if (query.isError) {
            setUser(null);
        }
    }, [query.data, query.isError, setUser]);

    return query;
}