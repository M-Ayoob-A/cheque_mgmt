import * as React from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

import { useCheques } from '../../hooks/useCheques.ts';
import { isAxiosError } from 'axios';

const ChangeRealDateDialog = ({
  openDialog,
  handleClose,
  id,
}: {
  openDialog: boolean;
  handleClose: () => void;
  id: string;
}) => {
  const [newDate, setNewDate] = React.useState('');
  const [formError, setFormError] = React.useState('');

  const { changeRealisationDate, isChangeRealDatePending } = useCheques();

  const handleSubmit = async (event: React.SyntheticEvent) => {
    event.preventDefault();
    try {
      setFormError('');
      await changeRealisationDate(newDate, id);
      handleClose();
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 400) {
        setFormError(error.response.data.error);
      } else {
        setFormError('Form submission error. Please revise input and try again, or contact IT.');
      }
      setTimeout(() => setFormError(''), 4000);
    }
  };

  return (
    <React.Fragment>
      <Dialog open={openDialog} onClose={handleClose}>
        <DialogTitle>Change Realisation Date</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Please enter the new realisation date
          </DialogContentText>
          <form onSubmit={handleSubmit} id="realDateChangeForm">
            <TextField
              autoFocus
              required
              margin="dense"
              label="New Realisation Date"
              type="date"
              fullWidth
              variant="standard"
              value={newDate}
              onChange={({ target }) => setNewDate(target.value)}
              slotProps={{
                inputLabel: { shrink: true },
              }}
            />
          </form>
          {formError && (
            <div
              style={{ fontFamily: 'roboto', color: 'red', fontSize: '0.8em' }}
            >
              {formError}
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            disabled={isChangeRealDatePending}
            type="submit"
            form="realDateChangeForm"
            onClick={handleSubmit}
          >
            Confirm New Date
          </Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
};

export default ChangeRealDateDialog;
