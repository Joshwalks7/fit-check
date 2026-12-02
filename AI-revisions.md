# AI Outfit Analysis Revisions

## Context

The first successful outfit analysis correctly matched the shirt and pants, but the request took about 87 seconds. The Supabase log showed:

- `execution_time_ms`: `87817`
- `x_envoy_upstream_service_time`: `87804`
- Response: `200`

This means nearly all of the time was spent inside the Edge Function or its upstream Gemini request. It was not primarily Cloudflare routing or the mobile client waiting to upload the function request. The function request itself was only 108 bytes because the image is uploaded to temporary Supabase Storage first.

The previous implementation used Gemini through `generateContent`, sent the full closet catalog including descriptions and brands, and did not limit reasoning or response size. The hosted model was configured separately through the `GEMINI_MODEL` secret.

## Changes in this revision

### Client image preparation

- Added Expo ImageManipulator.
- Analysis images are converted to JPEG before upload.
- Images larger than 1600 pixels on their longest side are resized down.
- JPEG compression is set to `0.78`.
- The normalized image is used only for the AI analysis upload, preserving the existing final outfit-save flow for now.

This reduces the bytes downloaded by the Edge Function, base64 conversion work, image processing, and image-token usage.

### Smaller model input

- The closet query now selects only `id`, `name`, `category`, and `color`.
- Long descriptions and brand fields are no longer sent to Gemini.
- The prompt was shortened while keeping the matching and no-guessing rules.

### Lower reasoning and bounded output

- The default model is now `gemini-3.5-flash-lite` for new environments.
- Gemini 3 models receive `thinkingLevel: low`.
- Gemini 2.5 models receive `thinkingBudget: 0`.
- Output is capped at 400 tokens.

The deployed project may still use its existing `GEMINI_MODEL` secret. To test Flash-Lite in the hosted function, update that secret explicitly after reviewing the model choice.

### Timing instrumentation

The Edge Function now logs durations for:

- Authentication
- Temporary-image download
- Closet loading
- Request preparation and image size
- Gemini request start and response
- Response parsing

These logs contain timing and size metadata only. They do not log image data, closet contents, API keys, or user profile data.

## Expected result

The main expected improvement is lower Gemini processing latency from:

- A smaller image
- Less closet context
- Low or disabled reasoning
- A faster Flash-Lite model
- A small structured response

The exact improvement must be measured after deployment because provider latency varies by model availability and account tier.

## Verification plan

1. Deploy the Edge Function.
2. Analyze the same outfit photo used for the 87-second baseline.
3. Compare the new timing logs, especially `Gemini request started` and `Gemini responded`.
4. Confirm the shirt and pants are still matched correctly.
5. Test a photo with an unmatched garment and confirm the fallback still works.
6. Test a large iPhone photo to confirm normalization occurs before upload.

## Current limitations

- Retries are intentionally disabled during this measurement period so latency can be timed honestly.
- The final outfit image still uses the original selected image; only the temporary AI-analysis copy is normalized.
- OpenAI has not been added yet. A fair provider comparison should use the same images, prompt, output schema, and a sample of 10–20 outfits. Neither provider publishes a guaranteed response time for this exact workflow.

