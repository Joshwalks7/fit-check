import { ActivityIndicator, Image, Pressable, Text, TextInput, View } from 'react-native'
import { DEFAULT_FILTERS } from '../../hooks/useCommunityFeed.js'
import { colors, createThemedStyles } from '../../theme/theme.js'

function initials(name = '') {
  return name.split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('')
}

export default function FeedToolbar({ feed, onCreate, onFilter, onOpenProfile }) {
  const filterCount = Object.keys(DEFAULT_FILTERS).filter((key) => feed.filters[key] !== DEFAULT_FILTERS[key]).length
  return (
    <>
      <View style={styles.header}>
        <View><Text style={styles.title}>Community</Text><Text style={styles.subtitle}>Check your fit</Text></View>
        <Pressable accessibilityRole="button" onPress={onCreate} style={styles.createButton}><Text style={styles.createText}>＋ Create post</Text></Pressable>
      </View>
      <View style={styles.searchRow}>
        <TextInput
          autoCapitalize="words"
          onChangeText={feed.setSearchQuery}
          onSubmitEditing={() => feed.searchUsers(feed.searchQuery)}
          placeholder="Search people"
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          style={styles.searchInput}
          value={feed.searchQuery}
        />
        <Pressable accessibilityRole="button" onPress={() => feed.searchUsers(feed.searchQuery)} style={styles.searchButton}><Text style={styles.buttonText}>Search</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={onFilter} style={[styles.searchButton, filterCount > 0 && styles.activeFilter]}><Text style={[styles.buttonText, filterCount > 0 && styles.activeFilterText]}>Filter{filterCount ? ` · ${filterCount}` : ''}</Text></Pressable>
      </View>
      {feed.searching && <ActivityIndicator color={colors.accent} style={styles.loader} />}
      {!!feed.searchError && <Text style={styles.error}>{feed.searchError}</Text>}
      {!feed.searching && feed.searchQuery.trim() && !feed.searchError && !feed.searchResults.length && <Text style={styles.muted}>No people found.</Text>}
      {!!feed.searchResults.length && (
        <View style={styles.results}>
          <Text style={styles.resultsTitle}>People</Text>
          {feed.searchResults.map((result) => (
            <Pressable key={result.id} accessibilityRole="button" onPress={() => onOpenProfile(result)} style={styles.result}>
              {result.avatar_url ? <Image source={{ uri: result.avatar_url }} style={styles.avatar} /> : <View style={styles.avatar}><Text style={styles.avatarText}>{initials(result.full_name)}</Text></View>}
              <Text numberOfLines={1} style={styles.name}>{result.full_name || 'Unnamed user'}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </>
  )
}

const styles = createThemedStyles((c) => ({
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 },
  title: { color: c.text, fontSize: 26, fontWeight: '600', letterSpacing: -0.7 },
  subtitle: { color: c.muted, fontSize: 12, marginTop: 5 },
  createButton: { backgroundColor: c.accent, borderRadius: 11, paddingHorizontal: 11, paddingVertical: 10 },
  createText: { color: c.onAccent, fontSize: 12, fontWeight: '700' },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  searchInput: { backgroundColor: c.surface, borderColor: c.border, borderRadius: 10, borderWidth: 1, color: c.text, flex: 1, fontSize: 14, paddingHorizontal: 11, paddingVertical: 9 },
  searchButton: { backgroundColor: c.accentSoft, borderRadius: 10, justifyContent: 'center', paddingHorizontal: 12 },
  buttonText: { color: c.accent, fontSize: 12, fontWeight: '700' },
  activeFilter: { backgroundColor: c.accent },
  activeFilterText: { color: c.onAccent },
  loader: { marginBottom: 12 },
  error: { color: c.danger, fontSize: 12, marginBottom: 12 },
  muted: { color: c.muted, fontSize: 12, marginBottom: 12 },
  results: { backgroundColor: c.surface, borderColor: c.border, borderRadius: 12, borderWidth: 1, marginBottom: 16, padding: 10 },
  resultsTitle: { color: c.text, fontSize: 13, fontWeight: '700', marginBottom: 8 },
  result: { alignItems: 'center', flexDirection: 'row', paddingVertical: 7 },
  avatar: { alignItems: 'center', backgroundColor: '#f7c2a1', borderRadius: 16, height: 32, justifyContent: 'center', width: 32 },
  avatarText: { color: '#4a2a20', fontSize: 10, fontWeight: '700' },
  name: { color: c.text, flex: 1, fontSize: 13, fontWeight: '600', marginLeft: 9 },
}))
