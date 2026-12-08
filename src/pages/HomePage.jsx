import { useEffect, useRef, useState } from 'react'
import {
  ActionIcon, Alert, Button, Container, Grid, Group, Loader, Menu, Paper, ScrollArea, Stack, Text,
  TextInput, Title,
} from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNotifications } from '../notifications.js'
import { request } from '../api.js'
import { useAuthStore, useAuthToken } from '../auth.js'
import { getDefaultChannel, removeChannel, removeChannelMessages, upsertChannel } from '../channels.js'
import { useChatUiStore, useChatUiStoreApi } from '../chatUiStore.js'
import { appendMessage } from '../messages.js'
import { cleanText } from '../profanity.js'
import { ChannelNameModal, DeleteChannelModal } from './ChannelModals.jsx'
import './HomePage.css'

const emptyChannels = []

function HomePage({ socket }) {
  const { t } = useTranslation()
  const notifications = useNotifications()
  const token = useAuthToken()
  const username = useAuthStore((state) => state.username)
  const chatUiStore = useChatUiStoreApi()
  const activeChannelId = useChatUiStore((state) => state.activeChannelId)
  const setActiveChannelId = useChatUiStore((state) => state.setActiveChannelId)
  const openModal = useChatUiStore((state) => state.openModal)
  const setOpenModal = useChatUiStore((state) => state.setOpenModal)
  const [message, setMessage] = useState('')
  const [connected, setConnected] = useState(socket.connected)
  const loadErrorNotified = useRef(false)
  const queryClient = useQueryClient()
  const messagesKey = ['messages', token]

  useEffect(() => {
    const channelKey = ['channels', token]
    const messageKey = ['messages', token]
    const handleNewMessage = (newMessage) => {
      queryClient.setQueryData(messageKey, (current) => appendMessage(current, newMessage))
      queryClient.invalidateQueries({ queryKey: messageKey })
    }
    const handleNewChannel = (channel) => {
      queryClient.setQueryData(channelKey, (current) => (current ? upsertChannel(current, channel) : current))
      queryClient.invalidateQueries({ queryKey: channelKey })
    }
    const handleRenameChannel = (channel) => {
      queryClient.setQueryData(channelKey, (current) => (current ? upsertChannel(current, channel) : current))
      queryClient.invalidateQueries({ queryKey: channelKey })
    }
    const handleRemoveChannel = ({ id }) => {
      const current = queryClient.getQueryData(channelKey) ?? []
      const defaultId = getDefaultChannel(current)?.id ?? null
      queryClient.setQueryData(channelKey, (items) => (items ? removeChannel(items, id) : items))
      queryClient.setQueryData(messageKey, (items) => (items ? removeChannelMessages(items, id) : items))
      if (chatUiStore.getState().activeChannelId === id) setActiveChannelId(defaultId)
      queryClient.invalidateQueries({ queryKey: channelKey })
      queryClient.invalidateQueries({ queryKey: messageKey })
    }
    const handleConnect = () => {
      setConnected(true)
      queryClient.invalidateQueries({ queryKey: messageKey })
      queryClient.invalidateQueries({ queryKey: channelKey })
    }
    const handleDisconnect = () => setConnected(false)

    socket.on('newMessage', handleNewMessage)
    socket.on('newChannel', handleNewChannel)
    socket.on('renameChannel', handleRenameChannel)
    socket.on('removeChannel', handleRemoveChannel)
    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    if (socket.connected) handleConnect()

    return () => {
      socket.off('newMessage', handleNewMessage)
      socket.off('newChannel', handleNewChannel)
      socket.off('renameChannel', handleRenameChannel)
      socket.off('removeChannel', handleRemoveChannel)
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
    }
  }, [socket, token, queryClient, setActiveChannelId, chatUiStore])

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

  useEffect(() => {
    const failed = channelsQuery.isError || messagesQuery.isError
    if (failed && !loadErrorNotified.current && navigator.onLine) {
      notifications.show({ color: 'red', message: t('notifications.loadError') })
      loadErrorNotified.current = true
    }
    if (!failed) loadErrorNotified.current = false
  }, [channelsQuery.isError, messagesQuery.isError, t, notifications])

  const channels = channelsQuery.data ?? emptyChannels
  const defaultChannel = getDefaultChannel(channels)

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
      body: JSON.stringify({ body, channelId: activeChannel.id, username: username || t('chat.you') }),
    }),
    onSuccess: (savedMessage) => {
      queryClient.setQueryData(messagesKey, (current) => appendMessage(current, savedMessage))
      setMessage('')
    },
  })

  const handleSubmit = (event) => {
    event.preventDefault()
    const body = cleanText(message.trim())
    if (body && activeChannel && !sendMessage.isPending) sendMessage.mutate(body)
  }

  return (
    <Container component="main" size="lg" py="xl">
      <Title order={1} mb="lg">{t('chat.title')}</Title>
      {!connected && (
        <Alert color="yellow" mb="md" role="status">
          {t('chat.connectionLost')}
        </Alert>
      )}
      {(channelsQuery.isError || messagesQuery.isError) && (
        <Alert color="red" mb="md" role="alert">
          {t('chat.loadError')}{' '}
          <Button variant="subtle" size="compact-sm" onClick={() => {
            channelsQuery.refetch()
            messagesQuery.refetch()
          }}>{t('common.retry')}</Button>
        </Alert>
      )}
      <Grid gutter="md">
        <Grid.Col span={{ base: 12, sm: 3 }}>
          <Paper withBorder p="md" h="100%" style={{ minWidth: 0 }}>
            <Group justify="space-between" mb="md" wrap="nowrap">
              <Title order={2} size="h4">{t('chat.channels')}</Title>
              <ActionIcon title={t('channels.addTitle')} disabled={!channelsQuery.isSuccess} onClick={() => setOpenModal({ type: 'add' })}>
                +
              </ActionIcon>
            </Group>
            {channelsQuery.isPending ? <Loader size="sm" /> : (
              <ScrollArea h={440}>
                <Stack gap="xs" pr="xs">
                {channels.map((channel) => (
                  <Group key={channel.id} gap={4} wrap="nowrap" style={{ minWidth: 0 }}>
                    <Button
                      className="chat-channel-button"
                      aria-label={`# ${cleanText(channel.name)}`}
                      variant={activeChannel?.id === channel.id ? 'filled' : 'subtle'}
                      fullWidth
                      justify="flex-start"
                      title={cleanText(channel.name)}
                      style={{ minWidth: 0, flex: 1 }}
                      styles={{ label: { display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }}
                      onClick={() => setActiveChannelId(channel.id)}
                    >
                      {cleanText(channel.name)}
                    </Button>
                    {channel.removable && (
                      <Menu position="bottom-end" withinPortal>
                        <Menu.Target>
                          <ActionIcon variant="subtle" aria-label={t('chat.manageChannel')} title={t('chat.manageChannelTitle')}>
                            ⋮
                          </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                          <Menu.Item onClick={() => setOpenModal({ type: 'rename', channel })}>{t('channels.renameTitle')}</Menu.Item>
                          <Menu.Item color="red" onClick={() => setOpenModal({ type: 'delete', channel })}>{t('common.delete')}</Menu.Item>
                        </Menu.Dropdown>
                      </Menu>
                    )}
                  </Group>
                ))}
                </Stack>
              </ScrollArea>
            )}
          </Paper>
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 9 }}>
          <Paper withBorder p="md" style={{ minWidth: 0 }}>
            <Title order={2} size="h4" mb="md">{activeChannel ? `# ${cleanText(activeChannel.name)}` : t('chat.messages')}</Title>
            <ScrollArea h={440} mb="md">
              {messagesQuery.isPending ? <Loader size="sm" /> : (
                <Stack gap="sm" pr="md">
                  {messages.map((item) => (
                    <Text key={item.id} style={{ overflowWrap: 'anywhere' }}><strong>{item.username}:</strong> {cleanText(item.body)}</Text>
                  ))}
                  {activeChannel && messages.length === 0 && !messagesQuery.isError && <Text c="dimmed">{t('chat.noMessages')}</Text>}
                </Stack>
              )}
            </ScrollArea>
            {sendMessage.isError && <Alert color="red" mb="sm" role="alert">{t('chat.sendError')}</Alert>}
            <form onSubmit={handleSubmit}>
              <Group align="flex-end">
                <TextInput
                  label={t('chat.newMessage')}
                  placeholder={t('chat.messagePlaceholder')}
                  value={message}
                  onChange={(event) => setMessage(event.currentTarget.value)}
                  style={{ flex: 1, minWidth: 160 }}
                  disabled={!activeChannel || sendMessage.isPending}
                />
                <Button type="submit" loading={sendMessage.isPending} disabled={!activeChannel || !message.trim()}>
                  {t('chat.send')}
                </Button>
              </Group>
            </form>
          </Paper>
        </Grid.Col>
      </Grid>
      {(openModal?.type === 'add' || openModal?.type === 'rename') && (
        <ChannelNameModal
          key={`${openModal.type}-${openModal.channel?.id ?? ''}`}
          mode={openModal.type}
          channel={openModal.channel}
          channels={channels}
          token={token}
          onClose={() => setOpenModal(null)}
        />
      )}
      {openModal?.type === 'delete' && (
        <DeleteChannelModal
          channel={openModal.channel}
          channels={channels}
          token={token}
          onClose={() => setOpenModal(null)}
        />
      )}
    </Container>
  )
}

export default HomePage
