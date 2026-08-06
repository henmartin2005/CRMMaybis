import axios from "axios";

// Guardamos tokens separados para poder, en teoría, tener abierta una sesión
// de staff y una de portal en el mismo navegador (pestañas distintas) sin pisarse.
const TOKEN_KEYS = {
  staff: "mw_staff_token",
  client: "mw_client_token",
};

export function saveToken(kind, token) {
  localStorage.setItem(TOKEN_KEYS[kind], token);
}

export function getToken(kind) {
  return localStorage.getItem(TOKEN_KEYS[kind]);
}

export function clearToken(kind) {
  localStorage.removeItem(TOKEN_KEYS[kind]);
}

export function createApiClient(kind) {
  const client = axios.create({ baseURL: "/api" });
  client.interceptors.request.use((config) => {
    const token = getToken(kind);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
  return client;
}

export const staffApi = createApiClient("staff");
export const clientApi = createApiClient("client");
