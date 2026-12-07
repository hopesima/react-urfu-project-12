import { Alert, Button, Container, Stack } from '@mantine/core'
import { useTranslation } from 'react-i18next'

function AppErrorFallback() {
  const { t } = useTranslation()

  return (
    <Container component="main" size="sm" py="xl">
      <Stack>
        <Alert color="red" role="alert">{t('errors.unexpected')}</Alert>
        <Button onClick={() => window.location.reload()}>{t('errors.reload')}</Button>
      </Stack>
    </Container>
  )
}

export default AppErrorFallback
