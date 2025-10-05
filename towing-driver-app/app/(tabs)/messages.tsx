// Driver ↔ dispatch messaging screen (placeholder interactive implementation).
import React, { useMemo, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { JOB_STATUS_BADGES, getStatusLabel } from '@/constants/jobStatus';
import { Palette } from '@/constants/theme';
import { useDriverData } from '@/hooks/use-driver-data';
import type { DriverMessage } from '@/types/api';

interface AttachmentDraft {
  id: string;
  uri: string;
  dataUrl: string;
}

function formatTime(iso: string) {
  try {
    const date = new Date(iso);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

function MessageBubble({ message }: { message: DriverMessage }) {
  const isDriver = message.direction === 'driver';
  return (
    <View style={[styles.messageRow, isDriver ? styles.rowRight : styles.rowLeft]}>
      <View style={[styles.bubble, isDriver ? styles.bubbleDriver : styles.bubbleDispatch]}>
        <Text style={styles.bubbleText}>{message.body}</Text>
        {message.attachments?.map(attachment => (
          <Image key={attachment.id} source={{ uri: attachment.url }} style={styles.attachmentImage} />
        ))}
        <Text style={styles.timestamp}>{formatTime(message.createdAt)}</Text>
      </View>
    </View>
  );
}

export default function MessagesScreen() {
  const { messages, activeJob, sendMessage } = useDriverData();
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [attachments, setAttachments] = useState<AttachmentDraft[]>([]);

  const sortedMessages = useMemo(
    () => [...messages].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [messages],
  );

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'We need access to your camera roll to attach photos.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      base64: true,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset?.uri || !asset.base64) return;
    const mimeType = asset.mimeType ?? 'image/jpeg';
    const dataUrl = `data:${mimeType};base64,${asset.base64}`;
    setAttachments(current => [...current, { id: `${Date.now()}-${Math.random()}`, uri: asset.uri, dataUrl }]);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(current => current.filter(item => item.id !== id));
  };

  const handleSend = async () => {
    if (!draft.trim() && attachments.length === 0) return;
    setSending(true);
    try {
      await sendMessage({
        body: draft.trim(),
        attachments: attachments.map(item => item.dataUrl),
        jobId: activeJob?.id,
      });
      setDraft('');
      setAttachments([]);
    } catch (error: any) {
      Alert.alert('Failed to send message', error.message ?? 'Unknown error');
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient colors={[Palette.night, Palette.slate]} style={styles.flex}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.heading}>Messages</Text>
            <Text style={styles.subheading}>
              Chat directly with dispatch and drop photo evidence straight into the job timeline.
            </Text>
            {activeJob ? (
              <View style={styles.activeJobCard}>
                <View style={[styles.badge, JOB_STATUS_BADGES[activeJob.status]]}>
                  <Text style={styles.badgeText}>{getStatusLabel(activeJob.status)}</Text>
                </View>
                <Text style={styles.activeJobRoute}>{`${activeJob.pickupLocation} â†’ ${activeJob.dropoffLocation}`}</Text>
              </View>
            ) : null}
          </View>

          <FlatList
            data={sortedMessages}
            keyExtractor={item => item.id}
            style={styles.messagesList}
            contentContainerStyle={styles.messagesContent}
            renderItem={({ item }) => <MessageBubble message={item} />}
            ListEmptyComponent={() => (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>No chatter yet</Text>
                <Text style={styles.emptyCopy}>When dispatch pings you, the conversation will land here.</Text>
              </View>
            )}
          />

          {attachments.length ? (
            <View style={styles.attachmentsRow}>
              {attachments.map(item => (
                <TouchableOpacity key={item.id} onPress={() => handleRemoveAttachment(item.id)}>
                  <Image source={{ uri: item.uri }} style={styles.attachmentPreview} />
                </TouchableOpacity>
              ))}
            </View>
          ) : null}

          <View style={styles.composer}>
            <TouchableOpacity onPress={handlePickImage} style={styles.attachButton} activeOpacity={0.8}>
              <Text style={styles.attachButtonText}>ï¼‹</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              placeholder="Send an update to dispatch..."
              placeholderTextColor="rgba(226, 232, 240, 0.5)"
              value={draft}
              onChangeText={setDraft}
              multiline
            />
            <TouchableOpacity
              onPress={handleSend}
              style={[styles.sendButton, (sending || (!draft.trim() && !attachments.length)) && styles.sendButtonDisabled]}
              disabled={sending || (!draft.trim() && !attachments.length)}
            >
              {sending ? <ActivityIndicator color={Palette.slate} /> : <Text style={styles.sendButtonText}>Send</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 20, paddingBottom: 20, gap: 16 },
  header: {
    gap: 8,
    paddingTop: 36,
  },
  heading: {
    color: Palette.textPrimary,
    fontSize: 28,
    fontWeight: '700',
  },
  subheading: { color: Palette.textMuted, fontSize: 14, lineHeight: 20 },
  activeJobCard: {
    marginTop: 4,
    padding: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.border,
    gap: 10,
  },
  activeJobRoute: { color: Palette.textPrimary, fontSize: 14, fontWeight: '600' },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  badgeText: {
    color: Palette.textPrimary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    paddingVertical: 12,
    gap: 12,
  },
  messageRow: {
    flexDirection: 'row',
  },
  rowRight: {
    justifyContent: 'flex-end',
  },
  rowLeft: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    padding: 14,
    borderRadius: 20,
    gap: 8,
  },
  bubbleDriver: {
    backgroundColor: Palette.accent,
    borderTopRightRadius: 6,
  },
  bubbleDispatch: {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderTopLeftRadius: 6,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  bubbleText: {
    color: Palette.textPrimary,
    fontSize: 15,
    lineHeight: 20,
  },
  timestamp: {
    alignSelf: 'flex-end',
    color: 'rgba(255, 255, 255, 0.62)',
    fontSize: 11,
  },
  attachmentImage: {
    width: 160,
    height: 100,
    borderRadius: 12,
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    color: Palette.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  emptyCopy: {
    color: Palette.textMuted,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  attachmentsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  attachmentPreview: {
    width: 60,
    height: 60,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 24,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderWidth: 1,
    borderColor: Palette.border,
  },
  attachButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  attachButtonText: {
    color: Palette.textPrimary,
    fontSize: 20,
    lineHeight: 20,
  },
  input: {
    flex: 1,
    color: Palette.textPrimary,
    maxHeight: 120,
  },
  sendButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: Palette.accent,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: Palette.slate,
    fontWeight: '700',
  },
});
