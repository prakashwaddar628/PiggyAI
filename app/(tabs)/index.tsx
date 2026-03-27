import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, ActivityIndicator, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { authService } from '../../src/api/authService';
import { goalService, Goal } from '../../src/api/goalService';
import { rewardsService } from '../../src/api/rewardsService';
import { COLORS, SPACING, FONT, RADIUS } from '../../src/constants/theme';

export default function DashboardScreen() {
  const [user, setUser] = useState<any>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [coins, setCoins] = useState(0);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [profileData, goalsData, coinsData] = await Promise.all([
        authService.getProfile(),
        goalService.list(),
        rewardsService.getCoinSummary(),
      ]);
      setUser(profileData);
      setGoals(goalsData.filter((g: Goal) => g.status === 'active'));
      setCoins(coinsData.coins);
      setStreak(coinsData.streak);
    } catch {
      // Token expired — send to login
      router.replace('/auth/login');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleLogout = async () => {
    await authService.logout();
    router.replace('/auth/login');
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const totalSaved = goals.reduce((sum, g) => sum + parseFloat(g.saved_amount), 0);
  const greeting = user?.first_name ? `Hey ${user.first_name} 👋` : 'Hey there 👋';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.subGreeting}>Let's grow your savings 🐷</Text>
        </View>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: COLORS.surface }]}>
          <Text style={styles.statIcon}>🪙</Text>
          <Text style={styles.statValue}>{coins}</Text>
          <Text style={styles.statLabel}>Coins</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: COLORS.surface }]}>
          <Text style={styles.statIcon}>🔥</Text>
          <Text style={styles.statValue}>{streak}</Text>
          <Text style={styles.statLabel}>Streak</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: COLORS.surface }]}>
          <Text style={styles.statIcon}>💰</Text>
          <Text style={styles.statValue}>₹{totalSaved.toFixed(0)}</Text>
          <Text style={styles.statLabel}>Saved</Text>
        </View>
      </View>

      {/* Goals Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Active Goals</Text>
        <TouchableOpacity onPress={() => router.push('/goals/create')}>
          <Text style={styles.addBtn}>+ New</Text>
        </TouchableOpacity>
      </View>

      {goals.length === 0 && (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>🎯 No goals yet!</Text>
          <Text style={styles.emptySubText}>Create your first saving goal to get started.</Text>
        </View>
      )}

      {goals.map((goal) => (
        <TouchableOpacity
          key={goal.id}
          style={styles.goalCard}
          onPress={() => router.push(`/goals/${goal.id}` as any)}
        >
          <View style={styles.goalTop}>
            <Text style={styles.goalEmoji}>{goal.emoji}</Text>
            <View style={{ flex: 1, marginLeft: SPACING.sm }}>
              <Text style={styles.goalTitle}>{goal.title}</Text>
              <Text style={styles.goalAmt}>₹{parseFloat(goal.saved_amount).toLocaleString()} / ₹{parseFloat(goal.target_amount).toLocaleString()}</Text>
            </View>
            <Text style={styles.goalPct}>{goal.progress_percentage}%</Text>
          </View>
          {/* Progress Bar */}
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${Math.min(goal.progress_percentage, 100)}%` }]} />
          </View>
          {goal.daily_target !== '0.00' && (
            <Text style={styles.dailyTarget}>📅 Daily target: ₹{parseFloat(goal.daily_target).toFixed(0)}</Text>
          )}
        </TouchableOpacity>
      ))}

      {/* AI Insight Placeholder */}
      <View style={styles.insightCard}>
        <Text style={styles.insightTitle}>🧠 AI Insight</Text>
        <Text style={styles.insightText}>
          {totalSaved > 0
            ? `You've saved ₹${totalSaved.toFixed(0)} across ${goals.length} goal(s). Keep it up!`
            : 'Set up a goal and start saving. Every rupee counts! 💪'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.lg },
  greeting: { fontSize: FONT.xl, fontWeight: '800', color: COLORS.text },
  subGreeting: { fontSize: FONT.sm, color: COLORS.textMuted, marginTop: 2 },
  logout: { color: COLORS.danger, fontSize: FONT.sm, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  statCard: {
    flex: 1, borderRadius: RADIUS.md, padding: SPACING.md,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  statIcon: { fontSize: 22 },
  statValue: { fontSize: FONT.xl, fontWeight: '800', color: COLORS.text },
  statLabel: { fontSize: FONT.sm, color: COLORS.textMuted },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  sectionTitle: { fontSize: FONT.lg, fontWeight: '700', color: COLORS.text },
  addBtn: { color: COLORS.primary, fontWeight: '700', fontSize: FONT.md },
  emptyCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.xl,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.md,
  },
  emptyText: { fontSize: FONT.xl, color: COLORS.text, marginBottom: SPACING.sm },
  emptySubText: { color: COLORS.textMuted, textAlign: 'center' },
  goalCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md,
    marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border,
  },
  goalTop: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  goalEmoji: { fontSize: 28 },
  goalTitle: { fontSize: FONT.md, fontWeight: '700', color: COLORS.text },
  goalAmt: { fontSize: FONT.sm, color: COLORS.textMuted },
  goalPct: { fontSize: FONT.md, fontWeight: '700', color: COLORS.secondary },
  progressBg: { height: 8, backgroundColor: COLORS.surfaceLight, borderRadius: RADIUS.full, marginBottom: SPACING.xs },
  progressFill: { height: 8, backgroundColor: COLORS.secondary, borderRadius: RADIUS.full },
  dailyTarget: { fontSize: FONT.sm, color: COLORS.textMuted },
  insightCard: {
    backgroundColor: '#1a1030', borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.primary, marginTop: SPACING.sm,
  },
  insightTitle: { fontSize: FONT.md, fontWeight: '700', color: COLORS.primary, marginBottom: SPACING.xs },
  insightText: { color: COLORS.textMuted, fontSize: FONT.sm, lineHeight: 20 },
});
