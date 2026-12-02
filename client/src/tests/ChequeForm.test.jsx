import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
//import { AxiosError } from 'axios'
import ChequeForm from '../components/ChequeForm.tsx'
import chequeServiceClient from '../services/chequeServiceClient.ts'
import customerServiceClient from '../services/customerServiceClient.ts'


vi.mock('../services/chequeServiceClient')
vi.mock('../services/customerServiceClient')

const customerList = [
  {
    id: '1',
    name: 'u1',
    phone: '04123456789',
    email: 'u1@g.com',
    address: '12 U Rd',
    notes: '',
  }, {
    id: '2',
    name: 'u2',
    phone: '04123454789',
    email: 'u2@g.com',
    address: '13 U Rd',
    notes: 'u2 customer',
  }, {
    id: '3',
    name: 'u23',
    phone: '04122456789',
    email: 'u3@g.com',
    address: '14 U Rd',
    notes: 'u3',
  }
]

const newChequeDetails = {
  number: '764859',
  amount: "3500",
  customer: '1',
  agent: 'Neil Hickinson',
  bank: 'DRB',
  branch: 'Forresby',
  issue_date: '2026-11-23',
  realisation_date: '2027-01-23',
  notes: 'Important transaction'
}

const newCustomerDetails = {
  id: '4',
  name: 'Brent Jacobs',
  phone: '0405782367',
  email: 'bjacobs@gmail.com',
  address: '98 Heverty Rd, Ploughton',
  notes: 'Potential to continue'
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

const renderChequeForm = () => {
  const queryClient = createTestQueryClient()

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/newcheque']}>
        <Routes>
          <Route path="/newcheque" element={<ChequeForm />} />
          <Route path="/" element={<div>Home page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )

  return { queryClient }
}

describe('Tests for <ChequeForm /> component', () => {
  beforeEach(() => {
    vi.mocked(chequeServiceClient.getCheques).mockReset()
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue([])
  })

  afterEach(() => {
    vi.clearAllMocks()
  })
  
  test('Shows correct input fields and data for returning customers', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue(customerList)
    const { queryClient } = renderChequeForm()
    const user = userEvent.setup()
    
    expect(screen.getByLabelText('Cheque Number', { exact: false })).toBeInTheDocument();
    expect(screen.getByLabelText('Bank *', { exact: false })).toBeInTheDocument();
    expect(screen.getByLabelText('Bank Branch', { exact: false })).toBeInTheDocument();
    expect(screen.getByLabelText('Amount', { exact: false })).toBeInTheDocument();
    expect(screen.getByLabelText('Issue Date', { exact: false })).toBeInTheDocument();
    expect(screen.getByLabelText('Realisation Date', { exact: false })).toBeInTheDocument();
    expect(screen.getByLabelText('Agent', { exact: false })).toBeInTheDocument();
    expect(screen.getByLabelText('Notes', { exact: false })).toBeInTheDocument();

    const customerSelectInput = screen.getByLabelText('Choose a customer', { exact: false })
    expect(customerSelectInput).toBeInTheDocument();
    await user.click(customerSelectInput)
    expect(screen.getByText('u1')).toBeInTheDocument();
    expect(screen.getByText('u2')).toBeInTheDocument();
    expect(screen.getByText('04122456789')).toBeInTheDocument();

    const switchToggle = screen.getByRole('switch');
    expect(switchToggle).toBeInTheDocument();
    await user.click(switchToggle)

    expect(screen.getByLabelText('Name', { exact: false })).toBeInTheDocument();
    expect(screen.getByLabelText('Phone', { exact: false })).toBeInTheDocument();
    expect(screen.getByLabelText('Email', { exact: false })).toBeInTheDocument();
    expect(screen.getByLabelText('Address', { exact: false })).toBeInTheDocument();
    expect(screen.getByLabelText('Customer Notes', { exact: false })).toBeInTheDocument();

    // It's only 2 since the useCheques hook is called to extract the addCheque function
    expect(queryClient.getQueryCache().getAll()).toHaveLength(2)

  })

  test('Allows form submission for a returning customer', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue(customerList)
    renderChequeForm()
    const user = userEvent.setup()
    
    const customerSelectInput = screen.getByLabelText('Choose a customer', { exact: false })
    await user.click(customerSelectInput)
    const firstUser = screen.getByText('u1')
    await user.click(firstUser)

    const chequeNumberInput = screen.getByLabelText('Cheque Number', { exact: false });
    await user.type(chequeNumberInput, newChequeDetails.number)
    const bankInput = screen.getByLabelText('Bank *', { exact: false });
    await user.type(bankInput, newChequeDetails.bank)
    const bankBranchInput = screen.getByLabelText('Bank Branch', { exact: false });
    await user.type(bankBranchInput, newChequeDetails.branch)
    const amountInput = screen.getByLabelText('Amount', { exact: false });
    await user.type(amountInput, newChequeDetails.amount)
    const issueDateInput = screen.getByLabelText('Issue Date', { exact: false });
    await user.type(issueDateInput, newChequeDetails.issue_date)
    const realisationDateInput = screen.getByLabelText('Realisation Date', { exact: false });
    await user.type(realisationDateInput, newChequeDetails.realisation_date)
    const agentInput = screen.getByLabelText('Agent', { exact: false });
    await user.type(agentInput, newChequeDetails.agent)
    const notesInput = screen.getByLabelText('Notes', { exact: false });
    await user.type(notesInput, newChequeDetails.notes)

    const createNewChequeButton = screen.getByText('Create')
    await user.click(createNewChequeButton)
    await waitFor(() =>
      expect(screen.getByText('Home page')).toBeInTheDocument());
    await waitFor(() => expect(chequeServiceClient.createNew).toHaveBeenCalled());
    await waitFor(() => expect(customerServiceClient.createNew).not.toHaveBeenCalled());
  })

  test('Allows form submission for a new customer', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue(customerList)
    vi.mocked(customerServiceClient.createNew).mockResolvedValue(newCustomerDetails)
    renderChequeForm()
    const user = userEvent.setup()
    
    const switchToggle = screen.getByRole('switch');
    expect(switchToggle).toBeInTheDocument();
    await user.click(switchToggle)

    const customerNameInput = screen.getByLabelText('Name', { exact: false });
    await user.type(customerNameInput, newCustomerDetails.name)
    const customerPhoneInput = screen.getByLabelText('Phone', { exact: false });
    await user.type(customerPhoneInput, newCustomerDetails.phone)
    const customerEmailInput = screen.getByLabelText('Email', { exact: false });
    await user.type(customerEmailInput, newCustomerDetails.email)
    const customerAddressInput = screen.getByLabelText('Address', { exact: false });
    await user.type(customerAddressInput, newCustomerDetails.address)
    const customerNotesInput = screen.getByLabelText('Customer Notes', { exact: false });
    await user.type(customerNotesInput, newCustomerDetails.notes)

    const chequeNumberInput = screen.getByLabelText('Cheque Number', { exact: false });
    await user.type(chequeNumberInput, newChequeDetails.number)
    const bankInput = screen.getByLabelText('Bank *', { exact: false });
    await user.type(bankInput, newChequeDetails.bank)
    const bankBranchInput = screen.getByLabelText('Bank Branch', { exact: false });
    await user.type(bankBranchInput, newChequeDetails.branch)
    const amountInput = screen.getByLabelText('Amount', { exact: false });
    await user.type(amountInput, newChequeDetails.amount)
    const issueDateInput = screen.getByLabelText('Issue Date', { exact: false });
    await user.type(issueDateInput, newChequeDetails.issue_date)
    const realisationDateInput = screen.getByLabelText('Realisation Date', { exact: false });
    await user.type(realisationDateInput, newChequeDetails.realisation_date)
    const agentInput = screen.getByLabelText('Agent', { exact: false });
    await user.type(agentInput, newChequeDetails.agent)
    const notesInput = screen.getByLabelText('Cheque Notes', { exact: false });
    await user.type(notesInput, newChequeDetails.notes)

    const createNewChequeButton = screen.getByText('Create')
    await user.click(createNewChequeButton)
    await waitFor(() =>
      expect(screen.getByText('Home page')).toBeInTheDocument());
    await waitFor(() => expect(chequeServiceClient.createNew).toHaveBeenCalled());
  })

  test('Shows correct message in the customer select field upon absence of customers', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue([])
    renderChequeForm()
    const user = userEvent.setup()
    
    const customerSelectInput = screen.getByLabelText('Choose a customer', { exact: false })
    await user.click(customerSelectInput)
    expect(await screen.findByText('No matching customers')).toBeInTheDocument();
  })

  test('Correctly matches returning customer names upon input into the customer select box', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue(customerList)
    renderChequeForm()
    const user = userEvent.setup()
    
    const customerSelectInput = screen.getByLabelText('Choose a customer', { exact: false })
    await user.type(customerSelectInput, 'u')
    expect(screen.getByText('u1')).toBeInTheDocument();
    await user.type(customerSelectInput, '2')
    expect(screen.queryByText('u1')).not.toBeInTheDocument();
    expect(screen.queryByText('04123454789')).toBeInTheDocument();
    await user.type(customerSelectInput, '3')
    expect(screen.getByText('04122456789')).toBeInTheDocument();
    expect(screen.queryByText('04123454789')).not.toBeInTheDocument();
    expect(screen.queryByText('u1')).not.toBeInTheDocument();
    await user.clear(customerSelectInput)
    await user.type(customerSelectInput, 'a')
    expect(screen.getByText('No matching customers')).toBeInTheDocument();
  })

  test('Navigates to home page when the "cancel" button is pressed', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue([])
    const { queryClient } = renderChequeForm()
    const user = userEvent.setup()
    
    const cancelButton = await screen.findByText('Cancel')
    await user.click(cancelButton)
    expect(screen.getByText('Home page')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(2)
  })
  

  test('Shows correct error message for invalid cheque input', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue(customerList)
    renderChequeForm()
    const user = userEvent.setup()

    const customerSelectInput = screen.getByLabelText('Choose a customer', { exact: false })
    await user.click(customerSelectInput)
    const firstUser = screen.getByText('u1')
    await user.click(firstUser)
    
    const bankInput = screen.getByLabelText('Bank *', { exact: false });
    await user.type(bankInput, newChequeDetails.bank)
    const bankBranchInput = screen.getByLabelText('Bank Branch', { exact: false });
    await user.type(bankBranchInput, newChequeDetails.branch)
    const amountInput = screen.getByLabelText('Amount', { exact: false });
    await user.type(amountInput, newChequeDetails.amount)
    const issueDateInput = screen.getByLabelText('Issue Date', { exact: false });
    await user.type(issueDateInput, newChequeDetails.issue_date)
    const realisationDateInput = screen.getByLabelText('Realisation Date', { exact: false });
    await user.type(realisationDateInput, newChequeDetails.realisation_date)
    const agentInput = screen.getByLabelText('Agent', { exact: false });
    await user.type(agentInput, newChequeDetails.agent)
    const notesInput = screen.getByLabelText('Notes', { exact: false });
    await user.type(notesInput, newChequeDetails.notes)

    const createNewChequeButton = screen.getByText('Create')
    
    // Cheque number error #1: > 6 chars 
    const chequeNumberInput = screen.getByLabelText('Cheque Number', { exact: false });
    await user.type(chequeNumberInput, newChequeDetails.number + '12')
    await user.click(createNewChequeButton)
    await waitFor(() => expect(screen.getByText('Please enter a valid 6-digit cheque number', { exact: false })).toBeInTheDocument());
    await user.clear(chequeNumberInput)
    await user.type(chequeNumberInput, newChequeDetails.number)


    // Cheque amount errors: negative amount
    await user.clear(amountInput)
    await user.type(amountInput, `${newChequeDetails.amount}{Home}-`)
    await user.click(createNewChequeButton)
    await waitFor(() => expect(screen.getByText('Please enter a valid due amount', { exact: false })).toBeInTheDocument());
    await user.clear(amountInput)
    await user.type(amountInput, newChequeDetails.amount)
    
    // Cheque number error #2: non-numeric chars
    await user.clear(chequeNumberInput)
    await user.type(chequeNumberInput, '1abcd2')
    await user.click(createNewChequeButton)
    await waitFor(() => expect(screen.getByText('Please enter a valid 6-digit cheque number', { exact: false })).toBeInTheDocument());
    await user.clear(chequeNumberInput)
    await user.type(chequeNumberInput, newChequeDetails.number)

    // Cheque dates error: issue date precedes realisation date
    await user.clear(realisationDateInput)
    await user.clear(issueDateInput)
    await user.type(realisationDateInput, '2026-10-11')
    await user.type(issueDateInput, '2026-12-11')
    await user.click(createNewChequeButton)
    await waitFor(() => expect(screen.getByText('Issue date must precede Realisation Date, and both must be defined', { exact: false })).toBeInTheDocument());
    
    await waitFor(() => expect(chequeServiceClient.createNew).not.toHaveBeenCalled());
  })

  /////////////////////////////// COME BACK TO THIS ////////////////////////////////
  // See Claude convo 19/11/26 ~9pm, and look at chequeform lines 53-61
  /*
  test('Shows correct error message when required input is not entered', async () => {
    vi.mocked(chequeServiceClient.getCheques).mockResolvedValue([])
    const { queryClient } = renderChequeForm()
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(await screen.findByText('No cheque data to show')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })*/

  test('Shows correct message for failed creation requests, for both cheque and customer', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue(customerList)
    vi.mocked(customerServiceClient.createNew).mockRejectedValue(new Error('Customer record could not be created'))
    vi.mocked(chequeServiceClient.createNew).mockRejectedValue(new Error('Cheque could not be created'))

    renderChequeForm()
    
    const user = userEvent.setup()
    
    const chequeNumberInput = screen.getByLabelText('Cheque Number', { exact: false });
    await user.type(chequeNumberInput, newChequeDetails.number)
    const bankInput = screen.getByLabelText('Bank *', { exact: false });
    await user.type(bankInput, newChequeDetails.bank)
    const bankBranchInput = screen.getByLabelText('Bank Branch', { exact: false });
    await user.type(bankBranchInput, newChequeDetails.branch)
    const amountInput = screen.getByLabelText('Amount', { exact: false });
    await user.type(amountInput, newChequeDetails.amount)
    const issueDateInput = screen.getByLabelText('Issue Date', { exact: false });
    await user.type(issueDateInput, newChequeDetails.issue_date)
    const realisationDateInput = screen.getByLabelText('Realisation Date', { exact: false });
    await user.type(realisationDateInput, newChequeDetails.realisation_date)
    const agentInput = screen.getByLabelText('Agent', { exact: false });
    await user.type(agentInput, newChequeDetails.agent)
    const notesInput = screen.getByLabelText('Notes', { exact: false });
    await user.type(notesInput, newChequeDetails.notes)

    const customerSelectInput = screen.getByLabelText('Choose a customer', { exact: false })
    await user.click(customerSelectInput)
    const firstUser = screen.getByText('u1')
    await user.click(firstUser)

    const createNewChequeButton = screen.getByText('Create')
    await user.click(createNewChequeButton)
    await waitFor(() => expect(screen.getByText('Cheque form submission error: Cheque could not be created')).toBeInTheDocument());

    const switchToggle = screen.getByRole('switch')
    expect(switchToggle).toBeInTheDocument();
    await user.click(switchToggle)

    const customerNameInput = screen.getByLabelText('Name', { exact: false });
    await user.type(customerNameInput, newCustomerDetails.name)
    const customerPhoneInput = screen.getByLabelText('Phone', { exact: false });
    await user.type(customerPhoneInput, newCustomerDetails.phone)
    const customerEmailInput = screen.getByLabelText('Email', { exact: false });
    await user.type(customerEmailInput, newCustomerDetails.email)
    const customerAddressInput = screen.getByLabelText('Address', { exact: false });
    await user.type(customerAddressInput, newCustomerDetails.address)
    const customerNotesInput = screen.getByLabelText('Customer Notes', { exact: false });
    await user.type(customerNotesInput, newCustomerDetails.notes)

    await user.click(createNewChequeButton)
    await waitFor(() => expect(screen.getByText('Cheque form submission error: Customer record could not be created')).toBeInTheDocument());

    await waitFor(() => expect(customerServiceClient.createNew).toHaveBeenCalled());
    await waitFor(() => expect(chequeServiceClient.createNew).toHaveBeenCalled());
  })
})