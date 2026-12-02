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
      queryClient.setQueryData(['users'], (old: UserDetailsType[] | undefined) => 
        old ? [...old, newUser] : [newUser]
      );
    },
  });

  const alterUserRoleMutation = useMutation({
    mutationFn: userMgmtServiceClient.changeRole,
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(['users'], (old: UserDetailsType[] | undefined) =>
        old ? old.map((u) => (u.id === updatedUser.id ? updatedUser : u)) : [updatedUser]
      );
    },
  });

  const alterUserStatusMutation = useMutation({
    mutationFn: userMgmtServiceClient.changeStatus,
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(['users'], (old: UserDetailsType[] | undefined) =>
        old ? old.map((u) => (u.id === updatedUser.id ? updatedUser : u)) : [updatedUser]
      );
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: userMgmtServiceClient.deleteUser,
    onSuccess: (_data, id: string) => {
          queryClient.setQueryData<UserDetailsType[]>(
              ['users'],
              (users) => users?.filter((u) => u.id !== id)
            );
        },
  });

  return {
    users: result.data,
    isPending: result.isPending,
    addUser: (userToAdd: NewUserDetailsType) =>
      newUserMutation.mutateAsync(userToAdd),
    alterUserRole: (id: string) => alterUserRoleMutation.mutateAsync(id),
    alterUserStatus: (id: string) => alterUserStatusMutation.mutateAsync(id),
    deleteUser: (id: string) => deleteUserMutation.mutateAsync(id),
  };
};
