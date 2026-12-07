import { Button, Container, Paper, PasswordInput, Stack, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'

function LoginPage() {
  const form = useForm({
    initialValues: {
      username: '',
      password: '',
    },
    validate: {
      username: (value) => (value.trim() ? null : 'Введите имя пользователя'),
      password: (value) => (value ? null : 'Введите пароль'),
    },
  })

  return (
    <Container component="main" size="xs" py="xl">
      <Paper withBorder p="xl">
        <Title order={1} size="h2">Вход</Title>
        <form onSubmit={form.onSubmit(() => undefined)}>
          <Stack mt="lg">
            <TextInput
              label="Имя пользователя"
              name="username"
              autoComplete="username"
              required
              {...form.getInputProps('username')}
            />
            <PasswordInput
              label="Пароль"
              name="password"
              autoComplete="current-password"
              required
              {...form.getInputProps('password')}
            />
            <Button type="submit">Войти</Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  )
}

export default LoginPage
