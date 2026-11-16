import axios from 'axios';
import { NewUserDetailsType, UserDetailsType } from '../../types';
const baseUrl = 'http://localhost:3000/api/users';

let token = '';

export const setUserRoutesToken = (newToken: string) => {
  token = 'Bearer ' + newToken;
};

const getUsersList = async (): Promise<UserDetailsType[]> => {
  const config = {
    headers: { Authorization: token },
  };

  const users = await axios.get(baseUrl, config);
  return users.data;
};

const createNew = async (
  newUserDetails: NewUserDetailsType
): Promise<UserDetailsType> => {
  const config = {
    headers: { Authorization: token },
  };

  const newUser = await axios.post(baseUrl, newUserDetails, config);
  return newUser.data;
};

const changeRole = async (id: string): Promise<UserDetailsType> => {
  const config = {
    headers: { Authorization: token },
  };

  const newUser = await axios.patch(`${baseUrl}/setrole/${id}`, config);
  return newUser.data;
};

const changeStatus = async (id: string): Promise<UserDetailsType> => {
  const config = {
    headers: { Authorization: token },
  };

  const newUser = await axios.patch(`${baseUrl}/setstatus/${id}`, config);
  return newUser.data;
};

const deleteUser = async (id: string): Promise<void> => {
  const config = {
    headers: { Authorization: token },
  };

  await axios.delete(`${baseUrl}/${id}`, config);
};

export default {
  getUsersList,
  createNew,
  changeStatus,
  changeRole,
  deleteUser,
};
