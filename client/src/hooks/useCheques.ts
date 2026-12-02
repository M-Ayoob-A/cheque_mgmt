import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import chequeServiceClient from '../services/chequeServiceClient';
import { ChequeFormType, ChequeType } from '../../types';

export const useCheques = () => {
  const queryClient = useQueryClient();

  const result = useQuery({
    queryKey: ['cheques'],
    queryFn: chequeServiceClient.getCheques,
    refetchOnWindowFocus: false,
  });

  const newChequeMutation = useMutation({
    mutationFn: chequeServiceClient.createNew,
    onSuccess: (newCheque: ChequeType) => {
      queryClient.setQueryData(['cheques'], (old: ChequeType[] | undefined) => 
        old ? [...old, newCheque] : [newCheque]
      );
    },
  });

  const alterChequeSubmitMutation = useMutation({
    mutationFn: chequeServiceClient.submit,
    onSuccess: (updatedCheque) => {
      //queryClient.invalidateQueries({ queryKey: ['cheques'] })
      /*const cheques: ChequeType[] | undefined = queryClient.getQueryData([
        'cheques',
      ]);
      if (cheques)
        queryClient.setQueryData(
          ['cheques'],
          cheques.map((c) =>
            c.id !== variables ? c : { ...c, submitted: !c.submitted }
          )
        );*/

      queryClient.setQueryData(['cheques'], (old: ChequeType[] | undefined) =>
        old ? old.map((c) => (c.id === updatedCheque.id ? updatedCheque : c)) : [updatedCheque]
      );
    },
  });

  const changeRealisationDateMutation = useMutation({
    mutationFn: chequeServiceClient.changeRealDate,
    onSuccess: (updatedCheque/*, { newdate, id }*/) => {
      //queryClient.invalidateQueries({ queryKey: ['cheques'] })
      /*const cheques: ChequeType[] | undefined = queryClient.getQueryData([
        'cheques',
      ]);
      if (cheques)
        queryClient.setQueryData(
          ['cheques'],
          cheques.map((c) =>
            c.id !== id ? c : { ...c, realisation_date: newdate }
          )
        );*/
      queryClient.setQueryData(['cheques'], (old: ChequeType[] | undefined) =>
        old ? old.map((c) => (c.id === updatedCheque.id ? updatedCheque : c)) : [updatedCheque]
      );
    },
  });

  const deleteChequeMutation = useMutation({
    mutationFn: chequeServiceClient.deleteCheque,
    onSuccess: (_data, id: string) => {
      queryClient.setQueryData<ChequeType[]>(
          ['cheques'],
          (cheques) => cheques?.filter((c) => c.id !== id)
        );
    },
  });

  return {
    cheques: result.data,
    isPending: result.isPending,
    addCheque: (chequeToAdd: ChequeFormType) =>
      newChequeMutation.mutateAsync(chequeToAdd),
    alterChequeSubmit: (id: string) => alterChequeSubmitMutation.mutateAsync(id),
    changeRealisationDate: (newdate: string, id: string) => changeRealisationDateMutation.mutateAsync({ newdate, id }),
    isChangeRealDatePending: changeRealisationDateMutation.isPending,
    deleteCheque: (id: string) => deleteChequeMutation.mutateAsync(id),
  };
};
