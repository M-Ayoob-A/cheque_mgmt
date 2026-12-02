import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
//import { AxiosError } from 'axios'
import ChequeList from '../components/ChequeList.tsx'
import chequeServiceClient from '../services/chequeServiceClient.ts'

vi.mock('../services/chequeServiceClient')

const initialChequeList = [
  {
    id: '1',
    number: '123456',
    amount: '3500',
    customer: {
      name: 'Jon Jones',
      id: '11'
    },
    submitted: false,
    agent: 'A1',
    bank: 'CBA',
    branch: 'Auburn',
    issue_date: '2026-11-13T12:00:00Z',
    realisation_date: '2027-01-13T12:00:00Z',
    notes: 'Notes 1'
  }, {
    id: '2',
    number: '123457',
    amount: '3400',
    customer: {
      name: 'Bon Jones',
      id: '12'
    },
    submitted: false,
    agent: 'A2',
    bank: 'CBF',
    branch: 'Bankstown',
    issue_date: '2026-11-24T12:00:00Z',
    realisation_date: '2027-01-24T12:00:00Z',
    notes: 'Notes 2'
  }, {
    id: '3',
    number: '123436',
    amount: '3300',
    customer: {
      name: 'Jon Bones',
      id: '13'
    },
    submitted: true,
    agent: 'A3',
    bank: 'CBH',
    branch: 'Regent',
    issue_date: '2026-10-23T12:00:00Z',
    realisation_date: '2026-12-23T12:00:00Z',
    notes: 'Notes 3'
  }
]

const undoDepositReturn = {
    id: '3',
    number: '123436',
    amount: '3300',
    customer: {
      name: 'Jon Bones',
      id: '13'
    },
    submitted: false,
    agent: 'A3',
    bank: 'CBH',
    branch: 'Regent',
    issue_date: '2026-10-23T12:00:00Z',
    realisation_date: '2026-12-23T12:00:00Z',
    notes: 'Notes 3'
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

const renderChequeList = () => {
  const queryClient = createTestQueryClient()

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/cheques']}>
        <Routes>
          <Route path="/cheques" element={<ChequeList />} />
          <Route path="/cheques/:chequeid" element={<div>Single cheque details page</div>} />
          <Route path="/newcheque" element={<div>Cheque form page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )

  return { queryClient }
}

describe('Tests for <ChequeList /> component', () => {
  beforeEach(() => {
    vi.mocked(chequeServiceClient.getCheques).mockReset()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })
  
  test('Shows cheques info correctly', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)
    const { queryClient } = renderChequeList()
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(await screen.findByText('123456')).toBeInTheDocument();
    expect(screen.getByText('3400')).toBeInTheDocument();
    expect(screen.getByText('2026-12-23')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    const chequesInCustody = screen.getAllByText('In Custody')
    expect(chequesInCustody).toHaveLength(2)
    const depositedCheque = screen.getAllByText('Deposited')
    expect(depositedCheque).toHaveLength(1)

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })

  test('Reverses a cheque deposit and changes UI correspondingly', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)
    vi.mocked(chequeServiceClient.submit).mockResolvedValue(undoDepositReturn)

    const { queryClient } = renderChequeList()
    const user = userEvent.setup()
    
    expect(await screen.findByText('123456')).toBeInTheDocument();

    const undoDepositedChequeButton = screen.getByText('Undo Deposit')
    await user.click(undoDepositedChequeButton)
    await waitFor(() =>
      expect(screen.getAllByText('In Custody')).toHaveLength(3));
    await waitFor(() => expect(chequeServiceClient.submit).toHaveBeenCalled());

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })

  test('Correctly filters according to date input', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)
    const { queryClient } = renderChequeList()
    const user = userEvent.setup()
    
    expect(await screen.findByText('123456')).toBeInTheDocument();

    const startDateInput = screen.getByLabelText('Start Date')
    const endDateInput = screen.getByLabelText('End Date')
    const setDateRangeButton = screen.getByText('Apply date range')
    const clearFilterButton = screen.getByText('Clear filter')

    await user.type(startDateInput, '2027-01-01')
    await user.type(endDateInput, '2027-01-31')
    await user.click(setDateRangeButton)

    await waitFor(() => expect(screen.queryByText('123436')).not.toBeInTheDocument());

    await user.click(clearFilterButton)
    await waitFor(() => expect(screen.getByText('123436')).toBeInTheDocument());
    
    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })

  test('Navigates to single cheque details page', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)
    const { queryClient } = renderChequeList()
    const user = userEvent.setup()
    
    const viewDetailsButtons = await screen.findAllByText('View Details')
    expect(viewDetailsButtons).toHaveLength(3)
    await user.click(viewDetailsButtons[0])
    expect(screen.getByText('Single cheque details page')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })
  
  test('Navigates to cheque creation page', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue([])
    const { queryClient } = renderChequeList()
    const user = userEvent.setup()
    
    expect(await screen.findByText('No cheque data to show')).toBeInTheDocument();
    const chequeCreationButton = screen.getByText('Create New Cheque')
    await user.click(chequeCreationButton)
    expect(screen.getByText('Cheque form page')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })

  test('Shows correct message for empty cheques list', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue([])
    const { queryClient } = renderChequeList()
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(await screen.findByText('No cheque data to show')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })

  test('Shows correct message for failed request', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockRejectedValue(new Error)
    const { queryClient } = renderChequeList()
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(await screen.findByText('no data')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })
})