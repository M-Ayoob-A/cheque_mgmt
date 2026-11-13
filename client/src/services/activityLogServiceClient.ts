import axios from "axios"
//import useLoggedInUser from "../zustand/zustand.t
import { ActivityLogType } from "../../types"
const baseUrl = 'http://localhost:3000/api/activity'
//const baseUrl = 'https://jubilant-acorn-x5wpjr4qpq452vppw-3000.app.github.dev/api/cheques'

let token = ''

export const setActvityLogsRoutesToken = (newToken: string) => {
  token = 'Bearer ' + newToken
}

const getLogs = async (): Promise<ActivityLogType[]> => {
  const config = {
    headers: { Authorization: token }
  }

  const cheques = await axios.get(baseUrl, config)
  return cheques.data
}

export default { getLogs }