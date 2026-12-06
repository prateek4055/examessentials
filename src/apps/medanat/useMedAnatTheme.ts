import { useSyncExternalStore } from "react";

const key = "medanat.studio.theme.v2";
const event = "medanat:environment";
function readTheme(): "light" | "dark" {
  return localStorage.getItem(key) === "dark" ? "dark" : "light";
}
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(event, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(event, refresh);
  };
}
function toggleTheme() {
  localStorage.setItem(key, readTheme() === "light" ? "dark" : "light");
  window.dispatchEvent(new Event(event));
}
export function useMedAnatTheme() {
  const theme = useSyncExternalStore<"light" | "dark">(subscribe, readTheme, () => "light");
  return { theme, toggleTheme };
}
