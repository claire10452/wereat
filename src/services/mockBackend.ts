import {
  CrowdReport,
  GroupSession,
  GroupVote,
  PointsLedgerEntry,
  Redemption,
  UserProfile,
  Visit
} from "@/types";
import { MOCK_PLACES, MOCK_REWARDS, mockProfile } from "@/data/mock";

export const DEV_OTP = "123456";

type Listener = () => void;

export const mockDb = {
  users: new Map<string, { password: string; profile: UserProfile; otp?: string }>(),
  crowdReports: [] as CrowdReport[],
  visits: [] as Visit[],
  ledger: [] as PointsLedgerEntry[],
  redemptions: [] as Redemption[],
  groups: [] as GroupSession[],
  groupVotes: [] as GroupVote[],
  listeners: new Set<Listener>()
};

export function notifyMockChange() {
  mockDb.listeners.forEach((l) => l());
}

export function onMockChange(l: Listener): () => void {
  mockDb.listeners.add(l);
  return () => {
    mockDb.listeners.delete(l);
  };
}

let seq = 1;
export const nextId = (prefix: string) => `${prefix}-${Date.now()}-${seq++}`;

export function seedDemoUser() {
  if (mockDb.users.size === 0) {
    mockDb.users.set("lea.martin@example.com", {
      password: "wereat-demo",
      profile: mockProfile({ hasOnboarded: true, points: 120 })
    });
    mockDb.users.set("+33612345678", {
      password: "wereat-demo",
      profile: mockProfile({ hasOnboarded: true, points: 120 })
    });
  }
}

export function findMockPlaces() {
  return MOCK_PLACES;
}

export function findMockRewards() {
  return MOCK_REWARDS;
}
