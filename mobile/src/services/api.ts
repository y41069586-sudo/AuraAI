import Constants from "expo-constants";
import { mockApi } from "./mockApi";

/**
 * App data facade.
 *
 * The app ships with a fully self-contained, AsyncStorage-backed mock so it
 * runs end-to-end without a server (ideal for demos and previews). Flip
 * `extra.useMock` to `false` in `app.json` once the backend is reachable; the
 * HTTP client (`./httpClient`) implements the same response envelope.
 */
const USE_MOCK = (Constants.expoConfig?.extra?.useMock as boolean | undefined) ?? true;

export const api = mockApi;
export const usingMock = USE_MOCK;
export { ApiError } from "./httpClient";
