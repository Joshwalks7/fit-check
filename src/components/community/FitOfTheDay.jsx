import { Ionicons } from '@expo/vector-icons'
import { Image, Pressable, Text, View } from 'react-native'
import { colors, createThemedStyles } from '../../theme/theme.js'

export default function FitOfTheDay({ post, onOpenProfile }) {
  return <View style={styles.card}>
    <View style={styles.labelRow}>
      <Ionicons color={colors.accent} name="trophy" size={14} />
      <Text style={styles.label}>Fit of the day</Text>
    </View>
    {post ? (
      <View style={styles.content}>
        {post.image_url ? <Image source={{ uri: post.image_url }} style={styles.image} resizeMode="cover" /> : <View style={styles.image} />}
        <View style={styles.info}>
          <Text numberOfLines={2} style={styles.title}>{post.title}</Text>
          <Pressable accessibilityRole="button" disabled={!post.user_id} onPress={() => onOpenProfile({ id: post.user_id, full_name: post.author_name, avatar_url: post.avatar_url })}>
            <Text numberOfLines={1} style={styles.author}>by {post.author_name}</Text>
          </Pressable>
          <View style={styles.likes}>
            <Ionicons color="#e0457b" name="heart" size={14} />
            <Text style={styles.likeText}>{post.like_count} {post.like_count === 1 ? 'like' : 'likes'}</Text>
          </View>
        </View>
      </View>
    ) : (
      <Text style={styles.empty}>No liked fits yet today. Like a post from today to crown the fit of the day.</Text>
    )}
  </View>
}

const styles = createThemedStyles((c) => ({
  card: { backgroundColor: c.surface, borderColor: c.border, borderRadius: 16, borderWidth: 1, marginBottom: 16, padding: 14 },
  labelRow: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  label: { color: c.accent, fontSize: 12, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase' },
  content: { flexDirection: 'row', gap: 12, marginTop: 12 },
  image: { backgroundColor: c.surfaceAlt, borderColor: c.border, borderRadius: 12, borderWidth: 1, height: 90, width: 90 },
  info: { flex: 1, justifyContent: 'center' },
  title: { color: c.text, fontSize: 16, fontWeight: '600' },
  author: { color: c.accent, fontSize: 12, fontWeight: '600', marginTop: 4 },
  likes: { alignItems: 'center', flexDirection: 'row', gap: 4, marginTop: 8 },
  likeText: { color: c.text, fontSize: 12, fontWeight: '700' },
  empty: { color: c.muted, fontSize: 13, lineHeight: 18, marginTop: 8 },
}))
