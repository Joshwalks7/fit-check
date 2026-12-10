import { supabase } from '../lib/supabase.js'
import * as ImageManipulator from 'expo-image-manipulator'

const BUCKET = 'outfit-analysis-temp'
const MAX_ANALYSIS_DIMENSION = 1600

export async function normalizeAnalysisImage(image) {
  if (!image?.uri) throw new Error('Choose an outfit photo before analyzing it.')

  // Keep the AI copy smaller while leaving the original photo untouched for saving.
  const width = Number(image.width) || 0
  const height = Number(image.height) || 0
  const largestDimension = Math.max(width, height)
  const resizeActions = largestDimension > MAX_ANALYSIS_DIMENSION
    ? [{
      resize: width >= height
        ? { width: MAX_ANALYSIS_DIMENSION }
        : { height: MAX_ANALYSIS_DIMENSION },
    }]
    : []
  const result = await ImageManipulator.manipulateAsync(image.uri, resizeActions, {
    compress: 0.78,
    format: ImageManipulator.SaveFormat.JPEG,
  })

  return {
    ...image,
    fileName: `${image.fileName?.replace(/\.[^.]+$/, '') || 'outfit'}.jpg`,
    mimeType: 'image/jpeg',
    uri: result.uri,
    width: result.width,
    height: result.height,
  }
}

function fileExtension(image) {
  const mimeExtension = image.mimeType?.split('/')[1]
  return mimeExtension === 'jpeg' ? 'jpg' : mimeExtension || 'jpg'
}

export async function uploadAnalysisImage(userId, image) {
  if (!userId) throw new Error('You must be signed in to analyze an outfit.')
  if (!image?.uri) throw new Error('Choose an outfit photo before analyzing it.')

  const extension = fileExtension(image)
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`
  const body = await (await fetch(image.uri)).arrayBuffer()
  const { error } = await supabase.storage.from(BUCKET).upload(path, body, {
    contentType: image.mimeType || 'image/jpeg',
    upsert: false,
  })

  if (error) {
    const response = error.context
    if (response?.json) {
      let body = null
      try {
        body = await response.json()
      } catch {
        // Keep the original FunctionsHttpError when the response is not JSON.
      }
      if (body?.error) throw new Error(body.error)
    }
    throw error
  }
  return path
}

export async function removeAnalysisImage(path) {
  if (!path) return
  // Analysis images are temporary and should not remain in storage after the request.
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) throw error
}

export async function analyzeOutfitImage(storagePath, mimeType = 'image/jpeg') {
  if (!storagePath) throw new Error('An outfit analysis image is required.')

  const { data, error } = await supabase.functions.invoke('analyze-outfit', {
    body: { mimeType, storagePath },
  })

  if (error) throw error
  if (data?.error) throw new Error(data.error)
  return data
}
