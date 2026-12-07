import { Button, Container, Text, Title } from '@mantine/core'
import { Link } from 'react-router'

function NotFoundPage() {
  return (
    <Container component="main" size="sm" py="xl">
      <Title order={1}>404</Title>
      <Text mt="md">Страница не найдена</Text>
      <Button component={Link} to="/" mt="lg">
        На главную
      </Button>
    </Container>
  )
}

export default NotFoundPage
