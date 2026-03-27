import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { rewardsService } from '../../src/api/rewardsService';
import { COLORS, SPACING, FONT, RADIUS } from '../../src/constants/theme';

export default function RewardsScreen() {
  const [coins, setCoins] = useState(0);
  const [streak, setStreak] = useState(0);
  const [myRewards, setMyRewards] = useState<any[]>([]);
  const [challenges, setChallenges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [summary, rewards, chall] = await Promise.all([
        rewardsService.getCoinSummary(),
        rewardsService.getMyRewards(),
        rewardsService.getChallenges(),
      ]);
      setCoins(summary.coins);
      setStreak(summary.streak);
      setMyRewards(rewards);
      setChallenges(chall);
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.accent} /></View>;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.accent} />}
    >
      <Text style={styles.pageTitle}>Rewards 🎁</Text>

      {/* Coin & Streak Hero */}
      <View style={styles.heroRow}>
        <View style={[styles.heroCard, { borderColor: COLORS.coin }]}>
          <Text style={styles.heroIcon}>🪙</Text>
          <Text style={styles.heroValue}>{coins}</Text>
          <Text style={styles.heroLabel}>Total Coins</Text>
        </View>
        <View style={[styles.heroCard, { borderColor: COLORS.streak }]}>
          <Text style={styles.heroIcon}>🔥</Text>
          <Text style={[styles.heroValue, { color: COLORS.streak }]}>{streak}</Text>
          <Text style={styles.heroLabel}>Day Streak</Text>
        </View>
      </View>

      {/* How to Earn */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How to Earn Coins</Text>
        {[
          { icon: '💰', text: 'Each auto-save earns +5 coins' },
          { icon: '🎯', text: 'Complete a goal earns +100 coins' },
          { icon: '🔥', text: 'Daily streak keeps coins multiplying' },
        ].map((item, i) => (
          <View key={i} style={styles.earnRow}>
            <Text style={styles.earnIcon}>{item.icon}</Text>
            <Text style={styles.earnText}>{item.text}</Text>
          </View>
        ))}
      </View>

      {/* Challenges */}
      {challenges.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏆 Active Challenges</Text>
          {challenges.map((c: any) => (
            <View key={c.id} style={styles.challengeCard}>
              <Text style={styles.challengeEmoji}>{c.emoji}</Text>
              <View style={{ flex: 1, marginLeft: SPACING.sm }}>
                <Text style={styles.challengeTitle}>{c.title}</Text>
                <Text style={styles.challengeDesc}>{c.description}</Text>
                <Text style={styles.challengeCoins}>🪙 +{c.target_coins} coins</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* My Earned Rewards */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Earned Rewards</Text>
        {myRewards.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No rewards yet. Start saving to earn! 🚀</Text>
          </View>
        )}
        {myRewards.map((r: any) => (
          <View key={r.id} style={styles.rewardRow}>
            <Text style={styles.rewardBadge}>{r.reward.badge_emoji}</Text>
            <View style={{ flex: 1, marginLeft: SPACING.sm }}>
              <Text style={styles.rewardTitle}>{r.reward.title}</Text>
              <Text style={styles.rewardDate}>{new Date(r.earned_at).toLocaleDateString('en-IN')}</Text>
            </View>
            <Text style={styles.rewardCoins}>+{r.coins_earned} 🪙</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  pageTitle: { fontSize: FONT.xxl, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.lg },
  heroRow: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.lg },
  heroCard: {
    flex: 1, backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    padding: SPACING.lg, alignItems: 'center', borderWidth: 2,
  },
  heroIcon: { fontSize: 36, marginBottom: SPACING.xs },
  heroValue: { fontSize: FONT.hero, fontWeight: '900', color: COLORS.accent },
  heroLabel: { fontSize: FONT.sm, color: COLORS.textMuted },
  section: { marginBottom: SPACING.lg },
  sectionTitle: { fontSize: FONT.lg, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },
  earnRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  earnIcon: { fontSize: 22, marginRight: SPACING.md },
  earnText: { color: COLORS.textMuted, fontSize: FONT.md, flex: 1 },
  challengeCard: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md,
    marginBottom: SPACING.sm, borderWidth: 1, borderColor: COLORS.accent,
  },
  challengeEmoji: { fontSize: 28 },
  challengeTitle: { fontSize: FONT.md, fontWeight: '700', color: COLORS.text },
  challengeDesc: { fontSize: FONT.sm, color: COLORS.textMuted },
  challengeCoins: { fontSize: FONT.sm, color: COLORS.accent, marginTop: 2 },
  emptyCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.lg,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  emptyText: { color: COLORS.textMuted, textAlign: 'center' },
  rewardRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md,
    marginBottom: SPACING.sm, borderWidth: 1, borderColor: COLORS.border,
  },
  rewardBadge: { fontSize: 28 },
  rewardTitle: { fontSize: FONT.md, fontWeight: '700', color: COLORS.text },
  rewardDate: { fontSize: FONT.sm, color: COLORS.textMuted },
  rewardCoins: { fontSize: FONT.md, fontWeight: '700', color: COLORS.accent },
});
