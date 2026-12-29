import React, { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppStackParamList } from "@/navigation/types";
import { palette, radius, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { useAuthStore } from "@/store/authStore";
import { useNearbyPlaces } from "@/hooks/useNearbyPlaces";
import { createGroupSession, getVotes, voteForPlace, subscribeGroups, localSessions, shareLocation } from "@/services/group";
import { getCurrentPosition, watchPosition, haversineKm } from "@/services/location";
import { Button } from "@/components/Button";
import { PLACE_TYPE_META, GroupSession, GroupVote } from "@/types";

type Props = NativeStackScreenProps<AppStackParamList, "GroupSession">;

export function GroupSessionScreen({ navigation }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const session = useAuthStore((s) => s.session);
  const isGroupMode = useAppStore((s) => s.isGroupMode);
  const setGroupMode = useAppStore((s) => s.setGroupMode);
  const groupSession = useAppStore((s) => s.groupSession);
  const setGroupSession = useAppStore((s) => s.setGroupSession);
  const center = useAppStore((s) => s.center);
  const { places } = useNearbyPlaces(4);
  const [votes, setVotes] = useState<GroupVote[]>([]);
  const [sessionName, setSessionName] = useState("");

  useEffect(() => {
    if (!groupSession || !session) return;
    getVotes(groupSession.id).then(setVotes);
    const unsub = subscribeGroups(() => {
      if (groupSession) getVotes(groupSession.id).then(setVotes);
    });
    let stop: (() => void) | null = null;
    (async () => {
      const pos = await getCurrentPosition();
      await shareLocation(
        groupSession.id,
        session.userId,
        `${session.profile.prenoms} ${session.profile.nom}`,
        pos
      );
      stop = await watchPosition((p) => {
        shareLocation(groupSession.id, session.userId, `${session.profile.prenoms}`, p).catch(() => null);
      });
    })();
    return () => {
      unsub();
      stop?.();
    };
  }, [groupSession, session]);

  const createSession = async () => {
    if (!session || !sessionName.trim()) return;
    const g = await createGroupSession(session.userId, sessionName.trim(), session.profile.prenoms);
    setGroupSession(g);
    setGroupMode(true);
  };

  const vote = async (placeId: string) => {
    if (!groupSession || !session) return;
    await voteForPlace(groupSession.id, session.userId, placeId);
    setVotes(await getVotes(groupSession.id));
  };

  const tally = useMemo(() => {
    const map = new Map<string, number>();
    votes.forEach((v) => map.set(v.placeId, (map.get(v.placeId) ?? 0) + 1));
    return map;
  }, [votes]);

  const winnerId = useMemo(() => {
    let best: string | null = null;
    let bestCount = 0;
    tally.forEach((count, placeId) => {
      if (count > bestCount) {
        best = placeId;
        bestCount = count;
      }
    });
    return best;
  }, [tally]);

  const myVote = useMemo(
    () => votes.find((v) => v.voterId === session?.userId)?.placeId ?? null,
    [votes, session]
  );

  if (!groupSession) {
    const existing = localSessions()[0] as GroupSession | undefined;
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
        <Text style={[typography.h1, { color: colors.text, padding: spacing.xl }]}>Mode Groupe 👥</Text>
        <View style={{ paddingHorizontal: spacing.xl, gap: spacing.m }}>
          <Text style={[typography.body, { color: colors.textMuted }]}>
            Crée une session, partage ta position avec tes potes et votez ensemble pour le resto.
          </Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
            placeholder="Nom de la session (ex : Soirée filles)"
            placeholderTextColor={colors.textMuted}
            value={sessionName}
            onChangeText={setSessionName}
          />
          <Button title="Créer une session" onPress={createSession} disabled={!sessionName.trim()} />
          {existing ? (
            <Button
              title={`Rejoindre « ${existing.name} »`}
              variant="outline"
              onPress={() => {
                setGroupSession(existing);
                setGroupMode(true);
              }}
            />
          ) : null}
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={{ color: palette.red, fontWeight: "800", textAlign: "center" }}>Retour</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <View style={styles.header}>
        <Text onPress={() => navigation.goBack()} style={{ fontSize: 22 }}>←</Text>
        <View style={{ flex: 1 }}>
          <Text style={[typography.h2, { color: colors.text }]}>{groupSession.name}</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {groupSession.memberIds.length} membre(s) · {votes.length} vote(s)
            {isGroupMode ? " · mode groupe actif" : ""}
          </Text>
        </View>
        <Pressable
          onPress={() => {
            setGroupMode(false);
            setGroupSession(null);
            navigation.goBack();
          }}
          style={[styles.quit, { backgroundColor: colors.surface }]}
        >
          <Text style={{ color: palette.red, fontWeight: "800" }}>Quitter</Text>
        </Pressable>
      </View>

      {winnerId ? (
        <View style={[styles.winner, { backgroundColor: palette.orangeSoft }]}>
          <Text style={[typography.h3, { color: palette.orangeDark }]}>
            🏆 Le groupe choisit : {places.find((p) => p.id === winnerId)?.name ?? "…"}
          </Text>
        </View>
      ) : null}

      <FlatList
        data={[...places].sort(
          (a, b) => (tally.get(b.id) ?? 0) - (tally.get(a.id) ?? 0)
        )}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: spacing.l, gap: spacing.s, paddingBottom: 60 }}
        renderItem={({ item }) => {
          const meta = PLACE_TYPE_META[item.type];
          const count = tally.get(item.id) ?? 0;
          const mine = myVote === item.id;
          return (
            <Pressable
              onPress={() => vote(item.id)}
              style={[
                styles.placeRow,
                { backgroundColor: colors.card, borderColor: mine ? palette.red : colors.border }
              ]}
            >
              <Text style={{ fontSize: 24 }}>{meta.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyBold, { color: colors.text }]}>{item.name}</Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  {meta.label} · {haversineKm(center, item.location).toFixed(1)} km
                </Text>
              </View>
              <View style={[styles.voteBadge, { backgroundColor: mine ? palette.red : colors.surface }]}>
                <Text style={{ color: mine ? "#fff" : colors.text, fontWeight: "900" }}>
                  👍 {count}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.m, padding: spacing.l },
  quit: { paddingHorizontal: spacing.m, paddingVertical: spacing.s, borderRadius: radius.pill },
  winner: { marginHorizontal: spacing.l, padding: spacing.m, borderRadius: radius.m },
  placeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.m,
    padding: spacing.m,
    borderRadius: radius.l,
    borderWidth: 2
  },
  voteBadge: { paddingHorizontal: spacing.m, paddingVertical: spacing.xs, borderRadius: radius.pill },
  input: { height: 52, borderRadius: radius.m, paddingHorizontal: spacing.l, fontSize: 15, borderWidth: 1.5 }
});
