import { useOrganizations } from "../hooks/useOrganizations";

import { useOrganizationStore } from "../../../store/organizationStore";

export function OrganizationSwitcher() {
    const { data, isLoading } = useOrganizations();

    const organizationId = useOrganizationStore(
        (state) => state.organizationId
    );

    const setOrganizationId = useOrganizationStore(
        (state) => state.setOrganizationId
    );

    if (isLoading) {
        return <div>Loading...</div>;
    }

    return (
        <select
            value={organizationId || ""}
            onChange={(e) =>
                setOrganizationId(e.target.value)
            }
            className="rounded border px-3 py-2"
        >
            <option value="">
                Select organization
            </option>

            {data?.organizations?.map((org: any) => (
                <option
                    key={org._id}
                    value={org._id}
                >
                    {org.name}
                </option>
            ))}
        </select>
    );
}