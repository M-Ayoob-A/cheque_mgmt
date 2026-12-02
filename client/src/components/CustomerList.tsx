import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  CircularProgress,
} from '@mui/material';
import { useNavigate } from 'react-router';
import { useCustomers } from '../hooks/useCustomers';
import { useState } from 'react';

const CustomerList = () => {
  const navigate = useNavigate();

  const [custSearch, setCustSearch] = useState('');

  const { customers, isPending } = useCustomers();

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

  if (!customers) {
    return <>no data</>;
  }

  const noSpaces = custSearch.replace(/\s+/g, '');
  const escaped = noSpaces.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escaped, 'i');
  const displayList = customers.filter((c) =>
    regex.test(c.name.replace(/\s+/g, ''))
  );

  return (
    <>
      <Container>
        <Typography variant="h5">Customer List ({displayList.length})</Typography>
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
          <TextField
            label="Search for a customer"
            value={custSearch}
            sx={{ width: '50%' }}
            onChange={({ target }) => setCustSearch(target.value)}
          />
        </Box>
        <br />
        {displayList.length ? (
          <TableContainer>
            <Table>
              <TableHead sx={{ '& th': { fontWeight: 'bold' } }}>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {displayList.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{c.name}</TableCell>
                    <TableCell>{c.phone}</TableCell>
                    <TableCell>{c.email}</TableCell>
                    <TableCell>
                      <Button
                        color="primary"
                        onClick={() => {
                          navigate(`/customers/${c.id}`);
                        }}
                      >
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <div>No customers</div>
        )}
      </Container>
    </>
  );
};

export default CustomerList;
