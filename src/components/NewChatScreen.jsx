import { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { searchMutualProfiles, startDirectConversation } from '../services/chat.js'

function NewChatScreen({ onBack, onStarted }) {
  const [query, setQuery] = useState('')
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [startingId, setStartingId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const normalizedQuery = query.trim()
    if (!normalizedQuery) {
      return () => { cancelled = true }
    }

    const timer = setTimeout(() => {
      searchMutualProfiles(normalizedQuery)
        .then((data) => { if (!cancelled) setProfiles(data) })
        .catch((searchError) => { if (!cancelled) setError(searchError?.message || 'People could not be searched.') })
        .finally(() => { if (!cancelled) setLoading(false) })
    }, 250)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query])

  const startChat = async (profile) => {
    setStartingId(profile.id)
    setError('')
    try {
      const conversationId = await startDirectConversation(profile.id)
      onStarted(conversationId, { otherParticipant: profile, context: null })
    } catch (startError) {
      setError(startError?.message || 'The conversation could not be started.')
    } finally {
      setStartingId(null)
    }
  }

  const updateQuery = (value) => {
    setQuery(value)
    setError('')
    setLoading(Boolean(value.trim()))
    if (!value.trim()) {
      setProfiles([])
    }
  }

  return <View style={styles.container}>
    <View style={styles.header}><Pressable accessibilityLabel="Back to messages" onPress={onBack} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable><Text style={styles.title}>New chat</Text><View style={styles.headerSpacer} /></View>
    <TextInput autoCapitalize="words" autoFocus onChangeText={updateQuery} placeholder="Search mutual follows" placeholderTextColor="#756e7d" style={styles.searchInput} value={query} />
    {loading ? <ActivityIndicator color="#7651e8" style={styles.loader} /> : null}
    {error ? <Text style={styles.error}>{error}</Text> : null}
    {!loading && query.trim() && !profiles.length && !error ? <Text style={styles.empty}>No mutual follows found.</Text> : null}
    <ScrollView contentContainerStyle={styles.results} keyboardShouldPersistTaps="handled">
      {profiles.map((profile) => <Pressable disabled={!!startingId} key={profile.id} onPress={() => startChat(profile)} style={styles.profileRow}><View style={styles.avatar}><Text style={styles.avatarText}>{(profile.full_name || '?').slice(0, 1).toUpperCase()}</Text></View><Text numberOfLines={1} style={styles.profileName}>{profile.full_name || 'FitCheck user'}</Text>{startingId === profile.id ? <ActivityIndicator color="#7651e8" /> : <Text style={styles.chevron}>›</Text>}</Pressable>)}
    </ScrollView>
  </View>
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#fbfafc', flex: 1 }, header: { alignItems: 'center', flexDirection: 'row', paddingHorizontal: 14, paddingVertical: 12 }, backButton: { alignItems: 'center', height: 30, justifyContent: 'center', width: 30 }, backText: { color: '#7651e8', fontSize: 27, lineHeight: 28 }, title: { color: '#19171d', flex: 1, fontSize: 17, fontWeight: '800', textAlign: 'center' }, headerSpacer: { width: 30 }, searchInput: { backgroundColor: '#f2eff6', borderRadius: 12, color: '#19171d', fontSize: 14, margin: 14, marginTop: 4, paddingHorizontal: 13, paddingVertical: 11 }, loader: { marginTop: 12 }, error: { color: '#a54824', fontSize: 12, lineHeight: 18, paddingHorizontal: 14 }, empty: { color: '#756e7d', fontSize: 13, padding: 18, textAlign: 'center' }, results: { paddingHorizontal: 14, paddingBottom: 24 }, profileRow: { alignItems: 'center', backgroundColor: '#fff', borderColor: '#e7e2eb', borderRadius: 13, borderWidth: 1, flexDirection: 'row', gap: 10, marginTop: 10, padding: 11 }, avatar: { alignItems: 'center', backgroundColor: '#ded4fa', borderRadius: 20, height: 40, justifyContent: 'center', width: 40 }, avatarText: { color: '#5d3bbd', fontSize: 16, fontWeight: '800' }, profileName: { color: '#19171d', flex: 1, fontSize: 14, fontWeight: '700' }, chevron: { color: '#7651e8', fontSize: 24 },
})

export default NewChatScreen
