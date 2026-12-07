export async function request(path, token, options = {}) {
  const response = await fetch(`/api/v1${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
  })

  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}
