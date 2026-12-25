import "react-native-url-polyfill/auto";
import * as SecureStore from "expo-secure-store";
import { createClient } from "@supabase/supabase-js";
import { AppState } from "react-native";
export const api = "https://jlgwimxyhttpidxpdkha.supabase.co";
// Public project key. Authorization is enforced by Postgres RLS.
const key = "sb_publishable_vn1QjJzdkSDzPi66VrZHig_BHcgWLSf";
// Only a refresh token is retained, avoiding large session objects in Keychain.
const tokenKey = "turno.auth.refresh.v1";
export const client = createClient(api, key, {
  auth: {
    persistSession: false,
    detectSessionInUrl: false,
    autoRefreshToken: true,
  },
});
client.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT")
    void SecureStore.deleteItemAsync(tokenKey).catch(() => {});
  if (event === "TOKEN_REFRESHED" && session)
    void remember(session.refresh_token).catch(() => {});
});
AppState.addEventListener("change", (state) => {
  if (state === "active") client.auth.startAutoRefresh();
  else client.auth.stopAutoRefresh();
});
export function remember(token: string) {
  return SecureStore.setItemAsync(tokenKey, token, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}
export async function restore() {
  const token = await SecureStore.getItemAsync(tokenKey);
  if (!token) return null;
  const { data, error } = await client.auth.refreshSession({
    refresh_token: token,
  });
  if (error) {
    if (error.status === 400) await SecureStore.deleteItemAsync(tokenKey);
    throw error;
  }
  return data.session;
}
export async function forget() {
  await SecureStore.deleteItemAsync(tokenKey);
  await client.auth.signOut({ scope: "local" });
}
