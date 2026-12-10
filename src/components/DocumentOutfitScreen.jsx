import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Image, Modal, Pressable, SafeAreaView, ScrollView, Text, TextInput, View } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { createOutfit, fetchClosetItemsForOutfit } from '../services/outfits.js'
import { analyzeOutfitImage, normalizeAnalysisImage, removeAnalysisImage, uploadAnalysisImage } from '../services/outfitAnalysis.js'
import { createPost } from '../services/posts.js'
import { colors, createThemedStyles } from '../theme/theme.js'

function todayKey() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatCategory(value) {
  return value
    ? value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
    : 'Uncategorized'
}

function DocumentOutfitScreen({ initialItemId = null, initialWornOn = null, onBack, onSaved, userId }) {
  const [image, setImage] = useState(null)
  const [closetItems, setClosetItems] = useState([])
  const [selectedIds, setSelectedIds] = useState([])
  const [wornOn, setWornOn] = useState(initialWornOn === null ? todayKey() : initialWornOn)
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [loadingItems, setLoadingItems] = useState(true)
  const [itemsError, setItemsError] = useState(null)
  const [showPhotoOptions, setShowPhotoOptions] = useState(false)
  const [showShareConfirmation, setShowShareConfirmation] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)
  const [analysisStatus, setAnalysisStatus] = useState('idle')
  const [analysisError, setAnalysisError] = useState(null)
  const [analysisResult, setAnalysisResult] = useState(null)

  const loadItems = async () => {
    setLoadingItems(true)
    setItemsError(null)
    try {
      setClosetItems(await fetchClosetItemsForOutfit())
    } catch (error) {
      setItemsError(error.message)
    } finally {
      setLoadingItems(false)
    }
  }

  useEffect(() => {
    let active = true

    fetchClosetItemsForOutfit()
      .then((items) => {
        if (active) {
          setClosetItems(items)
          if (initialItemId && items.some((item) => item.id === initialItemId)) {
            setSelectedIds([initialItemId])
          }
        }
      })
      .catch((error) => {
        if (active) setItemsError(error.message)
      })
      .finally(() => {
        if (active) setLoadingItems(false)
      })

    return () => { active = false }
  }, [initialItemId])

  const pickImage = async (source) => {
    if (source === 'camera') {
      const permission = await ImagePicker.requestCameraPermissionsAsync()
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Allow camera access to take an outfit photo.')
        return
      }
    } else {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Allow photo access to choose an outfit photo.')
        return
      }
    }

    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.8, mediaTypes: ['images'] })

    setShowPhotoOptions(false)
    if (!result.canceled) {
      setImage(result.assets[0])
      setAnalysisStatus('idle')
      setAnalysisError(null)
      setAnalysisResult(null)
    }
  }

  const analyzeImage = async () => {
    if (!image) {
      setAnalysisError('Add an outfit photo before analyzing it.')
      return
    }

    setAnalysisStatus('uploading')
    setAnalysisError(null)
    setAnalysisResult(null)
    let storagePath = null
    try {
      // The temporary image is deleted on failure and by the Edge Function after analysis.
      const analysisImage = await normalizeAnalysisImage(image)
      storagePath = await uploadAnalysisImage(userId, analysisImage)
      setAnalysisStatus('analyzing')
      const result = await analyzeOutfitImage(storagePath, analysisImage.mimeType)
      setAnalysisResult(result)
      setSelectedIds((result.matches || []).map((match) => match.clothing_item_id))
      setAnalysisStatus('complete')
    } catch (error) {
      if (storagePath) await removeAnalysisImage(storagePath).catch(() => {})
      setAnalysisStatus('failed')
      setAnalysisError(error.message || 'Outfit analysis failed. You can select items manually.')
    }
  }

  const toggleItem = (itemId) => {
    setSelectedIds((current) => current.includes(itemId)
      ? current.filter((id) => id !== itemId)
      : [...current, itemId])
  }

  const save = async (shareToCommunity = false) => {
    setSaveError(null)
    if (!image) {
      setSaveError('Add a photo of your outfit before saving.')
      return
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(wornOn)) {
      setSaveError('Use a date in YYYY-MM-DD format.')
      return
    }
    if (!selectedIds.length) {
      setSaveError('Select at least one closet item.')
      return
    }

    setSaving(true)
    try {
      await createOutfit({
        image,
        wornOn,
        title,
        notes,
        clothingItemIds: selectedIds,
      })
      if (shareToCommunity) {
        try {
          await createPost({
            image,
            title: title.trim() || "Today's fit",
            description: notes.trim() || 'Shared from my recorded outfit.',
          })
        } catch (postError) {
          Alert.alert('Outfit saved, post not shared', postError.message)
          onSaved?.({ shared: false })
          onBack()
          return
        }
      }
      Alert.alert('Outfit saved', 'Your outfit and worn items were documented.')
      onSaved?.({ shared: shareToCommunity })
      onBack()
    } catch (error) {
      setSaveError(error.message)
    } finally {
      setSaving(false)
    }
  }

  const shareToday = () => {
    setShowShareConfirmation(true)
  }

  const isToday = wornOn === todayKey()
  const analysisBusy = analysisStatus === 'uploading' || analysisStatus === 'analyzing'

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable accessibilityLabel="Back" accessibilityRole="button" disabled={saving} onPress={onBack}>
            <Text style={styles.backText}>‹ Back</Text>
          </Pressable>
          <Text style={styles.title}>Document outfit</Text>
          <View style={styles.headerSpacer} />
        </View>
        <Text style={styles.subtitle}>Save what you wore and keep your closet history accurate.</Text>

        <Pressable accessibilityRole="button" disabled={saving || analysisBusy} onPress={() => setShowPhotoOptions(true)} style={styles.photoPicker}>
          {image ? (
            <View style={styles.previewFrame}>
              <Image source={{ uri: image.uri }} style={styles.preview} resizeMode="contain" />
            </View>
          ) : (
            <>
              <Text style={styles.photoIcon}>＋</Text>
              <Text style={styles.photoTitle}>Add an outfit photo</Text>
              <Text style={styles.photoHint}>Choose from your library or take a photo</Text>
            </>
          )}
        </Pressable>

        {image ? (
          <View>
            <Pressable accessibilityRole="button" disabled={analysisBusy || saving} onPress={analyzeImage} style={styles.analyzeButton}>
              {analysisBusy ? <ActivityIndicator color={colors.onAccent} /> : <Text style={styles.analyzeButtonText}>{analysisStatus === 'complete' ? 'Analyze again' : 'Analyze outfit with AI'}</Text>}
            </Pressable>
            {analysisStatus === 'uploading' && <Text style={styles.analysisHint}>Uploading a temporary copy…</Text>}
            {analysisStatus === 'analyzing' && <Text style={styles.analysisHint}>Looking for matches in your closet…</Text>}
            {analysisResult && <View style={styles.analysisResult}><Text style={styles.analysisTitle}>AI suggestions ready</Text><Text style={styles.analysisText}>{analysisResult.matches?.length || 0} closet item{analysisResult.matches?.length === 1 ? '' : 's'} preselected. Review the choices below before saving.</Text>{analysisResult.unmatched_garments?.length ? <Text style={styles.analysisText}>{analysisResult.unmatched_garments.length} garment{analysisResult.unmatched_garments.length === 1 ? '' : 's'} could not be matched.</Text> : null}</View>}
            {!!analysisError && <Text style={styles.errorText}>{analysisError}</Text>}
          </View>
        ) : null}

        <View style={styles.field}>
          <Text style={styles.label}>Title (optional)</Text>
          <TextInput onChangeText={setTitle} placeholder="Friday fit" placeholderTextColor={colors.muted} style={styles.input} value={title} />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Date worn</Text>
          <TextInput autoCapitalize="none" onChangeText={setWornOn} placeholder="YYYY-MM-DD" placeholderTextColor={colors.muted} style={styles.input} value={wornOn} />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Notes (optional)</Text>
          <TextInput multiline onChangeText={setNotes} placeholder="Where you wore it or how it felt" placeholderTextColor={colors.muted} style={[styles.input, styles.notesInput]} value={notes} />
        </View>

        <View style={styles.itemsHeader}>
          <View>
            <Text style={styles.sectionTitle}>What did you wear?</Text>
            <Text style={styles.sectionHint}>Tap each closet item included in this outfit.</Text>
          </View>
          {!!selectedIds.length && <Text style={styles.selectedCount}>{selectedIds.length} selected</Text>}
        </View>

        {loadingItems ? <ActivityIndicator color={colors.accent} style={styles.loader} /> : null}
        {itemsError ? (
          <View style={styles.statusCard}>
            <Text style={styles.statusTitle}>Could not load your closet</Text>
            <Text style={styles.statusText}>{itemsError}</Text>
            <Pressable accessibilityRole="button" onPress={loadItems} style={styles.retryButton}><Text style={styles.retryText}>Try again</Text></Pressable>
          </View>
        ) : null}
        {!loadingItems && !itemsError && !closetItems.length ? (
          <View style={styles.statusCard}>
            <Text style={styles.statusTitle}>Your closet is empty</Text>
            <Text style={styles.statusText}>Add closet items before documenting an outfit.</Text>
          </View>
        ) : null}
        {!loadingItems && !itemsError && closetItems.length ? (
          <View style={styles.itemGrid}>
            {closetItems.map((item) => {
              const selected = selectedIds.includes(item.id)
              return (
                <Pressable
                  accessibilityLabel={`${selected ? 'Remove' : 'Add'} ${item.name || 'closet item'}`}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selected }}
                  key={item.id}
                  onPress={() => toggleItem(item.id)}
                  style={[styles.itemCard, selected && styles.selectedItemCard]}
                >
                  <View style={styles.itemImage}>
                    {item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={styles.itemPhoto} resizeMode="contain" /> : <Text style={styles.noPhoto}>No photo</Text>}
                    {selected && <View style={styles.selectedBadge}><Text style={styles.selectedBadgeText}>✓</Text></View>}
                  </View>
                  <Text numberOfLines={1} style={styles.itemName}>{item.name || 'Unnamed item'}</Text>
                  <Text numberOfLines={1} style={styles.itemMeta}>{formatCategory(item.category)}</Text>
                </Pressable>
              )
            })}
          </View>
        ) : null}

        {!!saveError && <Text style={styles.errorText}>{saveError}</Text>}
        {isToday ? (
            <Pressable accessibilityRole="button" disabled={saving || loadingItems || analysisBusy} onPress={shareToday} style={[styles.shareButton, (saving || loadingItems || analysisBusy) && styles.disabledButton]}>
            <Text style={styles.shareButtonText}>Save & share to community</Text>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" disabled={saving || loadingItems || analysisBusy} onPress={save} style={[styles.saveButton, (saving || loadingItems || analysisBusy) && styles.disabledButton]}>
          {saving ? <ActivityIndicator color={colors.onAccent} /> : <Text style={styles.saveButtonText}>Save outfit</Text>}
        </Pressable>
      </ScrollView>

      <Modal animationType="fade" onRequestClose={() => setShowPhotoOptions(false)} transparent visible={showPhotoOptions}>
        <View style={styles.modalBackdrop}>
          <View style={styles.photoModal}>
            <Text style={styles.modalTitle}>Add outfit photo</Text>
            <Pressable onPress={() => pickImage('camera')} style={styles.photoOption}><Text style={styles.photoOptionText}>Take a photo</Text></Pressable>
            <Pressable onPress={() => pickImage('library')} style={styles.photoOption}><Text style={styles.photoOptionText}>Choose from photo library</Text></Pressable>
            <Pressable onPress={() => setShowPhotoOptions(false)} style={styles.cancelOption}><Text style={styles.cancelText}>Cancel</Text></Pressable>
          </View>
        </View>
      </Modal>

      <Modal animationType="fade" onRequestClose={() => setShowShareConfirmation(false)} transparent visible={showShareConfirmation}>
        <View style={styles.modalBackdrop}>
          <View style={styles.confirmationCard}>
            <Text style={styles.modalTitle}>Share today's fit?</Text>
            <Text style={styles.confirmationText}>Your outfit photo and notes will be posted to the community.</Text>
            <Pressable onPress={() => { setShowShareConfirmation(false); save(true) }} style={styles.confirmShareButton}>
              <Text style={styles.confirmShareText}>Share to community</Text>
            </Pressable>
            <Pressable onPress={() => setShowShareConfirmation(false)} style={styles.cancelOption}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = createThemedStyles((c) => ({
  container: { backgroundColor: c.background, flex: 1 },
  content: { paddingBottom: 30, paddingHorizontal: 20, paddingTop: 22 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  backText: { color: c.accent, fontSize: 14, fontWeight: '700' },
  title: { color: c.text, fontSize: 22, fontWeight: '700' },
  headerSpacer: { width: 45 },
  subtitle: { color: c.muted, fontSize: 13, marginTop: 8 },
  photoPicker: { alignItems: 'center', backgroundColor: c.accentSoft, borderColor: c.accentBorder, borderRadius: 16, borderStyle: 'dashed', borderWidth: 1, marginTop: 22, overflow: 'hidden', paddingVertical: 24 },
  photoIcon: { color: c.accent, fontSize: 29, fontWeight: '300' },
  previewFrame: { backgroundColor: c.accentBorder, height: 360, width: '100%' },
  preview: { height: '100%', width: '100%' },
  photoTitle: { color: c.accent, fontSize: 14, fontWeight: '700', marginTop: 4 },
  photoHint: { color: c.muted, fontSize: 11, marginTop: 4 },
  analyzeButton: { alignItems: 'center', backgroundColor: c.accent, borderRadius: 11, marginTop: 12, paddingVertical: 12 },
  analyzeButtonText: { color: c.onAccent, fontSize: 13, fontWeight: '700' },
  analysisHint: { color: c.muted, fontSize: 11, marginTop: 6, textAlign: 'center' },
  analysisResult: { backgroundColor: c.accentSoft, borderRadius: 11, marginTop: 10, padding: 12 },
  analysisTitle: { color: c.accent, fontSize: 12, fontWeight: '700' },
  analysisText: { color: c.muted, fontSize: 11, lineHeight: 16, marginTop: 3 },
  field: { marginTop: 15 },
  label: { color: c.text, fontSize: 12, fontWeight: '700', marginBottom: 6 },
  input: { backgroundColor: c.surface, borderColor: c.border, borderRadius: 10, borderWidth: 1, color: c.text, fontSize: 14, paddingHorizontal: 12, paddingVertical: 11 },
  notesInput: { minHeight: 82, textAlignVertical: 'top' },
  itemsHeader: { alignItems: 'flex-end', flexDirection: 'row', justifyContent: 'space-between', marginTop: 26 },
  sectionTitle: { color: c.text, fontSize: 16, fontWeight: '700' },
  sectionHint: { color: c.muted, fontSize: 12, marginTop: 4 },
  selectedCount: { color: c.accent, fontSize: 12, fontWeight: '700' },
  loader: { marginVertical: 24 },
  statusCard: { backgroundColor: c.surface, borderRadius: 12, marginTop: 14, padding: 16 },
  statusTitle: { color: c.text, fontSize: 14, fontWeight: '700' },
  statusText: { color: c.muted, fontSize: 12, lineHeight: 18, marginTop: 5 },
  retryButton: { alignSelf: 'flex-start', backgroundColor: c.accentSoft, borderRadius: 9, marginTop: 10, paddingHorizontal: 12, paddingVertical: 8 },
  retryText: { color: c.accent, fontSize: 12, fontWeight: '700' },
  itemGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  itemCard: { width: '31%' },
  selectedItemCard: { opacity: 0.95 },
  itemImage: { alignItems: 'center', backgroundColor: c.accentSoft, borderColor: c.border, borderRadius: 11, borderWidth: 1, height: 100, justifyContent: 'center', overflow: 'hidden', position: 'relative' },
  itemPhoto: { height: '100%', width: '100%' },
  noPhoto: { color: c.muted, fontSize: 11 },
  selectedBadge: { alignItems: 'center', backgroundColor: c.accent, borderColor: c.surface, borderRadius: 12, borderWidth: 2, height: 24, justifyContent: 'center', position: 'absolute', right: 6, top: 6, width: 24 },
  selectedBadgeText: { color: c.onAccent, fontSize: 14, fontWeight: '700' },
  itemName: { color: c.text, fontSize: 11, fontWeight: '700', marginTop: 5 },
  itemMeta: { color: c.muted, fontSize: 10, marginTop: 2 },
  errorText: { color: c.danger, fontSize: 12, marginTop: 14 },
  saveButton: { alignItems: 'center', backgroundColor: c.accent, borderRadius: 11, marginTop: 24, paddingVertical: 13 },
  shareButton: { alignItems: 'center', borderColor: c.accent, borderRadius: 11, borderWidth: 1, marginTop: 12, paddingVertical: 12 },
  disabledButton: { opacity: 0.6 },
  saveButtonText: { color: c.onAccent, fontSize: 14, fontWeight: '700' },
  shareButtonText: { color: c.accent, fontSize: 14, fontWeight: '700' },
  modalBackdrop: { alignItems: 'center', backgroundColor: c.overlay, flex: 1, justifyContent: 'center', padding: 20 },
  photoModal: { backgroundColor: c.surface, borderRadius: 18, padding: 20, width: '100%' },
  confirmationCard: { backgroundColor: c.surface, borderRadius: 18, padding: 20, width: '100%' },
  confirmationText: { color: c.muted, fontSize: 13, lineHeight: 19, marginBottom: 6 },
  confirmShareButton: { alignItems: 'center', backgroundColor: c.accent, borderRadius: 11, marginTop: 12, paddingVertical: 12 },
  confirmShareText: { color: c.onAccent, fontSize: 14, fontWeight: '700' },
  modalTitle: { color: c.text, fontSize: 18, fontWeight: '700', marginBottom: 10 },
  photoOption: { borderBottomColor: c.border, borderBottomWidth: 1, paddingVertical: 15 },
  photoOptionText: { color: c.text, fontSize: 14 },
  cancelOption: { paddingTop: 15 },
  cancelText: { color: c.accent, fontSize: 14, fontWeight: '700', textAlign: 'center' },
}))

export default DocumentOutfitScreen
