import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
//import { AxiosError } from 'axios'
import CustomerList from '../components/CustomerList.tsx'
import customerServiceClient from '../services/customerServiceClient'

vi.mock('../services/customerServiceClient')

const initialCustomerList = [
  {
    id: 1,
    name: 'u1',
    phone: '04123456789',
    email: 'u1@g.com',
    address: '12 U Rd',
    notes: '',
  }, {
    id: 2,
    name: 'u2',
    phone: '04123454789',
    email: 'u2@g.com',
    address: '13 U Rd',
    notes: 'u2 customer',
  }, {
    id: 3,
    name: 'u3',
    phone: '04122456789',
    email: 'u3@g.com',
    address: '14 U Rd',
    notes: 'u3',
  }
]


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

const renderCustList = () => {
  const queryClient = createTestQueryClient()

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/customers']}>
        <Routes>
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/customers/:id" element={<div>Single customer details page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )

  return { queryClient }
}

describe('Tests for <CustomerList /> component', () => {
  beforeEach(() => {
    vi.mocked(customerServiceClient.getCustomers).mockReset()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })
  
  test('Shows customer info and navigates to singular customer page correctly', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue(initialCustomerList)
    const { queryClient } = renderCustList()
    const user = userEvent.setup()
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(await screen.findByText('u1')).toBeInTheDocument();
    expect(screen.getByText('04123454789')).toBeInTheDocument();
    expect(screen.getByText('u3@g.com')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    const viewCustDetails = screen.getAllByText('View Details')
    expect(viewCustDetails).toHaveLength(3)
    await user.click(viewCustDetails[0])

    expect(screen.getByText('Single customer details page')).toBeInTheDocument();
    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })

  test('Shows correct message for empty customer list', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue([])
    const { queryClient } = renderCustList()
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(await screen.findByText('No customers')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })

  test('Shows correct message for failed request', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockRejectedValue(new Error)
    const { queryClient } = renderCustList()
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(await screen.findByText('no data')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })
})