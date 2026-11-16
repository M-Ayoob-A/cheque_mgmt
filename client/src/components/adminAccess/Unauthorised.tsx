import { Container, Typography } from '@mui/material';

const Unauthorised = () => {
  return (
    <Container>
      <Typography sx={{ fontFamily: 'roboto' }}>403 Unauthorised</Typography>
      <Typography sx={{ fontFamily: 'roboto' }}>
        Looks like you don't have permission to view this page
      </Typography>
    </Container>
  );
};

export default Unauthorised;
