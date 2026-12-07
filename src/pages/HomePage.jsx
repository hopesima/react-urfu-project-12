import { useEffect, useState } from 'react'
import {
  Alert, Button, Container, Grid, Group, Loader, Paper, ScrollArea, Stack, Text,
  TextInput, Title,
} from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { request } from '../api.js'
import { getAuthUsername, useAuthToken } from '../auth.js'
import { useChatUiStore } from '../chatUiStore.js'
import { appendMessage } from '../messages.js'

const emptyChannels = []

function HomePage({ socket }) {
  const token = useAuthToken()
  const activeChannelId = useChatUiStore((state) => state.activeChannelId)
  const setActiveChannelId = useChatUiStore((state) => state.setActiveChannelId)
  const [message, setMessage] = useState('')
  const [connected, setConnected] = useState(socket.connected)
  const queryClient = useQueryClient()
  const messagesKey = ['messages', token]

  useEffect(() => {
    const handleNewMessage = (newMessage) => {
      queryClient.setQueryData(['messages', token], (current) => appendMessage(current, newMessage))
      queryClient.invalidateQueries({ queryKey: ['messages', token] })
    }
    const handleConnect = () => {
      setConnected(true)
      queryClient.invalidateQueries({ queryKey: ['messages', token] })
      queryClient.invalidateQueries({ queryKey: ['channels', token] })
    }
    const handleDisconnect = () => setConnected(false)

    socket.on('newMessage', handleNewMessage)
    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    if (socket.connected) handleConnect()

    return () => {
      socket.off('newMessage', handleNewMessage)
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
    }
  }, [socket, token, queryClient])

  const channelsQuery = useQuery({
    queryKey: ['channels', token],
    queryFn: () => request('/channels', token),
    enabled: Boolean(token),
  })
  const messagesQuery = useQuery({
    queryKey: messagesKey,
    queryFn: () => request('/messages', token),
    enabled: Boolean(token),
  })

  const channels = channelsQuery.data ?? emptyChannels
  const defaultChannel = channels.find(({ name }) => name.toLowerCase() === 'general') ?? channels[0]

  useEffect(() => {
    if (defaultChannel && !channels.some(({ id }) => id === activeChannelId)) {
      setActiveChannelId(defaultChannel.id)
    }
  }, [channels, defaultChannel, activeChannelId, setActiveChannelId])

  const activeChannel = channels.find(({ id }) => id === activeChannelId) ?? defaultChannel
  const messages = (messagesQuery.data ?? []).filter(({ channelId }) => channelId === activeChannel?.id)

  const sendMessage = useMutation({
    mutationFn: (body) => request('/messages', token, {
      method: 'POST',
      body: JSON.stringify({ body, channelId: activeChannel.id, username: getAuthUsername() }),
    }),
    onSuccess: (savedMessage) => {
      queryClient.setQueryData(messagesKey, (current) => appendMessage(current, savedMessage))
      setMessage('')
    },
  })

  const handleSubmit = (event) => {
    event.preventDefault()
    const body = message.trim()
    if (body && activeChannel && !sendMessage.isPending) sendMessage.mutate(body)
  }

  return (
    <Container component="main" size="lg" py="xl">
      <Title order={1} mb="lg">Hexlet Chat</Title>
      {!connected && (
        <Alert color="yellow" mb="md" role="status">
          Соединение с чатом прервано. Новые сообщения появятся после восстановления связи.
        </Alert>
      )}
      {(channelsQuery.isError || messagesQuery.isError) && (
        <Alert color="red" mb="md" role="alert">
          Не удалось загрузить чат.{' '}
          <Button variant="subtle" size="compact-sm" onClick={() => {
            channelsQuery.refetch()
            messagesQuery.refetch()
          }}>Повторить</Button>
        </Alert>
      )}
      <Grid gutter="md">
        <Grid.Col span={{ base: 12, sm: 3 }}>
          <Paper withBorder p="md" h="100%">
            <Title order={2} size="h4" mb="md">Каналы</Title>
            {channelsQuery.isPending ? <Loader size="sm" /> : (
              <Stack gap="xs">
                {channels.map((channel) => (
                  <Button
                    key={channel.id}
                    variant={activeChannel?.id === channel.id ? 'filled' : 'subtle'}
                    fullWidth
                    justify="flex-start"
                    onClick={() => setActiveChannelId(channel.id)}
                  >
                    # {channel.name}
                  </Button>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 9 }}>
          <Paper withBorder p="md">
            <Title order={2} size="h4" mb="md">{activeChannel ? `# ${activeChannel.name}` : 'Сообщения'}</Title>
            <ScrollArea h={440} mb="md">
              {messagesQuery.isPending ? <Loader size="sm" /> : (
                <Stack gap="sm" pr="md">
                  {messages.map((item) => (
                    <Text key={item.id}><strong>{item.username}:</strong> {item.body}</Text>
                  ))}
                  {activeChannel && messages.length === 0 && !messagesQuery.isError && <Text c="dimmed">Пока нет сообщений</Text>}
                </Stack>
              )}
            </ScrollArea>
            {sendMessage.isError && <Alert color="red" mb="sm" role="alert">Не удалось отправить сообщение</Alert>}
            <form onSubmit={handleSubmit}>
              <Group align="flex-end">
                <TextInput
                  label="Новое сообщение"
                  placeholder="Введите сообщение"
                  value={message}
                  onChange={(event) => setMessage(event.currentTarget.value)}
                  style={{ flex: 1 }}
                  disabled={!activeChannel || sendMessage.isPending}
                />
                <Button type="submit" loading={sendMessage.isPending} disabled={!activeChannel || !message.trim()}>
                  Отправить
                </Button>
              </Group>
            </form>
          </Paper>
        </Grid.Col>
      </Grid>
    </Container>
  )
}

export default HomePage
