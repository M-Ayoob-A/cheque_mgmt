export interface ChequeType {
  id: string;
  number: string;
  amount: number;
  customer: {
    name: string;
    id: string;
  } | null;
  submitted: boolean;
  agent: string;
  bank: string;
  branch: string;
  issue_date: string;
  realisation_date: string;
  notes: string;
}

export interface ChequeFormType extends Omit<
  ChequeType,
  'id' | 'submitted' | 'customer'
> {
  customer: string;
}

export interface CustomerType {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
}

export type CustomerFormType = Omit<CustomerType, 'id'>;

export interface LoginFormType {
  username: string;
  password: string;
}

// User details received from BE in this form upon login
export interface LoggedInUserDetailsType {
  token: string;
  username: string;
  name: string;
  admin: boolean;
}

// User details received from BE in this form
export interface UserDetailsType {
  id: string;
  username: string;
  admin: boolean;
  active: boolean;
}

// New user details sent from FE in this form
export interface NewUserDetailsType {
  username: string;
  name: string;
  pin: string;
  admin: boolean;
}

export interface ActivityLogType {
  id: string;
  timestamp: string;
  action: string;
  by: string;
}
