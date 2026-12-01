import { supabase } from '../lib/supabase.js'
import { getCurrentUser } from './follows.js'

const TABLE = 'post_likes'

export async function fetchLikes(postIds) {
  if (!postIds.length) return { counts: {}, likedByMe: new Set() }
  const user = await getCurrentUser()

  const { data, error } = await supabase
    .from(TABLE)
    .select('post_id, user_id')
    .in('post_id', postIds)
  if (error) throw error

  const counts = {}
  const likedByMe = new Set()
  data.forEach((row) => {
    counts[row.post_id] = (counts[row.post_id] || 0) + 1
    if (row.user_id === user.id) likedByMe.add(row.post_id)
  })
  return { counts, likedByMe }
}

export async function likePost(postId) {
  const user = await getCurrentUser()
  const { error } = await supabase.from(TABLE).insert({ post_id: postId, user_id: user.id })
  if (error && error.code !== '23505') throw error
}

export async function unlikePost(postId) {
  const user = await getCurrentUser()
  const { error } = await supabase
    .from(TABLE)
    .delete()
    .eq('post_id', postId)
    .eq('user_id', user.id)
  if (error) throw error
}
