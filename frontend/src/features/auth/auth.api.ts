import { api } from "../../api/client";

interface LoginPayload {
    email: string;
    password: string;
}

export async function login(data: LoginPayload) {
    const response = await api.post("/auth/login", data);

    return response.data;
}

export async function me() {
    const response = await api.get("/auth/me");

    return response.data;
}

export async function logout() {
    const response = await api.post("/auth/logout");

    return response.data;
}