import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
//import { AxiosError } from 'axios'
import Customer from '../components/customerView/Customer.tsx'
import customerServiceClient from '../services/customerServiceClient'

vi.mock('../services/customerServiceClient')

const initialCustomerList = [
  {
    id: '1',
    name: 'u1',
    phone: '04123456789',
    email: 'u1@g.com',
    address: '12 U Rd',
    notes: 'Note about customer 1',
  }, {
    id: '2',
    name: 'u2',
    phone: '04123454789',
    email: 'u2@g.com',
    address: '13 U Rd',
    notes: 'u2 customer',
  }, {
    id: '3',
    name: 'u3',
    phone: '04122456789',
    email: 'u3@g.com',
    address: '14 U Rd',
    notes: 'u3',
  }
]

const editedCustomerDetails = { 
  id: '1',
  name: 'a1',
  phone: '04123456709',
  email: 'a1@edited.com',
  address: '34 Edited Rd',
  notes: 'Edited Notes',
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

const renderCustPage = (id) => {
  const queryClient = createTestQueryClient()

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/customers/${id}`]}>
        <Routes>
          <Route path="/customers/:custid" element={<Customer />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )

  return { queryClient }
}

describe('Tests for <Customer /> component', () => {
  beforeEach(() => {
    vi.mocked(customerServiceClient.getCustomers).mockReset()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })
  
  test('Shows customer info correctly for valid customer id', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue(initialCustomerList)
    const { queryClient } = renderCustPage('1')
    
    expect(await screen.findByText('u1')).toBeInTheDocument();
    expect(screen.getByText('Customer ID')).toBeInTheDocument();
    expect(screen.getByText('Phone Number')).toBeInTheDocument();
    expect(screen.getByText('04123456789')).toBeInTheDocument();
    expect(screen.getByText('u1@g.com')).toBeInTheDocument();
    expect(screen.getByText('12 U Rd')).toBeInTheDocument();
    expect(screen.getByText('Note about customer 1')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })
  
  test('Opens and closes customer details edit dialog', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue(initialCustomerList)
    const { queryClient } = renderCustPage('1')
    const user = userEvent.setup()
    
    const openDialogButton = await screen.findByText('Edit Customer Details')
    expect(openDialogButton).toBeInTheDocument();
    await user.click(openDialogButton)

    expect(await screen.findByText('Save Details')).toBeInTheDocument();
    expect(screen.getAllByText('Edit Customer Details')).toHaveLength(2);

    const cancelButton = screen.getByText('Cancel')
    expect(cancelButton).toBeInTheDocument();
    await user.click(cancelButton)

    await waitFor(() => expect(screen.queryByText('Save Details')).not.toBeInTheDocument())

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })

  test('Opens customer details edit dialog and correctly updates details upon form submission', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue(initialCustomerList)
    vi.mocked(customerServiceClient.updateCustomer).mockResolvedValue(editedCustomerDetails)

    const { queryClient } = renderCustPage('1')
    const user = userEvent.setup()
    
    const openDialogButton = await screen.findByText('Edit Customer Details')
    expect(openDialogButton).toBeInTheDocument();
    await user.click(openDialogButton)

    const nameInput = await screen.findByLabelText('Name')
    await user.clear(nameInput)
    await user.type(nameInput, editedCustomerDetails.name)
    const emailInput = screen.getByLabelText('Email')
    await user.clear(emailInput)
    await user.type(emailInput, editedCustomerDetails.email)
    const addressInput = screen.getByLabelText('Address')
    await user.clear(addressInput)
    await user.type(addressInput, editedCustomerDetails.address)
    const phoneInput = screen.getByLabelText('Phone')
    await user.clear(phoneInput)
    await user.type(phoneInput, editedCustomerDetails.phone)
    const notesInput = screen.getByLabelText('Notes')
    await user.clear(notesInput)
    await user.type(notesInput, editedCustomerDetails.notes)

    //screen.debug(undefined, 100000)
    
    const saveDetailsButton = screen.getByText('Save Details')
    expect(saveDetailsButton).toBeInTheDocument();
    await user.click(saveDetailsButton)

    //screen.debug(undefined, 100000)


    //screen.debug()

    expect(await screen.findByText(editedCustomerDetails.name)).toBeInTheDocument();
    expect(screen.getByText(editedCustomerDetails.phone)).toBeInTheDocument();
    expect(screen.getByText(editedCustomerDetails.address)).toBeInTheDocument();
    expect(screen.queryByText('04123456789')).not.toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
    await waitFor(() => expect(customerServiceClient.updateCustomer).toHaveBeenCalled());
    
  })

  test('Shows correct error message for failed details update', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue(initialCustomerList)
    vi.mocked(customerServiceClient.updateCustomer).mockRejectedValue(new Error)
    
    const { queryClient } = renderCustPage('1')
    const user = userEvent.setup()
    
    const openDialogButton = await screen.findByText('Edit Customer Details')
    expect(openDialogButton).toBeInTheDocument();
    await user.click(openDialogButton)

    const nameInput = await screen.findByLabelText('Name')
    await user.type(nameInput, editedCustomerDetails.name)
    const emailInput = screen.getByLabelText('Email')
    await user.type(emailInput, editedCustomerDetails.email)
    const addressInput = screen.getByLabelText('Address')
    await user.type(addressInput, editedCustomerDetails.address)
    
    const saveDetailsButton = screen.getByText('Save Details')
    await user.click(saveDetailsButton)
    expect(await screen.findByText('Form submission error. Please revise form input, or contact system administrator if issues persist')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
    await waitFor(() => expect(customerServiceClient.createNew).not.toHaveBeenCalled());
  })

  test('Shows correct default message for empty customers list', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue([])
    const { queryClient } = renderCustPage('1')
    
    expect(screen.getByText('customer not found')).toBeInTheDocument();
    
    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })

  test('Shows correct default message for unfetched customers list', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockRejectedValue(new Error)
    renderCustPage('1')
    
    expect(screen.getByText('customer not found')).toBeInTheDocument();
  })
  
  test('Shows correct default message for invalid customer id', async () => {
    vi.mocked(customerServiceClient.getCustomers).mockResolvedValue(initialCustomerList)
    const { queryClient } = renderCustPage('t')

    expect(screen.getByText('customer not found')).toBeInTheDocument();

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })
})