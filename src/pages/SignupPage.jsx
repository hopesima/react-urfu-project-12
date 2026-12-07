import { useState } from 'react'
import { Alert, Button, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { hasLength, useForm } from '@mantine/form'
import { Link, Navigate, useNavigate } from 'react-router'
import { saveAuthToken, saveAuthUsername, useAuthToken } from '../auth.js'

const usernameLength = hasLength({ min: 3, max: 20 }, 'Имя пользователя должно содержать от 3 до 20 символов')
const passwordLength = hasLength({ min: 6 }, 'Пароль должен содержать не менее 6 символов')

function SignupPage() {
  const navigate = useNavigate()
  const token = useAuthToken()
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const form = useForm({
    initialValues: {
      username: '',
      password: '',
      confirmPassword: '',
    },
    validate: {
      username: (value) => (value.trim() ? usernameLength(value.trim()) : 'Введите имя пользователя'),
      password: (value) => (value ? passwordLength(value) : 'Введите пароль'),
      confirmPassword: (value, values) => {
        if (!value) return 'Подтвердите пароль'
        return value === values.password ? null : 'Пароли не совпадают'
      },
    },
  })

  const handleSubmit = async ({ username, password }) => {
    setError(null)
    setSubmitting(true)

    try {
      const response = await fetch('/api/v1/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      })

      if (response.status === 409) {
        form.setFieldError('username', 'Пользователь с таким именем уже существует')
        return
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const data = await response.json()
      if (!data.token) throw new Error('В ответе сервера отсутствует токен')

      saveAuthUsername(data.username)
      saveAuthToken(data.token)
      navigate('/', { replace: true })
    } catch {
      setError('Не удалось зарегистрироваться. Попробуйте позже')
    } finally {
      setSubmitting(false)
    }
  }

  if (token) return <Navigate to="/" replace />

  return (
    <Container component="main" size="xs" py="xl">
      <Paper withBorder p="xl">
        <Title order={1} size="h2">Регистрация</Title>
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
              autoComplete="new-password"
              required
              {...form.getInputProps('password')}
            />
            <PasswordInput
              label="Подтверждение пароля"
              name="confirmPassword"
              autoComplete="new-password"
              required
              {...form.getInputProps('confirmPassword')}
            />
            {error && <Alert color="red" role="alert">{error}</Alert>}
            <Button type="submit" loading={submitting}>Зарегистрироваться</Button>
            <Text ta="center">Уже есть аккаунт? <Text component={Link} to="/login">Войти</Text></Text>
          </Stack>
        </form>
      </Paper>
    </Container>
  )
}

export default SignupPage
