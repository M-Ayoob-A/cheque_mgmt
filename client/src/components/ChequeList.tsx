import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useCheques } from '../hooks/useCheques';

import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';

import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import {
  Box,
  Chip,
  CircularProgress,
  Container,
  TextField,
} from '@mui/material';

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

const ChequeList = () => {
  // what the user is typing
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // what has actually been applied via the button ("" = no filter)
  const [appliedRange, setAppliedRange] = useState<{
    start: string;
    end: string;
  }>({ start: '', end: '' });
  const [dateRangeError, setDateRangeError] = useState(false);

  const { cheques, isPending, alterChequeSubmit } = useCheques();

  const navigate = useNavigate();

  const filteredCheques = useMemo(() => {
    if (!cheques) return [];
    if (!appliedRange.start || !appliedRange.end) return cheques;
    return cheques.filter(
      (ch) =>
        dayjs(ch.realisation_date).isSameOrAfter(dayjs(appliedRange.start)) &&
        dayjs(ch.realisation_date).isSameOrBefore(dayjs(appliedRange.end))
    );
  }, [cheques, appliedRange]);

  if (isPending) {
    return (
      <Box
        sx={{
          width: '100vw',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress sx={{ minWidth: '200px', minHeight: '200px' }} />
      </Box>
    );
  }

  if (!cheques) {
    return <>no data</>;
  }

  const applyDateRange = () => {
    if (
      startDate &&
      endDate &&
      dayjs(endDate).isSameOrAfter(dayjs(startDate))
    ) {
      setAppliedRange({ start: startDate, end: endDate });
      setDateRangeError(false);
    } else {
      setDateRangeError(true);
      setTimeout(() => {
        setDateRangeError(false);
      }, 4000);
    }
  };

  const clearDateRange = () => {
    setStartDate('');
    setEndDate('');
    setAppliedRange({ start: '', end: '' });
    setDateRangeError(false);
  };

  return (
    <>
      <Container>
        <Typography variant="h5">
          Cheques to be realised ({filteredCheques.length})
        </Typography>
        <br />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            fontFamily: 'roboto',
            width: '100%',
          }}
        >
          <div>Show cheques realisable from{'\u00A0'}</div>

          <TextField
            label="Start Date"
            value={startDate}
            type="date"
            size="small"
            onChange={({ target }) => {
              setStartDate(target.value);
            }}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <div>
            {'\u00A0'}to{'\u00A0'}
          </div>
          <TextField
            label="End Date"
            value={endDate}
            type="date"
            size="small"
            onChange={({ target }) => {
              setEndDate(target.value);
            }}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <Box>
            <Button onClick={applyDateRange}>Apply date range</Button>
            <Button
              onClick={clearDateRange}
              disabled={!appliedRange.start && !appliedRange.end}
            >
              Clear filter
            </Button>
          </Box>
        </Box>
        {dateRangeError && (
          <Typography sx={{ fontSize: '0.8em', color: 'red' }}>
            Please enter a valid date range
          </Typography>
        )}
        <br />
        {filteredCheques.length ? (
          <TableContainer>
            <Table>
              <TableHead sx={{ '& th': { fontWeight: 'bold' } }}>
                <TableRow>
                  <TableCell>Cheque No.</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Issue Date</TableCell>
                  <TableCell>Realisation Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell></TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredCheques.map((ch) => (
                  <TableRow key={ch.id}>
                    <TableCell>{ch.number}</TableCell>
                    <TableCell>
                      {ch.customer ? ch.customer.name : 'Not Found'}
                    </TableCell>
                    <TableCell>{ch.issue_date.slice(0, 10)}</TableCell>
                    <TableCell>{ch.realisation_date.slice(0, 10)}</TableCell>
                    <TableCell>
                      {ch.submitted ? (
                        <Chip
                          label="Deposited"
                          sx={{ backgroundColor: '#c9ffc9' }}
                        />
                      ) : (
                        <Chip
                          label="In Custody"
                          sx={{ backgroundColor: '#f5f2d1' }}
                        />
                      )}
                    </TableCell>
                    <TableCell sx={{ backgroundColor: '#e8e8e8' }}>
                      {ch.amount}
                    </TableCell>
                    <TableCell>
                      <Button
                        color="primary"
                        variant="text"
                        onClick={() => {
                          navigate(`/cheques/${ch.id}`);
                        }}
                      >
                        View Details
                      </Button>
                    </TableCell>
                    <TableCell>
                      <Button
                        color="primary"
                        variant="text"
                        onClick={() => alterChequeSubmit(ch.id)}
                      >
                        {ch.submitted ? 'Undo Deposit' : 'Deposit'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell />
                  <TableCell />
                  <TableCell />
                  <TableCell />
                  <TableCell sx={{ fontWeight: 'bold' }}>Total</TableCell>
                  <TableCell sx={{ backgroundColor: '#e8e8e8' }}>
                    {filteredCheques.reduce((sum, ch) => sum + ch.amount, 0)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <div>No cheque data to show</div>
        )}
        <Button
          onClick={() => {
            navigate('/newcheque');
          }}
          sx={{ marginTop: '50px' }}
        >
          Create New Cheque
        </Button>
      </Container>
    </>
  );
};

export default ChequeList;
