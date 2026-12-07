import { Button, Container, Group, Paper, Text } from '@mantine/core'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useAuthStore, useAuthToken } from './auth.js'
import { useChatUiStoreApi } from './chatUiStore.js'

function Header() {
  const { t } = useTranslation()
  const token = useAuthToken()
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const chatUiStore = useChatUiStoreApi()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const handleLogout = () => {
    queryClient.clear()
    chatUiStore.getState().reset()
    clearAuth()
    navigate('/login', { replace: true })
  }

  return (
    <Paper component="header" withBorder radius={0} p="sm">
      <Container size="lg">
        <Group justify="space-between">
          <Text component={Link} to="/" fw={700} size="lg" style={{ textDecoration: 'none' }}>
            {t('common.brand')}
          </Text>
          {token && <Button variant="subtle" onClick={handleLogout}>{t('auth.logout')}</Button>}
        </Group>
      </Container>
    </Paper>
  )
}

export default Header
