import { create } from "zustand";
import {
  AddressSuggestion,
  CrowdLevel,
  GeoPoint,
  GroupSession,
  PlaceFilters,
  TravelMode
} from "@/types";
import { ThemeMode } from "@/theme";
import { DEFAULT_CENTER } from "@/data/mock";

interface ArrivalPrompt {
  placeId: string;
  placeName: string;
}

interface AppState {
  themeMode: ThemeMode;
  setThemeMode: (m: ThemeMode) => void;

  center: GeoPoint;
  setCenter: (c: GeoPoint) => void;
  locationLabel: string;
  setLocationLabel: (l: string) => void;

  filters: PlaceFilters;
  toggleDietTag: (t: import("@/types").DietTag) => void;
  toggleType: (t: import("@/types").PlaceType) => void;
  clearFilters: () => void;

  isGroupMode: boolean;
  setGroupMode: (v: boolean) => void;
  groupSession: GroupSession | null;
  setGroupSession: (g: GroupSession | null) => void;

  onPickAddress: ((a: AddressSuggestion) => void) | null;
  requestAddressPick: (cb: (a: AddressSuggestion) => void) => void;

  arrivalPrompt: ArrivalPrompt | null;
  showArrivalPrompt: (p: ArrivalPrompt) => void;
  clearArrivalPrompt: () => void;

  activeNavigation: { placeId: string; placeName: string; mode: TravelMode } | null;
  startNavigation: (placeId: string, placeName: string, mode: TravelMode) => void;
  stopNavigation: () => void;

  selectedPlaceId: string | null;
  setSelectedPlaceId: (id: string | null) => void;

  crowdFlash: { placeId: string; level: CrowdLevel } | null;
  flashCrowd: (placeId: string, level: CrowdLevel) => void;

  isPremium: boolean;
  premiumSince: string | null;
  setPremium: (v: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  themeMode: "system",
  setThemeMode: (themeMode) => set({ themeMode }),

  center: DEFAULT_CENTER,
  setCenter: (center) => set({ center }),
  locationLabel: "Ma position actuelle",
  setLocationLabel: (locationLabel) => set({ locationLabel }),

  filters: { dietTags: [], types: [] },
  toggleDietTag: (t) =>
    set((s) => ({
      filters: {
        ...s.filters,
        dietTags: s.filters.dietTags.includes(t)
          ? s.filters.dietTags.filter((x) => x !== t)
          : [...s.filters.dietTags, t]
      }
    })),
  toggleType: (t) =>
    set((s) => ({
      filters: {
        ...s.filters,
        types: s.filters.types.includes(t)
          ? s.filters.types.filter((x) => x !== t)
          : [...s.filters.types, t]
      }
    })),
  clearFilters: () => set({ filters: { dietTags: [], types: [] } }),

  isGroupMode: false,
  setGroupMode: (isGroupMode) => set({ isGroupMode }),
  groupSession: null,
  setGroupSession: (groupSession) => set({ groupSession }),

  onPickAddress: null,
  requestAddressPick: (cb) => set({ onPickAddress: cb }),

  arrivalPrompt: null,
  showArrivalPrompt: (arrivalPrompt) => set({ arrivalPrompt }),
  clearArrivalPrompt: () => set({ arrivalPrompt: null }),

  activeNavigation: null,
  startNavigation: (placeId, placeName, mode) =>
    set({ activeNavigation: { placeId, placeName, mode } }),
  stopNavigation: () => set({ activeNavigation: null }),

  selectedPlaceId: null,
  setSelectedPlaceId: (selectedPlaceId) => set({ selectedPlaceId }),

  crowdFlash: null,
  flashCrowd: (placeId, level) => set({ crowdFlash: { placeId, level } }),

  isPremium: false,
  premiumSince: null,
  setPremium: (isPremium) =>
    set({ isPremium, premiumSince: isPremium ? new Date().toISOString() : null })
}));
