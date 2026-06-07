import { BrowserRouter, Routes, Route } from "react-router-dom";



import { ProtectedRoute } from "./ProtectedRoute";
import { DashboardLayout } from "../layouts/DashboardLayout";

export function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<h1>Home</h1>} />

                <Route path="/login" element={<h1>Login</h1>} />

                <Route
                    path="/dashboard"
                    element={
                        <DashboardLayout />
                    }
                >

                    <Route
                        path="projects"
                        element={<h1>Projects</h1>}
                    />

                    <Route
                        path="tasks"
                        element={<h1>Tasks</h1>}
                    />

                    <Route
                        path="billing"
                        element={<h1>Billing</h1>}
                    />
                </Route>
            </Routes>
        </BrowserRouter >
    );
}