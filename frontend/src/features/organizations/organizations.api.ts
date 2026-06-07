import { api } from "../../api/client";

export async function getOrganizations() {
    const response = await api.get("/organizations");

    return response.data;
}