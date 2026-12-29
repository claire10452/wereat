import { create } from "zustand";
import { Session } from "@/services/auth";
import { UserProfile } from "@/types";

interface AuthState {
  session: Session | null;
  hydrated: boolean;
  setSession: (s: Session | null) => void;
  setProfile: (p: UserProfile) => void;
  setHydrated: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  hydrated: false,
  setSession: (session) => set({ session }),
  setProfile: (profile) =>
    set((state) =>
      state.session ? { session: { ...state.session, profile } } : state
    ),
  setHydrated: () => set({ hydrated: true })
}));
