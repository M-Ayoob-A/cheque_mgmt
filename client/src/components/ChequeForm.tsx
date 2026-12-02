import { useNavigate } from 'react-router';
import { useState } from 'react';
import { useCheques } from '../hooks/useCheques.ts';
import { useCustomers } from '../hooks/useCustomers.ts';

import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import {
  Alert,
  Autocomplete,
  Box,
  Container,
  FormControlLabel,
  Switch,
} from '@mui/material';

const ChequeForm = () => {
  // new/returning customer
  const [newCustomer, setNewCustomer] = useState(false);

  // customer details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  // cheque details
  const [bank, setBank] = useState('');
  const [amount, setAmount] = useState(0);
  const [realDate, setRealDate] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [agent, setAgent] = useState('');
  const [branch, setBranch] = useState('');
  const [number, setNumber] = useState('');
  const [notes, setNotes] = useState('');

  const [errMsg, setErrMsg] = useState('');

  const navigate = useNavigate();

  const { addCheque } = useCheques();
  const { customers, addCustomer } = useCustomers();

  const notify = (msg: string) => {
    setErrMsg(msg);
    setTimeout(() => {
      setErrMsg('');
    }, 4500);
  };

  /*
  const handleMissingFields = (els: HTMLFormControlsCollection) => {
    let missingFields = []
    Array.from(els).forEach((el) => {
      if (el instanceof HTMLInputElement && !el.validity.valid) {
        // set custom error state from el.validationMessage / el.validity
        el.
      }
    })
  }*/

  const numberRegex = /^\d{6}$/;

  const checkChequeDetails = () => {
    if (amount <= 0) {
      notify('Please enter a valid due amount');
      throw new Error('Please enter a valid due amount');
      return false;
    } else if (!numberRegex.test(number)) {
      notify('Please enter a valid 6-digit cheque number');
      throw new Error('Please enter a valid 6-digit cheque number');
      return false;
    }
    
    const issue = new Date(issueDate)
    const real = new Date(realDate)
    
    if (isNaN(issue.getTime()) || isNaN(real.getTime()) || real.getTime() < issue.getTime()) {
      notify('Issue date must precede Realisation Date, and both must be defined');
      throw new Error('Issue date must precede Realisation Date, and both must be defined');
      return false;
    }

    return true;
  };

  const addChequeForReturningCustomer = async () => {
    const selectedCustomer = customers?.find((c) => c.name === customerName);
    if (!selectedCustomer)
      throw new Error('Could not find the specified customer');

    if (!checkChequeDetails()) return;

    await addCheque({
      customer: selectedCustomer.id,
      bank: bank,
      amount: amount,
      realisation_date: realDate,
      issue_date: issueDate,
      agent: agent,
      branch: branch,
      number: number,
      notes: notes,
    });
  };

  const addChequeForNewCustomer = async () => {
    if (!checkChequeDetails()) return;
  
    const TSQnewCustomer = await addCustomer({
      name: customerName,
      phone: customerPhone,
      email: customerEmail,
      address: customerAddress,
      notes: customerNotes,
    });

    await addCheque({
      customer: TSQnewCustomer.id,
      bank: bank,
      amount: amount,
      realisation_date: realDate,
      issue_date: issueDate,
      agent: agent,
      branch: branch,
      number: number,
      notes: notes,
    });
  };

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    //event.currentTarget.elements
    try {
      if (newCustomer) await addChequeForNewCustomer();
      else await addChequeForReturningCustomer();
      navigate('/');
    } catch (error) {
      if (error instanceof Error) {
        notify('Cheque form submission error: ' + error.message);
      } else {
        notify('Cheque form submission error: ' + error);
      }
    }
  };

  return (
    <Container>
      <Box style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <Typography variant="h5">Create a new Cheque</Typography>

        {errMsg && <Alert>{errMsg}</Alert>}

        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '60vw',
          }}
        >
          <Typography variant="h6">Customer Details</Typography>

          <FormControlLabel
            control={
              <Switch
                checked={newCustomer}
                onChange={({ target }) => setNewCustomer(target.checked)}
              />
            }
            label="New Customer"
          />

          {newCustomer ? (
            <>
              <TextField
                label="Name"
                value={customerName}
                required={newCustomer}
                onChange={({ target }) => setCustomerName(target.value)}
              />
              <TextField
                label="Phone"
                value={customerPhone}
                required={newCustomer}
                onChange={({ target }) => setCustomerPhone(target.value)}
              />
              <TextField
                label="Email"
                value={customerEmail}
                required={newCustomer}
                type="email"
                onChange={({ target }) => setCustomerEmail(target.value)}
              />
              <TextField
                label="Address"
                value={customerAddress}
                required={newCustomer}
                onChange={({ target }) => setCustomerAddress(target.value)}
              />
              <TextField
                label="Customer Notes"
                value={customerNotes}
                onChange={({ target }) => setCustomerNotes(target.value)}
              />
            </>
          ) : (
            <Autocomplete
              options={customers ? customers : []}
              noOptionsText={
                customers ? 'No matching customers' : 'Loading data'
              }
              autoHighlight
              getOptionKey={(option) => option.id}
              getOptionLabel={(option) => option.name}
              inputValue={customerName}
              onInputChange={(_event, newInputValue) => {
                setCustomerName(newInputValue);
              }}
              renderOption={(props, option) => {
                const { key, ...optionProps } = props;
                return (
                  <Box
                    key={key}
                    component="li"
                    sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                    {...optionProps}
                  >
                    {option.name} {'\u00A0\u00A0'}
                    <span style={{ color: 'grey', fontSize: '0.8rem' }}>
                      {option.phone}
                    </span>
                  </Box>
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Choose a customer"
                  required={!newCustomer}
                  slotProps={{
                    ...params.slotProps,
                    htmlInput: {
                      ...params.slotProps.htmlInput,
                      autoComplete: 'new-password', // disable autocomplete and autofill
                    },
                  }}
                />
              )}
            />
          )}

          <Typography variant="h6">Cheque Details</Typography>
          <TextField
            label="Cheque Number"
            value={number}
            type="number"
            onChange={({ target }) => setNumber(target.value)}
            required
          />
          <TextField
            label="Bank"
            value={bank}
            onChange={({ target }) => setBank(target.value)}
            required
          />
          <TextField
            label="Bank Branch"
            value={branch}
            onChange={({ target }) => setBranch(target.value)}
            required
          />
          <TextField
            label="Amount"
            value={amount}
            type="number"
            onChange={({ target }) => setAmount(Number(target.value))}
            required
          />
          <TextField
            label="Issue Date"
            value={issueDate}
            type="date"
            onChange={({ target }) => setIssueDate(target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            required
          />
          <TextField
            label="Realisation Date"
            value={realDate}
            type="date"
            onChange={({ target }) => setRealDate(target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            required
          />
          <TextField
            label="Agent"
            value={agent}
            onChange={({ target }) => setAgent(target.value)}
            required
          />
          <TextField
            label="Cheque Notes"
            value={notes}
            onChange={({ target }) => setNotes(target.value)}
          />
          <Button type="submit" variant="contained" style={{ width: '50%' }}>
            Create
          </Button>
          <Button
            onClick={() => navigate('/')}
            variant="outlined"
            color="error"
            style={{ width: '50%' }}
          >
            Cancel
          </Button>
        </form>
      </Box>
    </Container>
  );
};

export default ChequeForm;
