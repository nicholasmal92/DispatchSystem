import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Palette } from '@/constants/theme';

interface FeaturePlaceholderProps {
  title: string;
  description?: string;
  bullets?: string[];
  footerNote?: string;
}

export function FeaturePlaceholder({ title, description, bullets, footerNote }: FeaturePlaceholderProps) {
  return (
    <LinearGradient colors={[Palette.night, Palette.slate]} style={styles.gradient}>
      <View style={styles.container}>
        <Text style={styles.title}>{title}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
        {bullets?.length ? (
          <View style={styles.bulletList}>
            {bullets.map(copy => (
              <Text key={copy} style={styles.bullet}>
                â€¢ {copy}
              </Text>
            ))}
          </View>
        ) : null}
        {footerNote ? <Text style={styles.footer}>{footerNote}</Text> : null}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 48,
    gap: 16,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: Palette.textPrimary,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: Palette.textMuted,
  },
  bulletList: {
    gap: 8,
  },
  bullet: {
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textMuted,
  },
  footer: {
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textMuted,
    opacity: 0.9,
  },
});
