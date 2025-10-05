import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useDriverAuth } from '@/context/DriverAuthContext';
import { Palette } from '@/constants/theme';

export default function LoginScreen() {
  const { requestCode, verifyCode, requesting, verifying, error, session } = useDriverAuth();
  const [phone, setPhone] = useState('+61 ');
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [info, setInfo] = useState<string | null>(null);

  const handleRequest = async () => {
    setInfo(null);
    if (!phone.trim()) return;
    const ok = await requestCode(phone.trim());
    if (ok) {
      setCodeSent(true);
      setInfo('Code sent. Check console (dev) or SMS (future).');
    }
  };

  const handleVerify = async () => {
    setInfo(null);
    if (!code.trim()) return;
    const ok = await verifyCode(phone.trim(), code.trim());
    if (!ok) return;
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.panel}>
        <Text style={styles.title}>Driver Login</Text>
        {!codeSent && !session && (
          <>
            <Text style={styles.label}>Mobile number</Text>
            <TextInput
              style={styles.input}
              keyboardType="phone-pad"
              value={phone}
              placeholder="+61 400 000 000"
              onChangeText={setPhone}
              placeholderTextColor={Palette.textMuted}
            />
            <TouchableOpacity
              style={[styles.button, (!phone || requesting) && styles.buttonDisabled]}
              disabled={!phone || requesting}
              onPress={handleRequest}
              activeOpacity={0.85}
            >
              {requesting ? <ActivityIndicator color={Palette.slate} /> : <Text style={styles.buttonText}>Send code</Text>}
            </TouchableOpacity>
          </>
        )}
        {codeSent && !session && (
          <>
            <Text style={styles.label}>Enter code</Text>
            <TextInput
              style={styles.input}
              keyboardType="number-pad"
              value={code}
              onChangeText={setCode}
              placeholder="6-digit code"
              placeholderTextColor={Palette.textMuted}
              maxLength={6}
            />
            <TouchableOpacity
              style={[styles.button, (code.length !== 6 || verifying) && styles.buttonDisabled]}
              disabled={code.length !== 6 || verifying}
              onPress={handleVerify}
              activeOpacity={0.85}
            >
              {verifying ? <ActivityIndicator color={Palette.slate} /> : <Text style={styles.buttonText}>Verify</Text>}
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.linkButton]}
              onPress={() => { setCodeSent(false); setCode(''); }}
            >
              <Text style={styles.linkText}>Change number</Text>
            </TouchableOpacity>
          </>
        )}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {info ? <Text style={styles.info}>{info}</Text> : null}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.night, alignItems: 'center', justifyContent: 'center', padding: 24 },
  panel: { width: '100%', maxWidth: 420, backgroundColor: Palette.panel, padding: 28, borderRadius: 28, borderWidth: 1, borderColor: Palette.border, gap: 16 },
  title: { color: Palette.textPrimary, fontSize: 24, fontWeight: '700', textAlign: 'center', marginBottom: 4 },
  label: { color: Palette.textMuted, fontSize: 14, fontWeight: '600' },
  input: { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: Palette.border, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, color: Palette.textPrimary, fontSize: 16 },
  button: { backgroundColor: Palette.accent, paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: Palette.slate, fontWeight: '700', fontSize: 16 },
  linkButton: { alignItems: 'center' },
  linkText: { color: Palette.accentStrong, fontSize: 14, fontWeight: '600' },
  error: { backgroundColor: 'rgba(248, 113, 113, 0.18)', borderColor: 'rgba(248, 113, 113, 0.4)', borderWidth: 1, padding: 12, borderRadius: 12, color: '#fecaca', fontSize: 13 },
  info: { backgroundColor: 'rgba(56, 189, 248, 0.15)', borderColor: 'rgba(56, 189, 248, 0.35)', borderWidth: 1, padding: 12, borderRadius: 12, color: '#bae6fd', fontSize: 13 },
});
