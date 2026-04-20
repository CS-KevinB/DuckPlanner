/**
 * aiPlan.ts - AI planner API
 */

// createAIPlan - create AI planner plan
export async function createAIPlan(
  userId: string,
  userText: string,
  startDate?: string,
  endDate?: string,
) {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

  const res = await fetch('/api/aiPlan/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, userText, startDate, endDate, timeZone }),
  })

  if (!res.ok) {
    let message = `Request failed with status ${res.status}`
    try {
      const payload = await res.json()
      if (typeof payload?.error === 'string' && payload.error.trim()) {
        message = payload.error
      }
    } catch {
      const text = await res.text()
      if (text) {
        message = text
      }
    }
    throw new Error(message)
  }

  return res.json()
}
