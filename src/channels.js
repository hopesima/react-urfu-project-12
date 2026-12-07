export const getDefaultChannel = (channels) => (
  channels.find(({ name }) => name.toLowerCase() === 'general') ?? channels[0]
)

export const upsertChannel = (current = [], channel) => (
  current.some(({ id }) => id === channel.id)
    ? current.map((item) => (item.id === channel.id ? channel : item))
    : [...current, channel]
)

export const removeChannel = (current = [], id) => current.filter((channel) => channel.id !== id)

export const removeChannelMessages = (current = [], id) => (
  current.filter((message) => message.channelId !== id)
)
