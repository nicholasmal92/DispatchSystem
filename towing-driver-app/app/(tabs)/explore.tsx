// eslint-disable-next-line import/no-unresolved
import { LinearGradient } from "expo-linear-gradient";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { Palette } from "@/constants/theme";

export default function ExploreScreen() {
  return (
    <LinearGradient colors={[Palette.night, Palette.slate]} style={styles.gradient}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>Dispatcher sync checklist</Text>
        <Text style={styles.copy}>
          This mobile console mirrors the dispatcher dashboard. Use it to confirm job details, start navigation, and keep
          dispatch informed while you are on the road.
        </Text>
        <View style={styles.card}>
          <Text style={styles.cardHeading}>1. Connect to the API</Text>
          <Text style={styles.cardCopy}>
            Run the local API server from the web workspace (npm run dev inside server/) or update app.json then
            extra.apiUrl to point at your staging endpoint.
          </Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardHeading}>2. Sign in on the web</Text>
          <Text style={styles.cardCopy}>
            Use the dispatcher credentials on the web console to assign jobs. They appear here automatically after a
            refresh.
          </Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardHeading}>3. Test job lifecycle</Text>
          <Text style={styles.cardCopy}>
            Update status from the web dashboard or extend this app to trigger status changes via the new API endpoints.
          </Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 24,
    paddingVertical: 48,
    gap: 20,
  },
  heading: {
    color: Palette.textPrimary,
    fontSize: 22,
    fontWeight: "700",
  },
  copy: {
    color: Palette.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  card: {
    backgroundColor: Palette.panel,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 20,
    gap: 10,
  },
  cardHeading: {
    color: Palette.textPrimary,
    fontWeight: "600",
    fontSize: 16,
  },
  cardCopy: {
    color: Palette.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
});

