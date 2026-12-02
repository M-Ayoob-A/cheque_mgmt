import { Route, Routes, Navigate } from 'react-router';

import ChequeList from './components/ChequeList.tsx';
import Cheque from './components/chequeView/Cheque.tsx';
import Customer from './components/customerView/Customer.tsx';
import ChequeForm from './components/ChequeForm';
import HeaderBar from './components/HeaderBar.tsx';
//import { useEffect, useState } from 'react';
import useLoggedInUser from './zustand/zustand.ts';
//import { LoggedInUserDetailsType } from '../types.ts';
import Login from './components/Login.tsx';
//import { Box, CircularProgress } from '@mui/material';
import CustomerList from './components/CustomerList.tsx';
import ActivityLog from './components/adminAccess/ActivityLog.tsx';
import AdminPage from './components/adminAccess/AdminPage.tsx';
import Unauthorised from './components/adminAccess/Unauthorised.tsx';
import NotFound from './components/NotFound.tsx';

function App() {
  //const [loading, setLoading] = useState(true);

  const user = useLoggedInUser((state) => state.user);
  //const setUser = useLoggedInUser((state) => state.setUser);

  /*useEffect(() => {
    const prevUserString = localStorage.getItem('chequesAppUser');
    try {
      const prevUser: LoggedInUserDetailsType | null = prevUserString
        ? JSON.parse(prevUserString)
        : null;
      if (prevUser) setUser(prevUser);
    } catch {
      // Ignore malformatted JSON - the loading spinner is removed to reveal the login page 
    } finally {
      setLoading(false);
    }
  }, []);


  if (loading) {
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
  }*/

  return (
    <>
      <div>
        {user ? (
          <>
            <HeaderBar />
            <Routes>
              <Route path="/" element={<Navigate to="/cheques" replace />} />
              <Route path="/cheques" element={<ChequeList />} />
              <Route path="/cheques/:chequeid" element={<Cheque />} />
              <Route path="/newcheque" element={<ChequeForm />} />
              <Route path="/customers" element={<CustomerList />} />
              <Route path="/customers/:custid" element={<Customer />} />
              <Route
                path="/activity"
                element={
                  user.admin ? (
                    <ActivityLog />
                  ) : (
                    <Navigate to="/unauthorised" replace />
                  )
                }
              />
              <Route
                path="/admin"
                element={
                  user.admin ? (
                    <AdminPage />
                  ) : (
                    <Navigate to="/unauthorised" replace />
                  )
                }
              />
              <Route path="/unauthorised" element={<Unauthorised />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </>
        ) : (
          <Login />
        )}
      </div>
    </>
  );
}

export default App;
