import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, Text } from 'react-native';
import { Palette } from '@/constants/theme';

export default function AnalyticsModule() {
  return (
    <LinearGradient colors={[Palette.night, Palette.slate]} style={styles.flex}>
      <View style={styles.container}>
        <Text style={styles.heading}>Analytics</Text>
        <Text style={styles.copy}>Performance KPIs & trends dashboard coming.</Text>
      </View>
    </LinearGradient>
  );
}
const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, padding: 28, gap: 12 },
  heading: { color: Palette.textPrimary, fontSize: 30, fontWeight: '700' },
  copy: { color: Palette.textMuted },
});
