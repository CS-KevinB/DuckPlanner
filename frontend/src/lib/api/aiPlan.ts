export async function createAIPlan(
  userId: string,
  userText: string,
  startDate?: string,
  endDate?: string,
) {
  const res = await fetch('/api/aiPlan/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, userText, startDate, endDate }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `Request failed with status ${res.status}`)
  }

  return res.json()
}
