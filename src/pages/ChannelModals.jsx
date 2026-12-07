import { Alert, Button, Group, Modal, Text, TextInput } from '@mantine/core'
import { hasLength, useForm } from '@mantine/form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { request } from '../api.js'
import { getDefaultChannel, removeChannel, removeChannelMessages, upsertChannel } from '../channels.js'
import { useChatUiStore } from '../chatUiStore.js'

const validateLength = hasLength({ min: 3, max: 20 }, 'Название должно содержать от 3 до 20 символов')

export function ChannelNameModal({ mode, channel, channels, token, onClose }) {
  const queryClient = useQueryClient()
  const setActiveChannelId = useChatUiStore((state) => state.setActiveChannelId)
  const form = useForm({
    initialValues: { name: channel?.name ?? '' },
    validate: {
      name: (value) => {
        const name = value.trim()
        const lengthError = validateLength(name)
        if (lengthError) return lengthError
        return channels.some((item) => item.id !== channel?.id && item.name.toLowerCase() === name.toLowerCase())
          ? 'Канал с таким названием уже существует'
          : null
      },
    },
  })

  const mutation = useMutation({
    mutationFn: async (name) => {
      const current = await request('/channels', token)
      if (current.some((item) => item.id !== channel?.id && item.name.toLowerCase() === name.toLowerCase())) {
        return { duplicate: true }
      }
      const path = mode === 'add' ? '/channels' : `/channels/${channel.id}`
      const method = mode === 'add' ? 'POST' : 'PATCH'
      return request(path, token, { method, body: JSON.stringify({ name }) })
    },
    onSuccess: (result) => {
      if (result.duplicate) {
        form.setFieldError('name', 'Канал с таким названием уже существует')
        return
      }
      queryClient.setQueryData(['channels', token], (current) => upsertChannel(current, result))
      if (mode === 'add') setActiveChannelId(result.id)
      onClose()
    },
  })

  const handleSubmit = ({ name }) => mutation.mutate(name.trim())
  const close = () => { if (!mutation.isPending) onClose() }

  return (
    <Modal
      opened
      onClose={close}
      title={mode === 'add' ? 'Добавить канал' : 'Переименовать канал'}
      centered
      closeOnEscape={!mutation.isPending}
      closeOnClickOutside={!mutation.isPending}
      closeButtonProps={{ disabled: mutation.isPending }}
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput
          label="Название канала"
          placeholder="От 3 до 20 символов"
          autoFocus
          required
          maxLength={20}
          {...form.getInputProps('name')}
        />
        {mutation.isError && <Alert color="red" mt="sm" role="alert">Не удалось сохранить канал. Попробуйте ещё раз.</Alert>}
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={close} disabled={mutation.isPending}>Отмена</Button>
          <Button type="submit" loading={mutation.isPending}>
            {mode === 'add' ? 'Добавить' : 'Сохранить'}
          </Button>
        </Group>
      </form>
    </Modal>
  )
}

export function DeleteChannelModal({ channel, channels, token, onClose }) {
  const queryClient = useQueryClient()
  const setActiveChannelId = useChatUiStore((state) => state.setActiveChannelId)
  const mutation = useMutation({
    mutationFn: () => request(`/channels/${channel.id}`, token, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.setQueryData(['channels', token], (current) => removeChannel(current, channel.id))
      queryClient.setQueryData(['messages', token], (current) => removeChannelMessages(current, channel.id))
      if (useChatUiStore.getState().activeChannelId === channel.id) {
        setActiveChannelId(getDefaultChannel(channels)?.id ?? null)
      }
      onClose()
    },
  })
  const close = () => { if (!mutation.isPending) onClose() }

  return (
    <Modal
      opened
      onClose={close}
      title="Удалить канал"
      centered
      closeOnEscape={!mutation.isPending}
      closeOnClickOutside={!mutation.isPending}
      closeButtonProps={{ disabled: mutation.isPending }}
    >
      <form onSubmit={(event) => { event.preventDefault(); if (!mutation.isPending) mutation.mutate() }}>
        <Text>Удалить канал «{channel.name}» и все его сообщения?</Text>
        {mutation.isError && <Alert color="red" mt="sm" role="alert">Не удалось удалить канал. Попробуйте ещё раз.</Alert>}
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={close} disabled={mutation.isPending}>Отмена</Button>
          <Button type="submit" color="red" loading={mutation.isPending}>Удалить</Button>
        </Group>
      </form>
    </Modal>
  )
}
