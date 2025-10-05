import React, { useEffect, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Palette } from '@/constants/theme';
import { useDriverData } from '@/hooks/use-driver-data';
import type { JobRecord } from '@/types/api';

interface FormState {
  pickupLocation: string;
  dropoffLocation: string;
  customerName: string;
  contactPhone: string;
  vehicleRegistration: string;
  vehicleMake: string;
  vehicleModel: string;
  notes: string;
  truckId: string;
}

const INITIAL_FORM: FormState = {
  pickupLocation: '',
  dropoffLocation: '',
  customerName: '',
  contactPhone: '',
  vehicleRegistration: '',
  vehicleMake: '',
  vehicleModel: '',
  notes: '',
  truckId: '',
};

export default function CreateJobScreen() {
  const { createJob, refresh, trucks } = useDriverData();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [lastCreated, setLastCreated] = useState<JobRecord | null>(null);

  useEffect(() => {
    if (!form.truckId && trucks.length) {
      setForm(current => ({ ...current, truckId: trucks[0].id }));
    }
  }, [form.truckId, trucks]);

  const updateField = (key: keyof FormState, value: string) => {
    setForm(current => ({ ...current, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!form.pickupLocation.trim() || !form.dropoffLocation.trim()) {
      Alert.alert('Missing details', 'Pickup and drop-off locations are required.');
      return;
    }
    setSubmitting(true);
    try {
      const job = await createJob({
        pickupLocation: form.pickupLocation.trim(),
        dropoffLocation: form.dropoffLocation.trim(),
        customerName: form.customerName.trim() || undefined,
        contactPhone: form.contactPhone.trim() || undefined,
        vehicleRegistration: form.vehicleRegistration.trim() || undefined,
        vehicleMake: form.vehicleMake.trim() || undefined,
        vehicleModel: form.vehicleModel.trim() || undefined,
        notes: form.notes.trim() || undefined,
        truckId: form.truckId || undefined,
      });
      setLastCreated(job);
      setForm(state => ({ ...INITIAL_FORM, truckId: state.truckId }));
      await refresh();
      Alert.alert('Job queued', 'Dispatch has the new callout. You can see it in the jobs tab.');
    } catch (error: any) {
      Alert.alert('Failed to create job', error.message ?? 'Unknown error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient colors={[Palette.night, Palette.slate]} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>Create ad-hoc job</Text>
          <Text style={styles.copy}>
            Perfect for afterhours callouts when dispatch is offline. Capture the essentials, attach a truck, and we will
            sync it straight to the queue.
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Locations</Text>
            <Input
              label="Pickup location"
              value={form.pickupLocation}
              onChangeText={value => updateField('pickupLocation', value)}
              placeholder="e.g. 612 High St, Kew"
              autoCapitalize="words"
            />
            <Input
              label="Drop-off location"
              value={form.dropoffLocation}
              onChangeText={value => updateField('dropoffLocation', value)}
              placeholder="e.g. Box Hill Workshop"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Customer details</Text>
            <Input
              label="Customer name"
              value={form.customerName}
              onChangeText={value => updateField('customerName', value)}
              placeholder="Optional"
              autoCapitalize="words"
            />
            <Input
              label="Contact phone"
              value={form.contactPhone}
              onChangeText={value => updateField('contactPhone', value)}
              placeholder="Optional"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Vehicle information</Text>
            <Input
              label="Registration"
              value={form.vehicleRegistration}
              onChangeText={value => updateField('vehicleRegistration', value)}
              placeholder="e.g. VIC-123"
              autoCapitalize="characters"
            />
            <View style={styles.inlineGroup}>
              <Input
                label="Make"
                value={form.vehicleMake}
                onChangeText={value => updateField('vehicleMake', value)}
                placeholder="e.g. Toyota"
                autoCapitalize="words"
              />
              <Input
                label="Model"
                value={form.vehicleModel}
                onChangeText={value => updateField('vehicleModel', value)}
                placeholder="e.g. Hilux"
                autoCapitalize="words"
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Assign truck</Text>
            <View style={styles.truckList}>
              {trucks.map(truck => {
                const selected = form.truckId === truck.id;
                return (
                  <TouchableOpacity
                    key={truck.id}
                    onPress={() => updateField('truckId', truck.id)}
                    style={[styles.truckOption, selected && styles.truckOptionSelected]}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.truckCallsign}>{truck.callsign}</Text>
                    <Text style={styles.truckMeta}>{`${truck.type.toUpperCase()} • ${truck.status}`}</Text>
                  </TouchableOpacity>
                );
              })}
              {!trucks.length ? (
                <Text style={styles.truckEmpty}>No fleet data loaded yet. Connect to the API first.</Text>
              ) : null}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Input
              label="Special instructions"
              value={form.notes}
              onChangeText={value => updateField('notes', value)}
              placeholder="Optional"
              multiline
            />
          </View>

          <TouchableOpacity
            onPress={handleSubmit}
            style={[styles.submitButton, submitting && styles.submitDisabled]}
            activeOpacity={0.85}
            disabled={submitting}
          >
            <Text style={styles.submitLabel}>{submitting ? 'Submitting...' : 'Create job'}</Text>
          </TouchableOpacity>

          {lastCreated ? (
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Last created</Text>
              <Text style={styles.summaryText}>{`${lastCreated.pickupLocation} → ${lastCreated.dropoffLocation}`}</Text>
              <Text style={styles.summaryMeta}>{`Job id ${lastCreated.id}`}</Text>
            </View>
          ) : null}
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

interface InputProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  multiline?: boolean;
}

function Input({ label, value, onChangeText, placeholder, keyboardType = 'default', autoCapitalize = 'sentences', multiline }: InputProps) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="rgba(226, 232, 240, 0.4)"
        style={[styles.input, multiline && styles.inputMultiline]}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        multiline={multiline}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 40,
    gap: 28,
  },
  heading: {
    color: Palette.textPrimary,
    fontSize: 28,
    fontWeight: '700',
  },
  copy: {
    color: Palette.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  section: {
    gap: 16,
  },
  sectionTitle: {
    color: Palette.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    color: Palette.textMuted,
    fontSize: 13,
  },
  input: {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: Palette.textPrimary,
    fontSize: 15,
  },
  inputMultiline: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  inlineGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  truckList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  truckOption: {
    minWidth: 140,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 14,
    gap: 4,
  },
  truckOptionSelected: {
    borderColor: Palette.accent,
    shadowColor: Palette.accent,
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  truckCallsign: {
    color: Palette.textPrimary,
    fontWeight: '600',
  },
  truckMeta: {
    color: Palette.textMuted,
    fontSize: 12,
  },
  truckEmpty: {
    color: Palette.textMuted,
    fontSize: 13,
  },
  submitButton: {
    backgroundColor: Palette.accent,
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitDisabled: {
    opacity: 0.6,
  },
  submitLabel: {
    color: Palette.slate,
    fontWeight: '700',
    fontSize: 16,
  },
  summaryCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 18,
    gap: 6,
  },
  summaryTitle: {
    color: Palette.textMuted,
    textTransform: 'uppercase',
    fontSize: 12,
    letterSpacing: 1,
  },
  summaryText: {
    color: Palette.textPrimary,
    fontWeight: '600',
  },
  summaryMeta: {
    color: Palette.textMuted,
    fontSize: 12,
  },
});
