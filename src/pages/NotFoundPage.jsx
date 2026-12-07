import { Button, Container, Text, Title } from '@mantine/core'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'

function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <Container component="main" size="sm" py="xl">
      <Title order={1}>{t('notFound.title')}</Title>
      <Text mt="md">{t('notFound.message')}</Text>
      <Button component={Link} to="/" mt="lg">
        {t('notFound.home')}
      </Button>
    </Container>
  )
}

export default NotFoundPage
