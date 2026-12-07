import { Alert, Button, Group, Modal, Text, TextInput } from '@mantine/core'
import { hasLength, useForm } from '@mantine/form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNotifications } from '../notifications.js'
import { request } from '../api.js'
import { getDefaultChannel, removeChannel, removeChannelMessages, upsertChannel } from '../channels.js'
import { useChatUiStore, useChatUiStoreApi } from '../chatUiStore.js'
import { cleanText } from '../profanity.js'

export function ChannelNameModal({ mode, channel, channels, token, onClose }) {
  const { t } = useTranslation()
  const notifications = useNotifications()
  const validateLength = hasLength({ min: 3, max: 20 }, t('channels.nameLength'))
  const queryClient = useQueryClient()
  const setActiveChannelId = useChatUiStore((state) => state.setActiveChannelId)
  const form = useForm({
    initialValues: { name: channel ? cleanText(channel.name) : '' },
    validate: {
      name: (value) => {
        const name = cleanText(value.trim())
        const lengthError = validateLength(name)
        if (lengthError) return lengthError
        return channels.some((item) => item.id !== channel?.id && cleanText(item.name).toLowerCase() === name.toLowerCase())
          ? t('channels.nameTaken')
          : null
      },
    },
  })

  const mutation = useMutation({
    mutationFn: async (name) => {
      const current = await request('/channels', token)
      if (current.some((item) => item.id !== channel?.id && cleanText(item.name).toLowerCase() === name.toLowerCase())) {
        return { duplicate: true }
      }
      const path = mode === 'add' ? '/channels' : `/channels/${channel.id}`
      const method = mode === 'add' ? 'POST' : 'PATCH'
      return request(path, token, { method, body: JSON.stringify({ name }) })
    },
    onSuccess: (result) => {
      if (result.duplicate) {
        form.setFieldError('name', t('channels.nameTaken'))
        return
      }
      queryClient.setQueryData(['channels', token], (current) => upsertChannel(current, result))
      if (mode === 'add') setActiveChannelId(result.id)
      notifications.show({
        color: 'green',
        message: t(mode === 'add' ? 'notifications.channelCreated' : 'notifications.channelRenamed'),
      })
      onClose()
    },
  })

  const handleSubmit = ({ name }) => mutation.mutate(cleanText(name.trim()))
  const close = () => { if (!mutation.isPending) onClose() }

  return (
    <Modal
      opened
      onClose={close}
      title={t(mode === 'add' ? 'channels.addTitle' : 'channels.renameTitle')}
      centered
      closeOnEscape={!mutation.isPending}
      closeOnClickOutside={!mutation.isPending}
      closeButtonProps={{ disabled: mutation.isPending }}
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput
          label={t('channels.name')}
          placeholder={t('channels.namePlaceholder')}
          autoFocus
          required
          maxLength={20}
          {...form.getInputProps('name')}
        />
        {mutation.isError && <Alert color="red" mt="sm" role="alert">{t('channels.saveError')}</Alert>}
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={close} disabled={mutation.isPending}>{t('common.cancel')}</Button>
          <Button type="submit" loading={mutation.isPending}>
            {t(mode === 'add' ? 'channels.add' : 'common.save')}
          </Button>
        </Group>
      </form>
    </Modal>
  )
}

export function DeleteChannelModal({ channel, channels, token, onClose }) {
  const { t } = useTranslation()
  const notifications = useNotifications()
  const chatUiStore = useChatUiStoreApi()
  const queryClient = useQueryClient()
  const setActiveChannelId = useChatUiStore((state) => state.setActiveChannelId)
  const mutation = useMutation({
    mutationFn: () => request(`/channels/${channel.id}`, token, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.setQueryData(['channels', token], (current) => removeChannel(current, channel.id))
      queryClient.setQueryData(['messages', token], (current) => removeChannelMessages(current, channel.id))
      if (chatUiStore.getState().activeChannelId === channel.id) {
        setActiveChannelId(getDefaultChannel(channels)?.id ?? null)
      }
      notifications.show({ color: 'green', message: t('notifications.channelDeleted') })
      onClose()
    },
  })
  const close = () => { if (!mutation.isPending) onClose() }

  return (
    <Modal
      opened
      onClose={close}
      title={t('channels.deleteTitle')}
      centered
      closeOnEscape={!mutation.isPending}
      closeOnClickOutside={!mutation.isPending}
      closeButtonProps={{ disabled: mutation.isPending }}
    >
      <form onSubmit={(event) => { event.preventDefault(); if (!mutation.isPending) mutation.mutate() }}>
        <Text>{t('channels.deleteConfirmation', { name: cleanText(channel.name) })}</Text>
        {mutation.isError && <Alert color="red" mt="sm" role="alert">{t('channels.deleteError')}</Alert>}
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={close} disabled={mutation.isPending}>{t('common.cancel')}</Button>
          <Button type="submit" color="red" loading={mutation.isPending}>{t('common.delete')}</Button>
        </Group>
      </form>
    </Modal>
  )
}
