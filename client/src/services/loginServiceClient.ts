import axios from 'axios';
import { LoginFormType, LoggedInUserDetailsType } from '../../types';
const baseUrl = '/api/login';

const login = async (
  loginDetails: LoginFormType
): Promise<LoggedInUserDetailsType> => {
  const loginResponse = await axios.post(baseUrl, loginDetails);
  return loginResponse.data;
};

export default { login };
