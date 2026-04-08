/**
 * unsplash.ts - unsplash API
 */
export const DEFAULT_HERO_IMAGE =
  'https://images.unsplash.com/photo-1488646953014-85cb44e25828?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'

// fetchUnsplashHeroImage - fetch unsplash hero image
export async function fetchUnsplashHeroImage(
  query = 'travel planning map journey',
) {
  const response = await fetch(
    `/api/unsplash/hero?query=${encodeURIComponent(query)}`,
  )

  if (!response.ok) {
    throw new Error(`Failed to fetch hero image (${response.status})`)
  }

  const payload = await response.json()
  return payload?.imageUrl || DEFAULT_HERO_IMAGE
}
