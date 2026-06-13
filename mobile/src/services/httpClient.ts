import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

const BASE_URL =
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ?? "http://localhost:4000/api/v1";

const ACCESS_KEY = "aura.accessToken";
const REFRESH_KEY = "aura.refreshToken";

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const tokenStore = {
  get: async () => ({
    access: await AsyncStorage.getItem(ACCESS_KEY),
    refresh: await AsyncStorage.getItem(REFRESH_KEY),
  }),
  set: async (access: string, refresh: string) => {
    await AsyncStorage.multiSet([
      [ACCESS_KEY, access],
      [REFRESH_KEY, refresh],
    ]);
  },
  clear: async () => {
    await AsyncStorage.multiRemove([ACCESS_KEY, REFRESH_KEY]);
  },
};

async function refresh(): Promise<string | null> {
  const { refresh: refreshToken } = await tokenStore.get();
  if (!refreshToken) return null;
  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  await AsyncStorage.setItem(ACCESS_KEY, json.data.accessToken);
  return json.data.accessToken as string;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
  isForm?: boolean;
  retry?: boolean;
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true, isForm = false, retry = true } = opts;
  const headers: Record<string, string> = {};
  if (!isForm) headers["content-type"] = "application/json";
  if (auth) {
    const { access } = await tokenStore.get();
    if (access) headers.authorization = `Bearer ${access}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: isForm ? (body as FormData) : body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth && retry) {
    const newToken = await refresh();
    if (newToken) return request<T>(path, { ...opts, retry: false });
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, json.code ?? "ERROR", json.error ?? "Request failed");
  }
  return json.data as T;
}

export { BASE_URL };
