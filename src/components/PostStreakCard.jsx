import { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import { fetchPostsByUser } from '../services/posts.js'
import { colors, createThemedStyles } from '../theme/theme.js'

function dayKey(date) {
  return new Date(date).toDateString()
}

function daysAgo(count) {
  const date = new Date()
  date.setDate(date.getDate() - count)
  return date
}

function getStreak(posts) {
  const postedDays = new Set(posts.map((post) => dayKey(post.created_at)))
  const postedToday = postedDays.has(dayKey(new Date()))

  let offset = postedToday ? 0 : 1
  let streak = 0
  while (postedDays.has(dayKey(daysAgo(offset)))) {
    streak += 1
    offset += 1
  }

  return { streak, postedToday }
}

function streakMessage({ streak, postedToday }) {
  if (postedToday) return 'Posted today ✓'
  if (streak > 0) return 'Post today to keep it'
  return 'Post to start one'
}

function PostStreakCard({ userId, compact = false }) {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    fetchPostsByUser(userId)
      .then((posts) => {
        if (!cancelled) setStats(getStreak(posts))
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })

    return () => { cancelled = true }
  }, [userId])

  return (
    <View style={[styles.card, compact && styles.compactCard]}>
      <Text style={[styles.label, compact && styles.compactLabel]}>Post streak</Text>
      {error ? (
        <Text style={styles.message}>Couldn’t load</Text>
      ) : !stats ? (
        <ActivityIndicator color={colors.accent} style={styles.loader} />
      ) : (
        <>
          <View style={[styles.row, compact && styles.compactRow]}>
            <Text style={[styles.count, compact && styles.compactCount, stats.streak === 0 && styles.flameOut]}>🔥</Text>
            <Text style={[styles.count, compact && styles.compactCount]}>{stats.streak} {stats.streak === 1 ? 'day' : 'days'}</Text>
          </View>
          <Text style={[styles.message, compact && styles.compactMessage]}>{streakMessage(stats)}</Text>
        </>
      )}
    </View>
  )
}

const styles = createThemedStyles((c) => ({
  card: { backgroundColor: c.surface, borderColor: c.border, borderRadius: 16, borderWidth: 1, padding: 14, width: '45%' },
  compactCard: { flex: 1, width: undefined },
  label: { color: c.accent, fontSize: 12, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase' },
  compactLabel: { fontSize: 10 },
  loader: { marginVertical: 12 },
  row: { alignItems: 'center', flexDirection: 'row', gap: 6, marginTop: 8 },
  compactRow: { marginTop: 4 },
  count: { color: c.text, fontSize: 22, fontWeight: '700' },
  compactCount: { fontSize: 18 },
  flameOut: { opacity: 0.3 },
  message: { color: c.muted, fontSize: 12, marginTop: 2 },
  compactMessage: { fontSize: 10 },
}))

export default PostStreakCard
