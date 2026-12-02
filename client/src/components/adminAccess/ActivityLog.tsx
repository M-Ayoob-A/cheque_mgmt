import {
  Container,
  CircularProgress,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { ActivityLogType } from '../../../types';
import logService from '../../services/activityLogServiceClient';
import dayjs from 'dayjs';

const ActivityLog = () => {
  const [logs, setLogs] = useState<ActivityLogType[] | null>(null);

  useEffect(() => {
    logService
      .getLogs()
      .then((logsData) => setLogs(logsData))
      .catch(() => setLogs([]));
  }, []);

  if (!logs) {
    return (
      <Box
        sx={{
          width: '100vw',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress sx={{ minWidth: '200px', minHeight: '200px' }} />
      </Box>
    );
  }

  return (
    <>
      <Container>
        <Typography variant="h5">Activity Logs ({logs.length})</Typography>
        <br />
        <br />
        {logs.length ? (
          <TableContainer>
            <Table>
              <TableHead sx={{ '& th': { fontWeight: 'bold' } }}>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Time</TableCell>
                  <TableCell>By</TableCell>
                  <TableCell>Description</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{dayjs(log.timestamp).format('DD/MM/YYYY')}</TableCell>
                    <TableCell>{dayjs(log.timestamp).format('HH:mm:ss')}</TableCell>
                    <TableCell>{log.by}</TableCell>
                    <TableCell>{log.action}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <div>No activity to show</div>
        )}
      </Container>
    </>
  );
};

export default ActivityLog;
