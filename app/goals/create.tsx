import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { goalService } from '../../src/api/goalService';
import { COLORS, SPACING, FONT, RADIUS } from '../../src/constants/theme';

const SAVING_MODES = [
  { key: 'roundoff', label: '🔄 Round-Off', desc: 'Round up each transaction to nearest ₹10' },
  { key: 'percentage', label: '📊 Percentage', desc: 'Save a % of each transaction' },
  { key: 'fixed', label: '💰 Fixed Amount', desc: 'Save a fixed amount per transaction' },
];

const EMOJIS = ['🎯', '📱', '✈️', '🏠', '🚗', '💍', '📚', '🏋️', '🎮', '💻'];

export default function CreateGoalScreen() {
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savingMode, setSavingMode] = useState<'roundoff' | 'percentage' | 'fixed'>('roundoff');
  const [savingValue, setSavingValue] = useState('');
  const [deadline, setDeadline] = useState('');
  const [emoji, setEmoji] = useState('🎯');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!title || !targetAmount) {
      Alert.alert('Missing fields', 'Goal name and target amount are required.');
      return;
    }
    setLoading(true);
    try {
      await goalService.create({
        title,
        emoji,
        target_amount: parseFloat(targetAmount),
        saving_mode: savingMode,
        saving_value: savingValue ? parseFloat(savingValue) : 0,
        deadline: deadline || undefined,
      });
      Alert.alert('Goal Created! 🎉', 'Your saving goal is ready.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data ? JSON.stringify(e.response.data) : 'Failed to create goal.');
    } finally {
      setLoading(false);
    }
  };

  const needsValue = savingMode === 'percentage' || savingMode === 'fixed';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <TouchableOpacity onPress={() => router.back()} style={styles.back}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>New Saving Goal</Text>

      {/* Emoji Picker */}
      <Text style={styles.label}>Choose an Emoji</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiRow}>
        {EMOJIS.map((e) => (
          <TouchableOpacity
            key={e}
            style={[styles.emojiBtn, emoji === e && styles.emojiBtnActive]}
            onPress={() => setEmoji(e)}
          >
            <Text style={styles.emojiText}>{e}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.label}>Goal Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Buy iPhone 15"
        placeholderTextColor={COLORS.textMuted}
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Target Amount (₹) *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. 50000"
        placeholderTextColor={COLORS.textMuted}
        keyboardType="numeric"
        value={targetAmount}
        onChangeText={setTargetAmount}
      />

      <Text style={styles.label}>Deadline (YYYY-MM-DD, optional)</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. 2025-12-31"
        placeholderTextColor={COLORS.textMuted}
        value={deadline}
        onChangeText={setDeadline}
      />

      <Text style={styles.label}>Auto-Save Mode</Text>
      {SAVING_MODES.map((m) => (
        <TouchableOpacity
          key={m.key}
          style={[styles.modeCard, savingMode === m.key && styles.modeCardActive]}
          onPress={() => setSavingMode(m.key as any)}
        >
          <Text style={styles.modeLabel}>{m.label}</Text>
          <Text style={styles.modeDesc}>{m.desc}</Text>
        </TouchableOpacity>
      ))}

      {needsValue && (
        <>
          <Text style={styles.label}>
            {savingMode === 'percentage' ? 'Percentage (%)' : 'Fixed Amount (₹)'}
          </Text>
          <TextInput
            style={styles.input}
            placeholder={savingMode === 'percentage' ? 'e.g. 5' : 'e.g. 100'}
            placeholderTextColor={COLORS.textMuted}
            keyboardType="numeric"
            value={savingValue}
            onChangeText={setSavingValue}
          />
        </>
      )}

      <TouchableOpacity
        style={[styles.btn, loading && styles.btnDisabled]}
        onPress={handleCreate}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color={COLORS.white} />
          : <Text style={styles.btnText}>Create Goal {emoji}</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  back: { marginBottom: SPACING.md },
  backText: { color: COLORS.primary, fontSize: FONT.md, fontWeight: '600' },
  title: { fontSize: FONT.xxl, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.lg },
  label: { color: COLORS.textMuted, fontSize: FONT.sm, marginBottom: SPACING.xs, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 },
  input: {
    backgroundColor: COLORS.surface, color: COLORS.text, borderRadius: RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.md, fontSize: FONT.md,
    borderWidth: 1, borderColor: COLORS.border,
  },
  emojiRow: { marginBottom: SPACING.md },
  emojiBtn: {
    width: 48, height: 48, borderRadius: RADIUS.md, justifyContent: 'center',
    alignItems: 'center', backgroundColor: COLORS.surface, marginRight: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  emojiBtnActive: { borderColor: COLORS.primary, backgroundColor: '#1a1030' },
  emojiText: { fontSize: 24 },
  modeCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md,
    marginBottom: SPACING.sm, borderWidth: 1, borderColor: COLORS.border,
  },
  modeCardActive: { borderColor: COLORS.primary, backgroundColor: '#1a1030' },
  modeLabel: { fontSize: FONT.md, fontWeight: '700', color: COLORS.text, marginBottom: 2 },
  modeDesc: { fontSize: FONT.sm, color: COLORS.textMuted },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md, padding: SPACING.md,
    alignItems: 'center', marginTop: SPACING.lg,
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: COLORS.white, fontSize: FONT.lg, fontWeight: '700' },
});
