import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import userMgmtServiceClient from '../services/userMgmtServiceClient';
import { UserDetailsType, NewUserDetailsType } from '../../types';

export const useUsers = () => {
  const queryClient = useQueryClient();

  const result = useQuery({
    queryKey: ['users'],
    queryFn: userMgmtServiceClient.getUsersList,
    refetchOnWindowFocus: false,
  });

  const newUserMutation = useMutation({
    mutationFn: userMgmtServiceClient.createNew,
    onSuccess: (newUser: UserDetailsType) => {
      const users: UserDetailsType[] | undefined = queryClient.getQueryData([
        'users',
      ]);
      if (users) queryClient.setQueryData(['users'], users.concat(newUser));
    },
  });

  const alterUserRoleMutation = useMutation({
    mutationFn: userMgmtServiceClient.changeRole,
    onSuccess: (_data, variables) => {
      //queryClient.invalidateQueries({ queryKey: ['cheques'] })
      const users: UserDetailsType[] | undefined = queryClient.getQueryData([
        'users',
      ]);
      if (users)
        queryClient.setQueryData(
          ['users'],
          users.map((u) => (u.id !== variables ? u : { ...u, admin: !u.admin }))
        );
    },
  });

  const alterUserStatusMutation = useMutation({
    mutationFn: userMgmtServiceClient.changeStatus,
    onSuccess: (_data, variables) => {
      //queryClient.invalidateQueries({ queryKey: ['cheques'] })
      const users: UserDetailsType[] | undefined = queryClient.getQueryData([
        'users',
      ]);
      if (users)
        queryClient.setQueryData(
          ['users'],
          users.map((u) =>
            u.id !== variables ? u : { ...u, active: !u.active }
          )
        );
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: userMgmtServiceClient.deleteUser,
    onSuccess: (_data, variables) => {
      //console.log("RQ: Deletion successful")
      //queryClient.invalidateQueries({ queryKey: ['cheques'] })
      const users: UserDetailsType[] | undefined = queryClient.getQueryData([
        'users',
      ]);
      if (users)
        queryClient.setQueryData(
          ['users'],
          users.filter((u) => u.id !== variables)
        );
    },
  });

  return {
    users: result.data,
    isPending: result.isPending,
    addUser: (userToAdd: NewUserDetailsType) =>
      newUserMutation.mutateAsync(userToAdd),
    alterUserRole: (id: string) => alterUserRoleMutation.mutate(id),
    alterUserStatus: (id: string) => alterUserStatusMutation.mutate(id),
    deleteUser: (id: string) => deleteUserMutation.mutate(id),
  };
};
