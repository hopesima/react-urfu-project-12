import { useState } from 'react'
import { Alert, Button, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import { Link, Navigate, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { saveAuthToken, saveAuthUsername, useAuthToken } from '../auth.js'
import { reportError } from '../monitoring.js'

function LoginPage() {
  const { t } = useTranslation()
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
      username: (value) => (value.trim() ? null : t('auth.usernameRequired')),
      password: (value) => (value ? null : t('auth.passwordRequired')),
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
          ? t('auth.login.invalidCredentials')
          : t('auth.login.error'))
        return
      }

      const data = await response.json()
      if (!data.token) throw new Error(t('auth.missingToken'))

      saveAuthUsername(data.username)
      saveAuthToken(data.token)
      navigate('/', { replace: true })
    } catch (requestError) {
      reportError(requestError)
      setError(t('auth.login.error'))
    } finally {
      setSubmitting(false)
    }
  }

  if (token) return <Navigate to="/" replace />

  return (
    <Container component="main" size="xs" py="xl">
      <Paper withBorder p="xl">
        <Title order={1} size="h2">{t('auth.login.title')}</Title>
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack mt="lg">
            <TextInput
              label={t('auth.username')}
              name="username"
              autoComplete="username"
              required
              {...form.getInputProps('username')}
            />
            <PasswordInput
              label={t('auth.password')}
              name="password"
              autoComplete="current-password"
              required
              {...form.getInputProps('password')}
            />
            {error && <Alert color="red" role="alert">{error}</Alert>}
            <Button type="submit" loading={submitting}>{t('auth.login.submit')}</Button>
            <Text ta="center">{t('auth.login.noAccount')} <Text component={Link} to="/signup">{t('auth.login.signupLink')}</Text></Text>
          </Stack>
        </form>
      </Paper>
    </Container>
  )
}

export default LoginPage
