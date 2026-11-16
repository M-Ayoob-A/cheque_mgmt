import {
  Box,
  Button,
  CircularProgress,
  Container,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import useLoggedInUser from '../../zustand/zustand.ts';
import { useUsers } from '../../hooks/useUsers.ts';

const AdminPage = () => {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [role, setRole] = useState('Staff');

  const [formError, setFormError] = useState('');

  const {
    users,
    isPending,
    addUser,
    alterUserRole,
    alterUserStatus,
    deleteUser,
  } = useUsers();

  const loggedInUser = useLoggedInUser((state) => state.user);

  const handleSubmit = async (event: React.SyntheticEvent) => {
    event.preventDefault();

    try {
      if (name.length && username.length && pin.length > 3) {
        const newUser = { username, name, pin, admin: role === 'Admin' };
        await addUser(newUser);
        setUsername('');
        setName('');
        setPin('');
        setRole('Staff');
      } else {
        setFormError('Please enter a valid name and username, and a PIN with at least 4 characters');
        setTimeout(() => {
          setFormError('');
        }, 4000);
      }
    } catch (error) {
      setFormError('Form submission error: Please revise input, or contact IT Admin if issues persist');
      setTimeout(() => setFormError(''), 4000);
      console.log(error);
    }
  };

  return (
    <>
      <Container sx={{ padding: '25px' }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            marginBottom: '50px',
            backgroundColor: 'white',
          }}
        >
          <Typography variant="h5">Add User</Typography>
          <br />
          <Box>
            <form
              onSubmit={handleSubmit}
              style={{
                display: 'flex',
                flexDirection: 'row',
                width: '100%',
                justifyContent: 'space-between',
              }}
            >
              <TextField
                label="Name"
                value={name}
                onChange={({ target }) => setName(target.value)}
              />
              <TextField
                label="Username"
                value={username}
                onChange={({ target }) => setUsername(target.value)}
              />
              <TextField
                label="PIN (min. 4 digits)"
                value={pin}
                onChange={({ target }) => setPin(target.value)}
              />
              <Select
                value={role}
                label="Role"
                onChange={({ target }) => setRole(target.value)}
              >
                <MenuItem value={'Staff'}>Staff - cheque entry only</MenuItem>
                <MenuItem value={'Admin'}>Admin - full access</MenuItem>
              </Select>
              <Button type="submit" variant="contained">
                Create User
              </Button>
            </form>
          </Box>
          {formError && (
            <Typography sx={{ fontSize: '0.8em', color: 'red' }}>
              {formError}
            </Typography>
          )}
        </Box>

        <Typography variant="h5">
          Users {users ? `(${users.length})` : ''}
        </Typography>
        {isPending ? (
          <Box
            sx={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CircularProgress sx={{ minWidth: '200px', minHeight: '200px' }} />
          </Box>
        ) : users ? (
          <TableContainer>
            <Table>
              <TableHead sx={{ '& th': { fontWeight: 'bold' } }}>
                <TableRow>
                  <TableCell>Username</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      {user.username}{' '}
                      {loggedInUser?.username === user.username && '(you)'}
                    </TableCell>
                    <TableCell>{user.admin ? 'Admin' : 'Staff'}</TableCell>
                    <TableCell>{user.active ? 'Active' : 'Locked'}</TableCell>
                    {loggedInUser?.username !== user.username ? (
                      <TableCell>
                        <Box sx={{ display: 'flex', flexDirection: 'row' }}>
                          <Button
                            variant="outlined"
                            onClick={() => alterUserRole(user.id)}
                            sx={{ marginRight: '30px' }}
                          >
                            {user.admin ? 'Make Staff' : 'Make Admin'}
                          </Button>
                          <Button
                            variant="outlined"
                            onClick={() => alterUserStatus(user.id)}
                            sx={{ marginRight: '30px' }}
                          >
                            {user.active ? 'Lock' : 'Unlock'}
                          </Button>
                          <Button
                            variant="outlined"
                            onClick={() => deleteUser(user.id)}
                            color="error"
                            sx={{ paddingRight: '20px' }}
                          >
                            Delete
                          </Button>
                        </Box>
                      </TableCell>
                    ) : <TableCell></TableCell>}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <div>No data to show</div>
        )}
      </Container>
    </>
  );
};

export default AdminPage;
