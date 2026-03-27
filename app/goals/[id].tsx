import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Alert, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { goalService, Goal } from '../../src/api/goalService';
import { COLORS, SPACING, FONT, RADIUS } from '../../src/constants/theme';

export default function GoalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [goal, setGoal] = useState<Goal | null>(null);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const g = await goalService.get(Number(id));
      setGoal(g);
    } catch {
      Alert.alert('Error', 'Could not load goal.');
      router.back();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleSave = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      Alert.alert('Invalid Amount', 'Enter a valid amount to save.');
      return;
    }
    setSaving(true);
    try {
      const updated = await goalService.save(Number(id), amt);
      setGoal(updated);
      setAmount('');
      if (updated.status === 'completed') {
        Alert.alert('🎉 Goal Completed!', `You saved ₹${parseFloat(updated.target_amount).toLocaleString()} and earned 100 coins!`);
      }
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.error || 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Goal', 'Are you sure you want to delete this goal?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await goalService.delete(Number(id));
          router.back();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>
    );
  }

  if (!goal) return null;

  const pct = Math.min(goal.progress_percentage, 100);
  const isCompleted = goal.status === 'completed';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.primary} />}
    >
      <TouchableOpacity onPress={() => router.back()} style={styles.back}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      {/* Goal Header */}
      <View style={styles.goalHeader}>
        <Text style={styles.goalEmoji}>{goal.emoji}</Text>
        <Text style={styles.goalTitle}>{goal.title}</Text>
        <View style={[styles.statusBadge, isCompleted ? styles.statusCompleted : styles.statusActive]}>
          <Text style={styles.statusText}>{isCompleted ? '✅ Completed' : '🎯 Active'}</Text>
        </View>
      </View>

      {/* Amount Display */}
      <View style={styles.amtCard}>
        <Text style={styles.amtSaved}>₹{parseFloat(goal.saved_amount).toLocaleString()}</Text>
        <Text style={styles.amtLabel}>saved of <Text style={styles.amtTarget}>₹{parseFloat(goal.target_amount).toLocaleString()}</Text></Text>
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: `${pct}%` }, isCompleted && { backgroundColor: COLORS.accent }]} />
        </View>
        <Text style={styles.pctText}>{pct}% complete</Text>
      </View>

      {/* Meta Info */}
      <View style={styles.metaRow}>
        {goal.deadline && (
          <View style={styles.metaChip}>
            <Text style={styles.metaText}>📅 {goal.deadline}</Text>
          </View>
        )}
        {goal.daily_target !== '0.00' && (
          <View style={styles.metaChip}>
            <Text style={styles.metaText}>💸 ₹{parseFloat(goal.daily_target).toFixed(0)}/day</Text>
          </View>
        )}
        <View style={styles.metaChip}>
          <Text style={styles.metaText}>🔄 {goal.saving_mode}</Text>
        </View>
      </View>

      {/* Remaining */}
      {!isCompleted && (
        <View style={styles.remainCard}>
          <Text style={styles.remainLabel}>Remaining</Text>
          <Text style={styles.remainAmt}>₹{goal.remaining_amount.toLocaleString()}</Text>
        </View>
      )}

      {/* Manual Save */}
      {!isCompleted && (
        <View style={styles.saveCard}>
          <Text style={styles.saveTitle}>Add Savings</Text>
          <View style={styles.saveRow}>
            <TextInput
              style={styles.saveInput}
              placeholder="Amount (₹)"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />
            <TouchableOpacity
              style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving
                ? <ActivityIndicator color={COLORS.white} />
                : <Text style={styles.saveBtnText}>Save 💰</Text>}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Delete */}
      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteBtnText}>🗑 Delete Goal</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  back: { marginBottom: SPACING.md },
  backText: { color: COLORS.primary, fontSize: FONT.md, fontWeight: '600' },
  goalHeader: { alignItems: 'center', marginBottom: SPACING.lg },
  goalEmoji: { fontSize: 56, marginBottom: SPACING.sm },
  goalTitle: { fontSize: FONT.xxl, fontWeight: '800', color: COLORS.text, textAlign: 'center', marginBottom: SPACING.sm },
  statusBadge: { borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs },
  statusActive: { backgroundColor: '#0d3324' },
  statusCompleted: { backgroundColor: '#2d2000' },
  statusText: { fontSize: FONT.sm, fontWeight: '700', color: COLORS.text },
  amtCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.md,
  },
  amtSaved: { fontSize: FONT.hero, fontWeight: '900', color: COLORS.secondary },
  amtLabel: { color: COLORS.textMuted, fontSize: FONT.md, marginBottom: SPACING.md },
  amtTarget: { color: COLORS.text, fontWeight: '700' },
  progressBg: { width: '100%', height: 12, backgroundColor: COLORS.surfaceLight, borderRadius: RADIUS.full, marginBottom: SPACING.xs },
  progressFill: { height: 12, backgroundColor: COLORS.secondary, borderRadius: RADIUS.full },
  pctText: { color: COLORS.textMuted, fontSize: FONT.sm },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.md },
  metaChip: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.full, paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs, borderWidth: 1, borderColor: COLORS.border,
  },
  metaText: { color: COLORS.textMuted, fontSize: FONT.sm },
  remainCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.md,
  },
  remainLabel: { color: COLORS.textMuted, fontSize: FONT.md },
  remainAmt: { color: COLORS.danger, fontSize: FONT.xl, fontWeight: '800' },
  saveCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.md,
  },
  saveTitle: { fontSize: FONT.md, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm },
  saveRow: { flexDirection: 'row', gap: SPACING.sm },
  saveInput: {
    flex: 1, backgroundColor: COLORS.surfaceLight, color: COLORS.text,
    borderRadius: RADIUS.md, padding: SPACING.md, fontSize: FONT.md,
    borderWidth: 1, borderColor: COLORS.border,
  },
  saveBtn: { backgroundColor: COLORS.secondary, borderRadius: RADIUS.md, padding: SPACING.md, justifyContent: 'center', paddingHorizontal: SPACING.lg },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: COLORS.white, fontWeight: '700', fontSize: FONT.md },
  deleteBtn: {
    borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.danger,
  },
  deleteBtnText: { color: COLORS.danger, fontWeight: '700', fontSize: FONT.md },
});
