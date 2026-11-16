import { Alert, Box, Button, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import loginServiceClient from '../services/loginServiceClient';
import useLoggedInUser from '../zustand/zustand';
import { useNavigate } from 'react-router';
import { isAxiosError } from 'axios';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [errMsg, setErrMsg] = useState('');

  const navigate = useNavigate();

  const setUser = useLoggedInUser((state) => state.setUser);

  const onSubmit = async (event: React.SyntheticEvent) => {
    event.preventDefault();
    try {
      const loginResponse = await loginServiceClient.login({
        username: username,
        password: password,
      });
      setUser(loginResponse);
      navigate('/');
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 403) {
        setErrMsg(err.response.data.error);
      } else if (err instanceof Error) {
        console.log('Login error: ', err.message);
        setErrMsg(err.message);
      } else {
        console.log('Unknown Login error: ', err);
        setErrMsg('Form submission error. Please try again')
      }
      setTimeout(() => setErrMsg(''), 4000);
    }
  };

  return (
    <Box
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
      }}
    >
      <Typography variant="h2" sx={{ marginBottom: '30px', color: 'grey' }}>
        Login
      </Typography>
      {errMsg && <Alert>{errMsg}</Alert>}
      <form
        onSubmit={onSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '15px',
          width: '500px',
        }}
      >
        <TextField
          label="Username"
          value={username}
          required
          onChange={({ target }) => setUsername(target.value)}
        />
        <TextField
          label="Password"
          value={password}
          type="password"
          required
          onChange={({ target }) => setPassword(target.value)}
        />
        <Button type="submit" sx={{ maxWidth: '60%', margin: 'auto' }}>
          Login
        </Button>
      </form>
    </Box>
  );
};

export default Login;
