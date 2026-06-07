import { Link } from "react-router-dom";

export function Sidebar() {
    return (
        <aside className="w-64 border-r bg-white p-4">
            <h2 className="mb-6 text-xl font-bold">
                SaaS App
            </h2>

            <nav className="space-y-2">
                <Link
                    to="/dashboard/projects"
                    className="block rounded p-2 hover:bg-gray-100"
                >
                    Projects
                </Link>

                <Link
                    to="/dashboard/tasks"
                    className="block rounded p-2 hover:bg-gray-100"
                >
                    Tasks
                </Link>

                <Link
                    to="/dashboard/billing"
                    className="block rounded p-2 hover:bg-gray-100"
                >
                    Billing
                </Link>
            </nav>
        </aside>
    );
}