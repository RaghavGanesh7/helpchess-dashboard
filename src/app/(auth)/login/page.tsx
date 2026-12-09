'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Box,
  Button,
  Center,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core'
import { notifications } from '@mantine/notifications'

import { useAuthStore } from '@/stores/useAuthStore'
import type { SessionUser } from '@/types'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const setUser = useAuthStore((s) => s.setUser)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!res.ok) {
        const { error } = await res.json()
        notifications.show({ color: 'red', title: 'Login failed', message: error })
        return
      }

      const { user }: { user: SessionUser } = await res.json()
      setUser(user)

      // Only follow same-origin relative paths to avoid an open redirect
      // (e.g. ?from=https://evil.example or ?from=//evil.example).
      const fromParam = searchParams.get('from')
      const from =
        fromParam && /^\/(?![/\\])/.test(fromParam) ? fromParam : '/tasks'
      router.push(from)
    } catch {
      notifications.show({ color: 'red', title: 'Error', message: 'Something went wrong' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        <TextInput
          label="Email"
          placeholder="admin@hc.internal"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.currentTarget.value)}
          required
          autoFocus
        />
        <PasswordInput
          label="Password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.currentTarget.value)}
          required
        />
        <Button type="submit" fullWidth mt="xs" loading={loading}>
          Sign in
        </Button>
      </Stack>
    </form>
  )
}

export default function LoginPage() {
  return (
    <Center h="100dvh" bg="var(--mantine-color-default-hover)">
      <Box w="100%" maw={400} px="md">
        <Paper shadow="sm" p="xl" radius="lg" withBorder>
          <Stack gap="xs" mb="xl">
            <Title order={2} fw={700}>
              HC Dash
            </Title>
            <Text c="dimmed" size="sm">
              Sign in to your account
            </Text>
          </Stack>
          <Suspense>
            <LoginForm />
          </Suspense>
        </Paper>
      </Box>
    </Center>
  )
}
