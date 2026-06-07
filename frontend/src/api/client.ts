import axios from "axios";
import { useOrganizationStore } from "../store/organizationStore";

export const api = axios.create({
    baseURL: "http://localhost:8000/api",
    withCredentials: true, // this allow to send cookies
});

api.interceptors.request.use((config) => {
    const organizationId = useOrganizationStore.getState().organizationId;

    if (organizationId) {
        config.headers["X-Organization-Id"] = organizationId;
    }

    return config;
});

//this will refresh the token
api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            !originalRequest._retry
        ) {
            originalRequest._retry = true;

            try {
                await api.post("/auth/refresh");

                return api(originalRequest);
            } catch (refreshError) {
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }

    //WHAT IT DOES

    // 1 If access token expired:
    // 2 refresh automatically
    // 3 retry request
    // 4 user continues normally
);