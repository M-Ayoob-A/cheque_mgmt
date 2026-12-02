import { describe, test, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import HeaderBar from '../components/HeaderBar.tsx'
import useLoggedInUser from '../zustand/zustand.ts'
import userEvent from '@testing-library/user-event'

const staffUser = {
  token: "token",
  username: "staff",
  name: "Staff",
  admin: false
}

const adminUser = {
  token: "token",
  username: "admin",
  name: "Admin",
  admin: true
}

describe('Tests for <HeaderBar /> component', () => {
  beforeEach(() => {
    useLoggedInUser.getState().removeUser()
  })

  test('renders correctly for staff user', async () => {
    const user = userEvent.setup()

    useLoggedInUser.getState().setUser(staffUser)

    render(
      <MemoryRouter>
        <HeaderBar />
      </MemoryRouter>
    )

    expect(screen.getByText('Axo Trade')).toBeInTheDocument();
    expect(screen.getByText('Cheque-tracking application')).toBeInTheDocument();

    expect(screen.getByText('cheques')).toBeInTheDocument();
    expect(screen.getByText('customers')).toBeInTheDocument();

    const logoutButton = screen.getByText('Logout')
    await user.click(logoutButton)

    expect(useLoggedInUser.getState().user).toBeNull()
  })

  test('renders correctly for admin user', async () => {
    const user = userEvent.setup()

    useLoggedInUser.getState().setUser(adminUser)

    render(
      <MemoryRouter>
        <HeaderBar />
      </MemoryRouter>
    )

    expect(screen.getByText('activity')).toBeInTheDocument();
    expect(screen.getByText('admin')).toBeInTheDocument();

    const logoutButton = screen.getByText('Logout')
    await user.click(logoutButton)

    expect(useLoggedInUser.getState().user).toBeNull()
  })
})
