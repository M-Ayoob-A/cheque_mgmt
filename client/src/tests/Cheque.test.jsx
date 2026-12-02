import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
//import { AxiosError } from 'axios'
import Cheque from '../components/chequeView/Cheque.tsx';
import chequeServiceClient from '../services/chequeServiceClient'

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
    issue_date: '2026-11-13T00:00:00Z',
    realisation_date: '2027-01-13T00:00:00Z',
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
    issue_date: '2026-11-24T00:00:00Z',
    realisation_date: '2027-01-24T00:00:00Z',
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
    issue_date: '2026-10-23T00:00:00Z',
    realisation_date: '2026-12-23T00:00:00Z',
    notes: 'Notes 3'
  }
]

const successfulDateChangeReturn = {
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
  issue_date: '2026-11-13T00:00:00Z',
  realisation_date: '2027-02-13T00:00:00Z',
  notes: 'Notes 1'
}

const successfulDepositReturn = {
    id: '1',
    number: '123456',
    amount: '3500',
    customer: {
      name: 'Jon Jones',
      id: '11'
    },
    submitted: true,
    agent: 'A1',
    bank: 'CBA',
    branch: 'Auburn',
    issue_date: '2026-11-13T00:00:00Z',
    realisation_date: '2027-01-13T00:00:00Z',
    notes: 'Notes 1'
  }

const editedRealDate = '2027-02-13'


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

const renderChequePage = (id) => {
  const queryClient = createTestQueryClient()

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/cheques/${id}`]}>
        <Routes>
          <Route path="/cheques/:chequeid" element={<Cheque />} />
          <Route path="/customers/:custid" element={<div>Single customer details page</div>} />
          <Route path="/" element={<div>Home page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )

  return { queryClient }
}

describe('Tests for <Cheque /> component', () => {
  beforeEach(() => {
    vi.mocked(chequeServiceClient.getCheques).mockReset()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })
  
  test('Shows cheque info correctly for valid cheque id', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)
    const { queryClient } = renderChequePage('1')

    expect(await screen.findByText('Cheque from Jon Jones')).toBeInTheDocument();
    expect(screen.getByText('Cheque No.')).toBeInTheDocument();
    expect(screen.getByText('Amount')).toBeInTheDocument();
    expect(screen.getByText('123456')).toBeInTheDocument();
    expect(screen.getByText('3500')).toBeInTheDocument();
    expect(screen.getByText('Pending submission')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })
  
  test('Opens and closes realisation date edit dialog', async () => {    
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)

    const { queryClient } = renderChequePage('1')
    const user = userEvent.setup()

    expect(await screen.queryByText('Please enter the new realisation date')).not.toBeInTheDocument();
    
    const openDialogButton = await screen.findByText('Change Realisation Date')
    expect(openDialogButton).toBeInTheDocument();
    await user.click(openDialogButton)

    expect(await screen.findByText('Please enter the new realisation date')).toBeInTheDocument();
    expect(screen.getByText('Confirm New Date')).toBeInTheDocument();
  
    const cancelButton = screen.getByText('Cancel')
    expect(cancelButton).toBeInTheDocument();
    await user.click(cancelButton)

    await waitFor(() => expect(screen.queryByText('Please enter the new realisation date')).not.toBeInTheDocument())

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })

  test('Opens realisation date edit dialog and correctly updates date upon successful form submission', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)
    vi.mocked(chequeServiceClient.changeRealDate).mockResolvedValue(successfulDateChangeReturn)

    const { queryClient } = renderChequePage('1')
    const user = userEvent.setup()

    expect(await screen.queryByText('Please enter the new realisation date')).not.toBeInTheDocument();

    const openDialogButton = await screen.findByText('Change Realisation Date')
    expect(openDialogButton).toBeInTheDocument();
    await user.click(openDialogButton)

    const dateInput = await screen.findByLabelText('New Realisation Date', { exact: false })
    await user.type(dateInput, editedRealDate)
    
    const saveDateButton = screen.getByText('Confirm New Date')
    await user.click(saveDateButton)

    await waitFor(() => expect(screen.queryByText('Please enter the new realisation date')).not.toBeInTheDocument())
    expect(screen.getByText(editedRealDate)).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
    await waitFor(() => expect(chequeServiceClient.changeRealDate).toHaveBeenCalled());
  })

  test('Shows correct error message for failed realisation date update', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)
    vi.mocked(chequeServiceClient.changeRealDate).mockRejectedValue(new Error)
    
    const { queryClient } = renderChequePage('1')
    const user = userEvent.setup()
    
    const openDialogButton = await screen.findByText('Change Realisation Date')
    expect(openDialogButton).toBeInTheDocument();
    await user.click(openDialogButton)

    const dateInput = await screen.findByLabelText('New Realisation Date', { exact: false })
    expect(dateInput).toBeInTheDocument();
    await user.type(dateInput, editedRealDate)
    
    const saveDateButton = screen.getByText('Confirm New Date')
    expect(saveDateButton).toBeInTheDocument();
    await user.click(saveDateButton)

    await waitFor(() => expect(screen.getByText('Form submission error. Please revise input and try again, or contact IT.')).toBeInTheDocument());

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)

    await waitFor(() => expect(chequeServiceClient.changeRealDate).toHaveBeenCalled());    
  })
  
  test('Navigates to customer details page', async () => {    
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)
    
    const { queryClient } = renderChequePage('1')
    const user = userEvent.setup()
    
    const customerDetailsButton = await screen.findByText('View Customer Details')
    expect(customerDetailsButton).toBeInTheDocument();
    await user.click(customerDetailsButton)

    expect(await screen.findByText('Single customer details page')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })
  
  test('Submits cheque and reflects submission status change ', async () => {    
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)
    vi.mocked(chequeServiceClient.submit).mockResolvedValue(successfulDepositReturn)

    renderChequePage('1')
    const user = userEvent.setup()
    
    const depositButton = await screen.findByText('Deposit')
    expect(depositButton).toBeInTheDocument();
    await user.click(depositButton)

    expect(await screen.findByText('Undo Deposit')).toBeInTheDocument();
  })

  test('Shows correct error message for failed submission update ', async () => {    
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)
    vi.mocked(chequeServiceClient.submit).mockRejectedValue(new Error)

    renderChequePage('1')
    const user = userEvent.setup()
    
    const depositButton = await screen.findByText('Deposit')
    expect(depositButton).toBeInTheDocument();
    await user.click(depositButton)

    expect(await screen.findByText('Encountered an error when attempting to deposit the cheque')).toBeInTheDocument();
    await waitFor(() => expect(chequeServiceClient.submit).toHaveBeenCalled());
  })

  test('Deletes cheque and navigates to home page', async () => {    
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)
    vi.mocked(chequeServiceClient.deleteCheque).mockResolvedValue()

    renderChequePage('1')
    const user = userEvent.setup()
    
    const deleteButton = await screen.findByText('Delete Cheque Record')
    expect(deleteButton).toBeInTheDocument();
    await user.click(deleteButton)

    expect(await screen.findByText('Home page')).toBeInTheDocument();
    await waitFor(() => expect(chequeServiceClient.deleteCheque).toHaveBeenCalled());
  })

  test('Shows correct error message for failed deletion ', async () => {    
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)
    vi.mocked(chequeServiceClient.deleteCheque).mockRejectedValue(new Error)

    renderChequePage('1')
    const user = userEvent.setup()
    
    const deleteButton = await screen.findByText('Delete Cheque Record')
    expect(deleteButton).toBeInTheDocument();
    await user.click(deleteButton)

    expect(await screen.findByText('Encountered an error when attempting to delete the cheque')).toBeInTheDocument();
    await waitFor(() => expect(chequeServiceClient.deleteCheque).toHaveBeenCalled());
  })

  test('Shows correct default message for empty cheques list', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue([])
    renderChequePage('1')
    
    expect(screen.getByText('Cheque not found')).toBeInTheDocument();
  })

  test('Shows correct default message for unfetched cheques list', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockRejectedValue(new Error)
    const { queryClient } = renderChequePage('1')
    
    expect(screen.getByText('Cheque not found')).toBeInTheDocument();
    
    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })
  
  test('Shows correct default message for invalid cheque id', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue(initialChequeList)
    const { queryClient } = renderChequePage('t')

    expect(screen.getByText('Cheque not found')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })
})