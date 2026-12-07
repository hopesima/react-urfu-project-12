export const appendMessage = (current = [], message) => (
  current.some(({ id }) => id === message.id) ? current : [...current, message]
)
