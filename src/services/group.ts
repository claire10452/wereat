import { GeoPoint, GroupSession, GroupVote } from "@/types";
import { supabase, isSupabaseConfigured } from "./supabaseClient";
import { mockDb, nextId, notifyMockChange, onMockChange } from "./mockBackend";

export async function createGroupSession(
  hostId: string,
  name: string,
  displayName: string
): Promise<GroupSession> {
  const session: GroupSession = {
    id: nextId("group"),
    name,
    hostId,
    memberIds: [hostId],
    createdAt: new Date().toISOString()
  };
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from("group_sessions")
      .insert({ name, host_id: hostId, member_ids: [hostId] });
    if (error) throw error;
    return session;
  }
  mockDb.groups.push(session);
  notifyMockChange();
  return session;
}

export function joinLocalSession(sessionId: string, userId: string): GroupSession | null {
  const g = mockDb.groups.find((x) => x.id === sessionId);
  if (g && !g.memberIds.includes(userId)) {
    g.memberIds.push(userId);
    notifyMockChange();
  }
  return g ?? null;
}

export async function shareLocation(
  sessionId: string,
  userId: string,
  displayName: string,
  location: GeoPoint
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from("group_locations").upsert(
      {
        session_id: sessionId,
        user_id: userId,
        display_name: displayName,
        latitude: location.latitude,
        longitude: location.longitude,
        updated_at: new Date().toISOString()
      },
      { onConflict: "session_id,user_id" }
    );
    return;
  }
  notifyMockChange();
}

export async function voteForPlace(
  sessionId: string,
  voterId: string,
  placeId: string
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase
      .from("group_votes")
      .upsert(
        { session_id: sessionId, voter_id: voterId, place_id: placeId },
        { onConflict: "session_id,voter_id" }
      );
    return;
  }
  const existing = mockDb.groupVotes.find(
    (v) => v.placeId !== placeId && v.voterId === voterId
  );
  mockDb.groupVotes.push({ placeId, voterId, createdAt: new Date().toISOString() });
  if (existing) {
    mockDb.groupVotes.splice(mockDb.groupVotes.indexOf(existing), 1);
  }
  notifyMockChange();
}

export async function getVotes(sessionId: string): Promise<GroupVote[]> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase
      .from("group_votes")
      .select("*")
      .eq("session_id", sessionId);
    return (data ?? []).map((v: any) => ({
      placeId: v.place_id,
      voterId: v.voter_id,
      createdAt: v.created_at
    }));
  }
  return mockDb.groupVotes.filter((v) => {
    const g = mockDb.groups.find((x) => x.id === sessionId);
    return g?.memberIds.includes(v.voterId);
  });
}

export function subscribeGroups(callback: () => void): () => void {
  if (isSupabaseConfigured && supabase) {
    const client = supabase;
    const channel = client
      .channel("groups")
      .on("postgres_changes", { event: "*", schema: "public", table: "group_votes" }, callback)
      .on("postgres_changes", { event: "*", schema: "public", table: "group_locations" }, callback)
      .subscribe();
    return () => {
      client.removeChannel(channel);
    };
  }
  return onMockChange(callback);
}

export function localSessions(): GroupSession[] {
  return mockDb.groups;
}
