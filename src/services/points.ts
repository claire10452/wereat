import { PointsLedgerEntry, Redemption, Reward } from "@/types";
import { supabase, isSupabaseConfigured } from "./supabaseClient";
import { findMockRewards, mockDb, nextId, notifyMockChange } from "./mockBackend";
import { fetchProfile, updateProfile } from "./auth";

export const POINTS_PER_VALIDATED_VISIT = 10;
export const POINTS_PER_CROWD_REPORT = 40; // +10 visite validée = +50 ⛁ au total (maquette Arrival Gamification)

export async function getBalance(userId: string): Promise<number> {
  return (await fetchProfile(userId)).points;
}

export async function awardPoints(
  userId: string,
  delta: number,
  reason: string,
  placeId?: string
): Promise<number> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc("award_points", {
      p_user_id: userId,
      p_delta: delta,
      p_reason: reason,
      p_place_id: placeId ?? null
    });
    if (error) throw error;
    return data as number;
  }
  const entry: PointsLedgerEntry = {
    id: nextId("ledger"),
    userId,
    delta,
    reason,
    placeId,
    createdAt: new Date().toISOString()
  };
  mockDb.ledger.push(entry);
  const profile = await fetchProfile(userId);
  await updateProfile(userId, { points: profile.points + delta });
  notifyMockChange();
  return profile.points + delta;
}

export async function getLedger(userId: string): Promise<PointsLedgerEntry[]> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase
      .from("points_ledger")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    return (data ?? []).map((r: any) => ({
      id: r.id,
      userId: r.user_id,
      delta: r.delta,
      reason: r.reason,
      placeId: r.place_id,
      createdAt: r.created_at
    }));
  }
  return mockDb.ledger
    .filter((e) => e.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listRewards(): Promise<Reward[]> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.from("rewards").select("*").eq("is_active", true);
    return (data ?? []).map((r: any) => ({
      id: r.id,
      partnerId: r.partner_id,
      partnerName: r.partner_name,
      title: r.title,
      description: r.description,
      costPoints: r.cost_points,
      imageUrl: r.image_url,
      stock: r.stock
    }));
  }
  return findMockRewards();
}

function makeRedemptionCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "WRT-";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export async function redeemReward(userId: string, rewardId: string): Promise<Redemption> {
  const rewards = await listRewards();
  const reward = rewards.find((r) => r.id === rewardId);
  if (!reward) throw new Error("Récompense introuvable");
  const balance = await getBalance(userId);
  if (balance < reward.costPoints) {
    throw new Error("Points insuffisants pour cette récompense");
  }
  const redemption: Redemption = {
    id: nextId("redemption"),
    userId,
    rewardId,
    rewardTitle: reward.title,
    partnerName: reward.partnerName,
    code: makeRedemptionCode(),
    createdAt: new Date().toISOString()
  };
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc("redeem_reward", {
      p_user_id: userId,
      p_reward_id: rewardId
    });
    if (error) throw error;
    return redemption;
  }
  mockDb.redemptions.push(redemption);
  await awardPoints(userId, -reward.costPoints, `Échange : ${reward.title}`, undefined);
  notifyMockChange();
  return redemption;
}

export async function listRedemptions(userId: string): Promise<Redemption[]> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase
      .from("redemptions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    return (data ?? []).map((r: any) => ({
      id: r.id,
      userId: r.user_id,
      rewardId: r.reward_id,
      rewardTitle: r.reward_title,
      partnerName: r.partner_name,
      code: r.code,
      createdAt: r.created_at
    }));
  }
  return mockDb.redemptions
    .filter((r) => r.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
