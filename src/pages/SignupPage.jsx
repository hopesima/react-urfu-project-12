import { useState } from 'react'
import { Alert, Button, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { hasLength, useForm } from '@mantine/form'
import { Link, Navigate, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useAuthStore, useAuthToken } from '../auth.js'
import { reportError } from '../monitoring.js'

function SignupPage() {
  const { t } = useTranslation()
  const usernameLength = hasLength({ min: 3, max: 20 }, t('auth.signup.usernameLength'))
  const passwordLength = hasLength({ min: 6 }, t('auth.signup.passwordLength'))
  const navigate = useNavigate()
  const token = useAuthToken()
  const saveAuth = useAuthStore((state) => state.saveAuth)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const form = useForm({
    initialValues: {
      username: '',
      password: '',
      confirmPassword: '',
    },
    validate: {
      username: (value) => (value.trim() ? usernameLength(value.trim()) : t('auth.usernameRequired')),
      password: (value) => (value ? passwordLength(value) : t('auth.passwordRequired')),
      confirmPassword: (value, values) => {
        if (!value) return t('auth.signup.confirmRequired')
        return value === values.password ? null : t('auth.signup.passwordsMismatch')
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
        form.setFieldError('username', t('auth.signup.usernameTaken'))
        return
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const data = await response.json()
      if (!data.token) throw new Error(t('auth.missingToken'))

      saveAuth(data)
      navigate('/', { replace: true })
    } catch (requestError) {
      reportError(requestError)
      setError(t('auth.signup.error'))
    } finally {
      setSubmitting(false)
    }
  }

  if (token) return <Navigate to="/" replace />

  return (
    <Container component="main" size="xs" py="xl">
      <Paper withBorder p="xl">
        <Title order={1} size="h2">{t('auth.signup.title')}</Title>
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack mt="lg">
            <TextInput
              label={t('auth.username')}
              name="username"
              autoComplete="username"
              {...form.getInputProps('username')}
            />
            <PasswordInput
              label={t('auth.password')}
              aria-label={t('auth.password')}
              placeholder={t('auth.signup.passwordPlaceholder')}
              name="password"
              autoComplete="new-password"
              {...form.getInputProps('password')}
            />
            <PasswordInput
              label={t('auth.signup.confirmPassword')}
              aria-label={t('auth.signup.confirmPassword')}
              name="confirmPassword"
              autoComplete="new-password"
              {...form.getInputProps('confirmPassword')}
            />
            {error && <Alert color="red" role="alert">{error}</Alert>}
            <Button type="submit" loading={submitting}>{t('auth.signup.submit')}</Button>
            <Text ta="center">{t('auth.signup.hasAccount')} <Text component={Link} to="/login">{t('auth.signup.loginLink')}</Text></Text>
          </Stack>
        </form>
      </Paper>
    </Container>
  )
}

export default SignupPage
