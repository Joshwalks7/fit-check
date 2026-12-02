import { useEffect, useState } from 'react'
import { ActivityIndicator, Modal, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native'
import { changePassword, getAccountSettings, hasPasswordLogin, updateAccountSettings } from '../services/settings.js'
import { Ionicons } from '@expo/vector-icons'
import { colors, createThemedStyles, getAccentOptions, useTheme } from '../theme/theme.js'

const MIN_PASSWORD_LENGTH = 6

function SettingsModal({ onClose, user }) {
  const { mode, setMode, accent, setAccent } = useTheme()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [postsFollowersOnly, setPostsFollowersOnly] = useState(false)
  const [savingPrivacy, setSavingPrivacy] = useState(false)
  const [savingTheme, setSavingTheme] = useState(false)
  const [savingAccent, setSavingAccent] = useState(false)
  const [settingsError, setSettingsError] = useState(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordError, setPasswordError] = useState(null)
  const [passwordSuccess, setPasswordSuccess] = useState(null)
  const [passwordFormOpen, setPasswordFormOpen] = useState(false)

  const needsCurrentPassword = hasPasswordLogin(user)

  const fetchSettings = () => getAccountSettings()
    .then((settings) => {
      setPostsFollowersOnly(settings.postsFollowersOnly)
      setLoadError(null)
    })
    .catch((error) => setLoadError(error.message))
    .finally(() => setLoading(false))

  const retryLoad = () => {
    setLoading(true)
    fetchSettings()
  }

  // The parent mounts this modal only while it is open, so state starts fresh each time.
  useEffect(() => {
    fetchSettings()
  }, [])

  const togglePrivacy = async (value) => {
    setPostsFollowersOnly(value)
    setSavingPrivacy(true)
    setSettingsError(null)
    try {
      await updateAccountSettings({ postsFollowersOnly: value })
    } catch (error) {
      setPostsFollowersOnly(!value)
      setSettingsError(`Could not update privacy: ${error.message}`)
    } finally {
      setSavingPrivacy(false)
    }
  }

  const chooseAccent = async (next) => {
    if (next === accent) return
    const previous = accent
    setAccent(next)
    setSavingAccent(true)
    setSettingsError(null)
    try {
      await updateAccountSettings({ accentColor: next })
    } catch (error) {
      setAccent(previous)
      setSettingsError(`Could not save color: ${error.message}`)
    } finally {
      setSavingAccent(false)
    }
  }

  const toggleTheme = async (value) => {
    const previous = mode
    const next = value ? 'dark' : 'light'
    setMode(next)
    setSavingTheme(true)
    setSettingsError(null)
    try {
      await updateAccountSettings({ theme: next })
    } catch (error) {
      setMode(previous)
      setSettingsError(`Could not save theme: ${error.message}`)
    } finally {
      setSavingTheme(false)
    }
  }

  const openPasswordForm = () => {
    setPasswordSuccess(null)
    setPasswordError(null)
    setPasswordFormOpen(true)
  }

  const cancelPasswordForm = () => {
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setPasswordError(null)
    setPasswordFormOpen(false)
  }

  const submitPassword = async () => {
    setPasswordError(null)
    setPasswordSuccess(null)
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.')
      return
    }
    if (needsCurrentPassword && newPassword === currentPassword) {
      setPasswordError('New password must be different from your current password.')
      return
    }

    setPasswordSaving(true)
    try {
      await changePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordFormOpen(false)
      setPasswordSuccess('Password updated.')
    } catch (error) {
      setPasswordError(error.message)
    } finally {
      setPasswordSaving(false)
    }
  }

  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Settings</Text>
            <Pressable accessibilityLabel="Close settings" accessibilityRole="button" onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>×</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {loading ? (
              <ActivityIndicator color={colors.accent} style={styles.loader} />
            ) : loadError ? (
              <View style={styles.card}>
                <Text style={styles.error}>Could not load settings: {loadError}</Text>
                <Pressable accessibilityRole="button" onPress={retryLoad} style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>Try again</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <Text style={styles.sectionTitle}>Privacy</Text>
                <View style={styles.card}>
                  <View style={styles.row}>
                    <View style={styles.rowText}>
                      <Text style={styles.rowLabel}>Only followers can view my posts</Text>
                      <Text style={styles.rowHint}>People who don't follow you won't see your posts in the feed or on your profile.</Text>
                    </View>
                    <Switch
                      accessibilityLabel="Only followers can view my posts"
                      disabled={savingPrivacy}
                      onValueChange={togglePrivacy}
                      thumbColor={colors.surface}
                      trackColor={{ false: colors.border, true: colors.accent }}
                      value={postsFollowersOnly}
                    />
                  </View>
                </View>

                <Text style={styles.sectionTitle}>Appearance</Text>
                <View style={styles.card}>
                  <View style={styles.row}>
                    <View style={styles.rowText}>
                      <Text style={styles.rowLabel}>Dark theme</Text>
                      <Text style={styles.rowHint}>Use a dark color scheme across the app.</Text>
                    </View>
                    <Switch
                      accessibilityLabel="Dark theme"
                      disabled={savingTheme}
                      onValueChange={toggleTheme}
                      thumbColor={colors.surface}
                      trackColor={{ false: colors.border, true: colors.accent }}
                      value={mode === 'dark'}
                    />
                  </View>
                  <View style={styles.divider} />
                  <View>
                    <Text style={styles.rowLabel}>Theme color</Text>
                    <Text style={styles.rowHint}>Used for buttons, highlights and icons.</Text>
                    <View accessibilityRole="radiogroup" style={styles.swatchRow}>
                      {getAccentOptions(mode).map((option) => {
                        const selected = option.key === accent
                        return (
                          <Pressable
                            accessibilityLabel={`${option.label} theme color`}
                            accessibilityRole="radio"
                            accessibilityState={{ checked: selected, disabled: savingAccent }}
                            disabled={savingAccent}
                            key={option.key}
                            onPress={() => chooseAccent(option.key)}
                            style={styles.swatchOption}
                          >
                            <View style={[styles.swatchRing, selected && { borderColor: option.swatch }]}>
                              <View style={[styles.swatch, { backgroundColor: option.swatch }]}>
                                {selected && <Ionicons color={colors.onAccent} name="checkmark" size={18} />}
                              </View>
                            </View>
                            <Text style={[styles.swatchLabel, selected && styles.swatchLabelSelected]}>{option.label}</Text>
                          </Pressable>
                        )
                      })}
                    </View>
                  </View>
                </View>
                {!!settingsError && <Text style={styles.error}>{settingsError}</Text>}
              </>
            )}

            <Text style={styles.sectionTitle}>Security</Text>
            <View style={styles.card}>
              {passwordFormOpen ? (
                <>
                  <Text style={styles.rowLabel}>Change password</Text>
                  {!needsCurrentPassword && (
                    <Text style={styles.rowHint}>You signed in with Google. Setting a password lets you also sign in with your email.</Text>
                  )}
                  {needsCurrentPassword && (
                    <TextInput
                      autoCapitalize="none"
                      autoComplete="current-password"
                      editable={!passwordSaving}
                      onChangeText={setCurrentPassword}
                      placeholder="Current password"
                      placeholderTextColor={colors.muted}
                      secureTextEntry
                      style={styles.input}
                      value={currentPassword}
                    />
                  )}
                  <TextInput
                    autoCapitalize="none"
                    autoComplete="new-password"
                    editable={!passwordSaving}
                    onChangeText={setNewPassword}
                    placeholder="New password"
                    placeholderTextColor={colors.muted}
                    secureTextEntry
                    style={styles.input}
                    value={newPassword}
                  />
                  <TextInput
                    autoCapitalize="none"
                    autoComplete="new-password"
                    editable={!passwordSaving}
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm new password"
                    placeholderTextColor={colors.muted}
                    secureTextEntry
                    style={styles.input}
                    value={confirmPassword}
                  />
                  {!!passwordError && <Text style={styles.error}>{passwordError}</Text>}
                  <Pressable
                    accessibilityRole="button"
                    disabled={passwordSaving || !newPassword || !confirmPassword || (needsCurrentPassword && !currentPassword)}
                    onPress={submitPassword}
                    style={[styles.primaryButton, (passwordSaving || !newPassword || !confirmPassword || (needsCurrentPassword && !currentPassword)) && styles.disabled]}
                  >
                    {passwordSaving ? (
                      <ActivityIndicator color={colors.onAccent} size="small" />
                    ) : (
                      <Text style={styles.primaryButtonText}>Update password</Text>
                    )}
                  </Pressable>
                  <Pressable accessibilityRole="button" disabled={passwordSaving} onPress={cancelPasswordForm} style={styles.cancelButton}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <Pressable accessibilityRole="button" onPress={openPasswordForm} style={styles.linkRow}>
                    <Text style={styles.rowLabel}>Change password</Text>
                    <Text style={styles.chevron}>›</Text>
                  </Pressable>
                  {!!passwordSuccess && <Text style={styles.success}>{passwordSuccess}</Text>}
                </>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}

const styles = createThemedStyles((c) => ({
  backdrop: { backgroundColor: c.overlay, flex: 1, justifyContent: 'flex-end' },
  sheet: { backgroundColor: c.background, borderTopLeftRadius: 22, borderTopRightRadius: 22, maxHeight: '92%', overflow: 'hidden' },
  header: { alignItems: 'center', borderBottomColor: c.border, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 14 },
  title: { color: c.text, fontSize: 18, fontWeight: '700' },
  closeButton: { padding: 4 },
  closeText: { color: c.muted, fontSize: 28, lineHeight: 28 },
  content: { padding: 18, paddingBottom: 36 },
  loader: { marginVertical: 20 },
  sectionTitle: { color: c.muted, fontSize: 12, fontWeight: '700', letterSpacing: 0.4, marginBottom: 8, marginTop: 14, textTransform: 'uppercase' },
  card: { backgroundColor: c.surface, borderColor: c.border, borderRadius: 14, borderWidth: 1, gap: 10, padding: 14 },
  row: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  rowText: { flex: 1 },
  rowLabel: { color: c.text, fontSize: 14, fontWeight: '600' },
  rowHint: { color: c.muted, fontSize: 12, lineHeight: 17, marginTop: 3 },
  input: { backgroundColor: c.surfaceAlt, borderColor: c.border, borderRadius: 10, borderWidth: 1, color: c.text, fontSize: 14, paddingHorizontal: 12, paddingVertical: 11 },
  primaryButton: { alignItems: 'center', backgroundColor: c.accent, borderRadius: 11, justifyContent: 'center', minHeight: 44, paddingVertical: 12 },
  primaryButtonText: { color: c.onAccent, fontSize: 14, fontWeight: '700' },
  secondaryButton: { alignSelf: 'flex-start', backgroundColor: c.accentSoft, borderRadius: 9, paddingHorizontal: 12, paddingVertical: 8 },
  secondaryButtonText: { color: c.accent, fontSize: 12, fontWeight: '700' },
  cancelButton: { alignItems: 'center', paddingVertical: 6 },
  cancelButtonText: { color: c.muted, fontSize: 13, fontWeight: '700' },
  linkRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', minHeight: 32 },
  chevron: { color: c.muted, fontSize: 22, lineHeight: 24 },
  divider: { backgroundColor: c.border, height: 1, marginVertical: 2 },
  swatchRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  swatchOption: { alignItems: 'center', minWidth: 48 },
  swatchRing: { alignItems: 'center', borderColor: 'transparent', borderRadius: 22, borderWidth: 2, height: 44, justifyContent: 'center', width: 44 },
  swatch: { alignItems: 'center', borderRadius: 17, height: 34, justifyContent: 'center', width: 34 },
  swatchLabel: { color: c.muted, fontSize: 11, marginTop: 4 },
  swatchLabelSelected: { color: c.text, fontWeight: '700' },
  disabled: { opacity: 0.6 },
  error: { color: c.danger, fontSize: 12, marginTop: 8 },
  success: { color: c.accent, fontSize: 12, fontWeight: '600' },
}))

export default SettingsModal
