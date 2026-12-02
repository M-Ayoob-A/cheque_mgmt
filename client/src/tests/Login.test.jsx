import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import Login from '../components/Login.tsx'
import useLoggedInUser from '../zustand/zustand.ts'
import loginServiceClient from '../services/loginServiceClient'

vi.mock('../services/loginServiceClient')

const staffUser = {
  token: 'token',
  username: 'staff',
  name: 'Staff',
  admin: false
}

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    },
    logger: {
      log: () => {},
      warn: () => {},
      error: () => {}
    }
  })

const renderLogin = () => {
  const queryClient = createTestQueryClient()

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<div>Home page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )

  return { queryClient }
}

const fillLoginFormAndSubmit = async (username, password) => {
  const user = userEvent.setup()

  await user.type(screen.getByLabelText(/username/i), username)
  await user.type(screen.getByLabelText(/password/i), password)
  await user.click(screen.getByRole('button', { name: 'Login' }))

  return user
}

describe('Login', () => {
  beforeEach(() => {
    useLoggedInUser.getState().removeUser()
    vi.mocked(loginServiceClient.login).mockReset()
  })

  afterEach(() => {
    useLoggedInUser.getState().removeUser()
    vi.clearAllMocks()
  })

  test('login button submits credentials and logs user in', async () => {
    vi.mocked(loginServiceClient.login).mockResolvedValue(staffUser)
    const { queryClient } = renderLogin()

    await fillLoginFormAndSubmit('staff', 'secret')

    expect(loginServiceClient.login).toHaveBeenCalledWith({
      username: 'staff',
      password: 'secret'
    })
    expect(useLoggedInUser.getState().user).toEqual(staffUser)
    expect(await screen.findByText('Home page')).toBeDefined()
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0)
  })

  test('login button shows error message on 403 response', async () => {
    vi.mocked(loginServiceClient.login).mockRejectedValue(
      new AxiosError(
        'Request failed with status code 403',
        undefined,
        undefined,
        undefined,
        {
          status: 403,
          data: { error: 'invalid username or password' }
        }
      )
    )
    renderLogin()

    await fillLoginFormAndSubmit('staff', 'wrongpassword')

    await waitFor(() => {
      expect(screen.getByText('invalid username or password')).toBeDefined()
    })
    expect(useLoggedInUser.getState().user).toBeNull()
  })

  test('login button leaves user logged out when request fails', async () => {
    vi.mocked(loginServiceClient.login).mockRejectedValue(
      new Error('Network Error')
    )
    const { queryClient } = renderLogin()

    await fillLoginFormAndSubmit('staff', 'secret')

    await waitFor(() => {
      expect(screen.getByText('Network Error')).toBeDefined()
    })
    expect(useLoggedInUser.getState().user).toBeNull()
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0)
  })
})
