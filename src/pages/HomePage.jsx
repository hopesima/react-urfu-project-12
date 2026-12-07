import { Button, Container, Title } from '@mantine/core'
import { Link } from 'react-router'

function HomePage() {
  return (
    <Container component="main" size="sm" py="xl">
      <Title order={1}>Hexlet Chat</Title>
      <Button component={Link} to="/login" mt="lg">
        Войти
      </Button>
    </Container>
  )
}

export default HomePage
