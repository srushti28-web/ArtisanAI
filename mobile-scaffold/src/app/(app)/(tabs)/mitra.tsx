import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, FlatList, KeyboardAvoidingView, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ChipGroup from '@/features/content/chip-group';
import { LANGUAGES, type Language } from '@/features/content/content-mock';
import { SUGGESTIONS, addMessage, createConversation, getConversations, getReply,
  type Conversation, type Message } from '@/features/mitra/mitra-mock';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

const TEXT = {
  English: { empty: 'Ask MitraAI about your craft business.', input: 'Type a message', send: 'Send',
    typing: 'MitraAI is typing...', error: 'No reply received.', retry: 'Retry',
    newChat: 'New chat', history: 'History', back: '← Back to chat', none: 'No conversations yet.' },
  Hindi: { empty: 'अपने शिल्प व्यवसाय के बारे में MitraAI से पूछें।', input: 'संदेश लिखें', send: 'भेजें',
    typing: 'MitraAI लिख रहा है...', error: 'जवाब नहीं मिला।', retry: 'फिर कोशिश करें',
    newChat: 'नई चैट', history: 'इतिहास', back: '← चैट पर लौटें', none: 'अभी कोई बातचीत नहीं।' },
};

export default function MitraScreen() {
  const [chat, setChat] = useState<Conversation>(createConversation);
  const [language, setLanguage] = useState<Language>('English');
  const [draft, setDraft] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const { top } = useSafeAreaInsets();
  const list = useRef<FlatList<Message>>(null);
  const text = TEXT[language];
  const last = chat.messages.at(-1);
  // An unanswered user message with nothing pending means the reply failed.
  const failed = last?.role === 'user' && busyId !== chat.id;

  useFocusEffect(useCallback(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!showHistory) return false;
      setShowHistory(false);
      return true;
    });
    return () => subscription.remove();
  }, [showHistory]));

  async function request(target: Conversation, message: Message) {
    setBusyId(target.id);
    try {
      const updated = addMessage(target, 'ai', await getReply(message, language));
      // The user may have switched chats while waiting.
      setChat((current) => (current.id === updated.id ? updated : current));
    } catch {
      // The error row is derived from the unanswered message.
    } finally {
      setBusyId(null);
    }
  }

  function send(value: string) {
    const trimmed = value.trim();
    if (!trimmed || busyId) return;
    const updated = addMessage(chat, 'user', trimmed);
    setChat(updated);
    setDraft('');
    request(updated, updated.messages[updated.messages.length - 1]);
  }

  const link = (label: string, onPress: () => void) => (
    <Pressable onPress={onPress} hitSlop={12}>
      <Text style={styles.link} numberOfLines={1}>{label}</Text>
    </Pressable>
  );

  if (showHistory) {
    const saved = getConversations();
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.page}>
        {link(text.back, () => setShowHistory(false))}
        <Text style={typography.title}>{text.history}</Text>
        {saved.length === 0 && <Text style={typography.body}>{text.none}</Text>}
        {saved.map((item) => (
          <Pressable key={item.id} style={styles.card}
            onPress={() => { setChat(item); setShowHistory(false); }}>
            <Text style={typography.heading} numberOfLines={1}>{item.messages[0]?.text}</Text>
            <Text style={typography.body}>{new Date(item.updatedAt).toLocaleString()}</Text>
          </Pressable>
        ))}
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding" keyboardVerticalOffset={top}>
      <View style={styles.header}>
        <View style={styles.row}>
          <Text style={typography.title} numberOfLines={1}>MitraAI</Text>
          {link(text.newChat, () => { setChat(createConversation()); setDraft(''); })}
          {link(text.history, () => setShowHistory(true))}
        </View>
        <ChipGroup label="Language / भाषा" options={LANGUAGES} value={language} onChange={setLanguage} />
      </View>

      <FlatList
        ref={list}
        data={chat.messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messages}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => list.current?.scrollToEnd()}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={typography.body}>{text.empty}</Text>
            {SUGGESTIONS[language].map((question) => (
              <Pressable key={question} style={styles.card} onPress={() => send(question)}>
                <Text style={styles.link}>{question}</Text>
              </Pressable>
            ))}
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === 'user' ? styles.user : styles.ai]}>
            <Text style={[styles.message, item.role === 'user' && styles.userText]} selectable>
              {item.text}
            </Text>
          </View>
        )}
        ListFooterComponent={
          busyId === chat.id ? (
            <View style={styles.status}>
              <ActivityIndicator color={colors.primary} />
              <Text style={typography.body}>{text.typing}</Text>
            </View>
          ) : failed ? (
            <View style={styles.status}>
              <Text style={styles.error}>{text.error}</Text>
              {link(text.retry, () => { if (!busyId && last) request(chat, last); })}
            </View>
          ) : undefined
        }
      />

      <View style={styles.composer}>
        <TextInput style={styles.input} value={draft} onChangeText={setDraft} multiline maxLength={500}
          placeholder={text.input} placeholderTextColor={colors.muted} accessibilityLabel={text.input} />
        <Pressable style={[styles.send, (!draft.trim() || !!busyId) && styles.disabled]}
          disabled={!draft.trim() || !!busyId} onPress={() => send(draft)}>
          <Text style={styles.sendText}>{text.send}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  page: { padding: spacing.lg, paddingTop: spacing.md, gap: spacing.md },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' },
  link: { ...typography.heading, color: colors.primary },
  card: { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md },
  messages: { padding: spacing.lg, gap: spacing.sm },
  empty: { gap: spacing.md },
  bubble: { maxWidth: '82%', padding: spacing.md, borderRadius: radii.lg },
  user: { alignSelf: 'flex-end', backgroundColor: colors.primary },
  ai: { alignSelf: 'flex-start', backgroundColor: colors.surface },
  message: { ...typography.body, color: colors.text },
  userText: { color: colors.onPrimary },
  status: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm },
  error: { ...typography.body, color: colors.danger },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, padding: spacing.md },
  input: { flex: 1, maxHeight: 110, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radii.md, padding: spacing.md, color: colors.text },
  send: { backgroundColor: colors.primary, borderRadius: radii.md, padding: spacing.md },
  sendText: { ...typography.heading, color: colors.onPrimary },
  disabled: { opacity: 0.5 },
});
