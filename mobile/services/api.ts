import axios from "axios";
import { obterToken } from "./tokenService";

export const api = axios.create({
    baseURL: "http://{SEU_IP}:8080/api",
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use(async (config) => {
    const url = config.url ?? "";
    const metodo = config.method?.toUpperCase();
    const endpointPublico = url.startsWith("/auth/") ||
        (url === "/usuarios" && metodo === "POST");

    if (endpointPublico) {
        delete config.headers.Authorization;
        return config;
    }

    const token = await obterToken();

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});
