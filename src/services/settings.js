import { supabase } from '../lib/supabase.js'
import { ACCENT_COLORS, DEFAULT_ACCENT } from '../theme/theme.js'
import { getCurrentUser } from './follows.js'

const SETTINGS_COLUMNS = 'posts_followers_only, theme, accent_color'

export async function getAccountSettings() {
  const user = await getCurrentUser()
  const { data, error } = await supabase
    .from('profiles')
    .select(SETTINGS_COLUMNS)
    .eq('id', user.id)
    .maybeSingle()

  if (error) throw error
  return {
    postsFollowersOnly: Boolean(data?.posts_followers_only),
    theme: data?.theme === 'dark' ? 'dark' : 'light',
    accentColor: ACCENT_COLORS.includes(data?.accent_color) ? data.accent_color : DEFAULT_ACCENT,
  }
}

export async function updateAccountSettings({ postsFollowersOnly, theme, accentColor }) {
  const user = await getCurrentUser()
  const changes = {}
  if (postsFollowersOnly !== undefined) changes.posts_followers_only = postsFollowersOnly
  if (theme !== undefined) changes.theme = theme
  if (accentColor !== undefined) changes.accent_color = accentColor

  const { data, error } = await supabase
    .from('profiles')
    .update(changes)
    .eq('id', user.id)
    .select('id')

  if (error) throw error
  if (!data?.length) throw new Error('Settings were not saved. Your profile could not be found.')
}

export async function getPostsFollowersOnly(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('posts_followers_only')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  return Boolean(data?.posts_followers_only)
}

export function hasPasswordLogin(user) {
  return Boolean(user?.identities?.some((identity) => identity.provider === 'email'))
}

export async function changePassword({ currentPassword, newPassword }) {
  const user = await getCurrentUser()

  if (hasPasswordLogin(user)) {
    if (!currentPassword) throw new Error('Enter your current password.')
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    })
    if (verifyError) throw new Error('Your current password is incorrect.')
  }

  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) throw error
}
