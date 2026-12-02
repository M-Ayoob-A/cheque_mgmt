import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';

import { useNavigate } from 'react-router';
import { useState } from 'react';
import ChangeRealDateDialog from './ChangeRealDateDialog.tsx';
import { useCheques } from '../../hooks/useCheques.ts';
import { useParams } from 'react-router';
import { Alert, Box, Container } from '@mui/material';

const Cheque = () => {
  const navigate = useNavigate();

  const [openDialog, setOpenDialog] = useState(false);
  const [err, setErr] = useState('')

  const { chequeid } = useParams();

  const { cheques, deleteCheque, alterChequeSubmit } = useCheques();

  const ch =
    chequeid && cheques ? cheques.find((c) => c.id === chequeid) : undefined;

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  if (!ch) {
    return <Box sx={{ fontFamily: 'roboto' }}>Cheque not found</Box>;
  }

  const handleDelete = async () => {
    try {
      await deleteCheque(ch.id);
      navigate('/');
    } catch {
      notify("Encountered an error when attempting to delete the cheque")
    }
  };

  const handleSubmit = async () => {
    try {
      await alterChequeSubmit(ch.id);
    } catch {
      notify(`Encountered an error when attempting to ${ch.submitted ? 'undo the deposit' : 'deposit the cheque'}`)
    }
  };

  const notify = (message: string) => {
    setErr(message)
    setTimeout(() => {
      setErr('')
    }, 4000)
  }

  return (
    <>
      <Container>
        <Typography variant="h5">
          Cheque from {ch.customer ? ch.customer.name : 'Unknown Customer'}
        </Typography>
        {err && <Alert>{err}</Alert>}
        <TableContainer>
          <Table>
            <TableBody>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Cheque ID</TableCell>
                <TableCell>{ch.id}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Cheque No.</TableCell>
                <TableCell>{ch.number}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Customer</TableCell>
                <TableCell>
                  {ch.customer ? ch.customer.name : 'Not Found'}
                </TableCell>
                <TableCell>
                  <Button
                    disabled={!ch.customer}
                    onClick={() => {
                      navigate(
                        `/customers/${ch.customer ? ch.customer.id : ''}`
                      );
                    }}
                  >
                    View Customer Details
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Amount</TableCell>
                <TableCell>{ch.amount}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Issue Date</TableCell>
                <TableCell>{ch.issue_date.slice(0, 10)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>
                  Realisation Date
                </TableCell>
                <TableCell>{ch.realisation_date.slice(0, 10)}</TableCell>
                <TableCell>
                  <Button onClick={handleOpenDialog}>
                    Change Realisation Date
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                <TableCell>
                  {ch.submitted ? 'Submitted' : 'Pending submission'}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Agent</TableCell>
                <TableCell>{ch.agent}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Bank</TableCell>
                <TableCell>{ch.bank}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Bank Branch</TableCell>
                <TableCell>{ch.branch}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
        <Button
          color="primary"
          variant="text"
          onClick={handleSubmit}
        >
          {ch.submitted ? 'Undo Deposit' : 'Deposit'}
        </Button>
        <Button onClick={handleDelete} color="error">
          Delete Cheque Record
        </Button>
        <Button
          onClick={() => {
            navigate(-1);
          }}
        >
          Back
        </Button>
        <ChangeRealDateDialog
          openDialog={openDialog}
          handleClose={handleCloseDialog}
          id={ch.id}
        />
      </Container>
    </>
  );
};

export default Cheque;
