import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsState {
  token: string;
  setToken: (token: string) => void;
  clearToken: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      token: "",
      setToken: (token) => set({ token }),
      clearToken: () => set({ token: "" }),
    }),
    { name: "github-settings" },
  ),
);
