import { OrganizationSwitcher } from "../features/organizations/components/OrganizationSwitcher";

export function Topbar() {
    return (
        <header className="flex items-center justify-between border-b bg-white px-6 py-4">
            <h1 className="text-lg font-semibold">
                Dashboard
            </h1>

            <OrganizationSwitcher />
        </header>
    );
}