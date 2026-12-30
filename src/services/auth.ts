import * as SecureStore from "expo-secure-store";
import { UserProfile } from "@/types";
import { supabase, isSupabaseConfigured } from "./supabaseClient";
import { DEV_OTP, mockDb, nextId, seedDemoUser } from "./mockBackend";
import { mockProfile } from "@/data/mock";

export interface RegisterInput {
  nom: string;
  prenoms: string;
  dateNaissance: string;
  email: string;
  telephone: string;
  password: string;
}

export interface Session {
  accessToken: string;
  userId: string;
  profile: UserProfile;
}

const SESSION_KEY = "wereat.session";

export function isEmail(identifier: string): boolean {
  return identifier.includes("@");
}

export async function signUp(input: RegisterInput): Promise<{ contact: string }> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: {
          nom: input.nom,
          prenoms: input.prenoms,
          date_naissance: input.dateNaissance,
          telephone: input.telephone
        }
      }
    });
    if (error) throw error;
    return { contact: input.telephone || input.email };
  }
  seedDemoUser();
  const otp = DEV_OTP;
  mockDb.users.set(input.email, {
    password: input.password,
    otp,
    profile: mockProfile({
      id: nextId("user"),
      nom: input.nom,
      prenoms: input.prenoms,
      dateNaissance: input.dateNaissance,
      email: input.email,
      telephone: input.telephone,
      points: 0,
      hasOnboarded: false
    })
  });
  mockDb.users.set(input.telephone, { password: input.password, otp, profile: mockProfile({ id: nextId("user") }) });
  return { contact: input.telephone };
}

export async function verifyOtp(contact: string, token: string): Promise<Session> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.verifyOtp({
      ...(isEmail(contact) ? { email: contact } : { phone: contact }),
      token,
      type: "sms"
    });
    if (error) throw error;
    const profile = await fetchProfile(data.user!.id);
    const session = {
      accessToken: data.session!.access_token,
      userId: data.user!.id,
      profile
    };
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
    return session;
  }
  seedDemoUser();
  const entry = mockDb.users.get(contact);
  if (!entry || entry.otp !== token) {
    throw new Error("Code OTP invalide");
  }
  const session: Session = {
    accessToken: `mock-${Date.now()}`,
    userId: entry.profile.id,
    profile: entry.profile
  };
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function signIn(identifier: string, password: string): Promise<Session> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword(
      isEmail(identifier)
        ? { email: identifier, password }
        : { phone: identifier, password }
    );
    if (error) throw error;
    const profile = await fetchProfile(data.user.id);
    const session = { accessToken: data.session.access_token, userId: data.user.id, profile };
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
    return session;
  }
  seedDemoUser();
  const entry = mockDb.users.get(identifier);
  if (!entry || entry.password !== password) {
    throw new Error("Identifiants incorrects");
  }
  const session: Session = {
    accessToken: `mock-${Date.now()}`,
    userId: entry.profile.id,
    profile: entry.profile
  };
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function requestPasswordReset(contact: string): Promise<{ contact: string }> {
  if (isSupabaseConfigured && supabase) {
    if (isEmail(contact)) {
      const { error } = await supabase.auth.resetPasswordForEmail(contact);
      if (error) throw error;
    } else {
      const { error } = await supabase.auth.signInWithOtp({ phone: contact });
      if (error) throw error;
    }
    return { contact };
  }
  seedDemoUser();
  const entry = mockDb.users.get(contact);
  if (!entry) throw new Error("Aucun compte trouvé pour ce contact");
  entry.otp = DEV_OTP;
  return { contact };
}

export async function resetPassword(contact: string, token: string, newPassword: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
    return;
  }
  const entry = mockDb.users.get(contact);
  if (!entry || entry.otp !== token) throw new Error("Code invalide");
  entry.password = newPassword;
  entry.otp = undefined;
}

export async function fetchProfile(userId: string): Promise<UserProfile> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.from("profiles").select("*").eq("id", userId).single();
    return {
      id: data.id,
      nom: data.nom,
      prenoms: data.prenoms,
      dateNaissance: data.date_naissance,
      email: data.email,
      telephone: data.telephone,
      points: data.points,
      hasOnboarded: data.has_onboarded,
      createdAt: data.created_at
    };
  }
  for (const entry of mockDb.users.values()) {
    if (entry.profile.id === userId) return entry.profile;
  }
  return mockProfile({ id: userId });
}

export async function saveSession(session: Session): Promise<void> {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
}

export async function loadSession(): Promise<Session | null> {
  const raw = await SecureStore.getItemAsync(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

export async function updateProfile(userId: string, patch: Partial<UserProfile>): Promise<UserProfile> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("profiles")
      .update({
        nom: patch.nom,
        prenoms: patch.prenoms,
        date_naissance: patch.dateNaissance,
        telephone: patch.telephone,
        has_onboarded: patch.hasOnboarded
      })
      .eq("id", userId)
      .select()
      .single();
    if (error) throw error;
    return fetchProfile(userId);
  }
  for (const entry of mockDb.users.values()) {
    if (entry.profile.id === userId) {
      Object.assign(entry.profile, patch);
      return entry.profile;
    }
  }
  return mockProfile({ id: userId, ...patch });
}
