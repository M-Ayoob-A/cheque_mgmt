import axios from 'axios';
import { ActivityLogType } from '../../types';
const baseUrl = '/api/activity';

let token = '';

export const setActvityLogsRoutesToken = (newToken: string) => {
  token = 'Bearer ' + newToken;
};

const getLogs = async (): Promise<ActivityLogType[]> => {
  const config = {
    headers: { Authorization: token },
  };

  const cheques = await axios.get(baseUrl, config);
  return cheques.data;
};

export default { getLogs };
