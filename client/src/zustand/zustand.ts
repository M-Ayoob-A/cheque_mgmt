import { create } from 'zustand';
import { LoggedInUserDetailsType } from '../../types';
import { setCustomerRoutesToken } from '../services/customerServiceClient';
import { setChequeRoutesToken } from '../services/chequeServiceClient';
import { setActvityLogsRoutesToken } from '../services/activityLogServiceClient';
import { setUserRoutesToken } from '../services/userMgmtServiceClient';
import { persist } from 'zustand/middleware';

type State = {
  user: LoggedInUserDetailsType | null;
};

type Actions = {
  setUser: (userDetails: LoggedInUserDetailsType) => void;
  removeUser: () => void;
};

/*const useLoggedInUser = create<State & Actions>((set) => ({
  user: null,
  setUser: (userDetails: LoggedInUserDetailsType) => {
    window.localStorage.setItem('chequesAppUser', JSON.stringify(userDetails));
    set({ user: userDetails });
    setChequeRoutesToken(userDetails.token);
    setCustomerRoutesToken(userDetails.token);
    setActvityLogsRoutesToken(userDetails.token);
    setUserRoutesToken(userDetails.token);
  },
  removeUser: () => {
    window.localStorage.removeItem('chequesAppUser');
    set({ user: null });
    setChequeRoutesToken('');
    setCustomerRoutesToken('');
    setActvityLogsRoutesToken('');
    setUserRoutesToken('');
  },
}));*/

const useLoggedInUser = create<State & Actions>()(
  persist(
    (set) => ({
      user: null,
      setUser: (userDetails: LoggedInUserDetailsType) => {
        set({ user: userDetails });
        setChequeRoutesToken(userDetails.token);
        setCustomerRoutesToken(userDetails.token);
        setActvityLogsRoutesToken(userDetails.token);
        setUserRoutesToken(userDetails.token);
      },
      removeUser: () => {
        set({ user: null });
        setChequeRoutesToken('');
        setCustomerRoutesToken('');
        setActvityLogsRoutesToken('');
        setUserRoutesToken('');
      },
    }), {
      name: 'chequesAppUser',
      onRehydrateStorage: () => (state) => {
        if (state?.user) {
          // re-inject tokens into all service modules
          setChequeRoutesToken(state.user.token);
          setCustomerRoutesToken(state.user.token);
          setActvityLogsRoutesToken(state.user.token);
          setUserRoutesToken(state.user.token);
        }
      },
    }
  )
);

export default useLoggedInUser;
