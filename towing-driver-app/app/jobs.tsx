import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, Text } from 'react-native';
import { Palette } from '@/constants/theme';
import JobsScreen from './(tabs)/jobs';

// Wrapper so jobs are accessible via /jobs outside bottom tabs.
export default function JobsModule() {
  return (
    <LinearGradient colors={[Palette.night, Palette.slate]} style={{ flex: 1 }}>
      <JobsScreen />
    </LinearGradient>
  );
}
