import { Box, Notification, Stack } from '@mantine/core'
import useNotificationStore, { notifications } from './notifications.js'

function Notifications() {
  const items = useNotificationStore((state) => state.items)

  if (items.length === 0) return null

  return (
    <Box style={{ position: 'fixed', top: 16, right: 16, width: 'min(360px, calc(100vw - 32px))', zIndex: 10000 }}>
      <Stack gap="sm">
        {items.map((item) => (
          <Notification
            key={item.id}
            color={item.color}
            role={item.color === 'red' ? 'alert' : 'status'}
            onClose={() => notifications.hide(item.id)}
            withBorder
          >
            {item.message}
          </Notification>
        ))}
      </Stack>
    </Box>
  )
}

export default Notifications
