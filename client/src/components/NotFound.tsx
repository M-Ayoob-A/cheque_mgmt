import { Button, Container, Typography } from '@mui/material';
import { useNavigate } from 'react-router';

const NotFound = () => {
  const navigate = useNavigate()
  return (
    <Container>
      <Typography sx={{ fontFamily: 'roboto' }}>404 Not Found</Typography>
      <Typography sx={{ fontFamily: 'roboto' }}>
        The requested address/resource was not found
      </Typography>
      <Button onClick={() => navigate('/')} >Back to Cheques Page</Button>
    </Container>
  );
};

export default NotFound;
