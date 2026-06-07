import { create } from "zustand";

import { persist } from "zustand/middleware";

interface OrganizationState {
    organizationId: string | null;
    setOrganizationId: (id: string) => void;
}

// export const userOrganizationStore = create<OrganizationState>((set) => ({
//     organizationId: null,
//     setOrganizationId: (id: string) =>
//         set({
//             organizationId: id,
//         }),
// }))

export const useOrganizationStore =
    create<OrganizationState>()(
        persist(
            (set) => ({
                organizationId: null,

                setOrganizationId: (id) =>
                    set({
                        organizationId: id,
                    }),
            }),
            {
                name: "organization-storage",
            }
        )
    );