import { useState } from 'react'
import { Alert, Button, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import { Link, Navigate, useNavigate } from 'react-router'
import { saveAuthToken, saveAuthUsername, useAuthToken } from '../auth.js'

function LoginPage() {
  const navigate = useNavigate()
  const token = useAuthToken()
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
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

  const handleSubmit = async (values) => {
    setError(null)
    setSubmitting(true)

    try {
      const response = await fetch('/api/v1/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })

      if (!response.ok) {
        setError(response.status === 401
          ? 'Неверные имя пользователя или пароль'
          : 'Не удалось выполнить вход. Попробуйте позже')
        return
      }

      const data = await response.json()
      if (!data.token) throw new Error('В ответе сервера отсутствует токен')

      saveAuthUsername(data.username)
      saveAuthToken(data.token)
      navigate('/', { replace: true })
    } catch {
      setError('Не удалось выполнить вход. Попробуйте позже')
    } finally {
      setSubmitting(false)
    }
  }

  if (token) return <Navigate to="/" replace />

  return (
    <Container component="main" size="xs" py="xl">
      <Paper withBorder p="xl">
        <Title order={1} size="h2">Вход</Title>
        <form onSubmit={form.onSubmit(handleSubmit)}>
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
            {error && <Alert color="red" role="alert">{error}</Alert>}
            <Button type="submit" loading={submitting}>Войти</Button>
            <Text ta="center">Нет аккаунта? <Text component={Link} to="/signup">Зарегистрироваться</Text></Text>
          </Stack>
        </form>
      </Paper>
    </Container>
  )
}

export default LoginPage
