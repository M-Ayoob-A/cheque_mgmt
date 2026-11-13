import { Container, CircularProgress, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material"
import { useEffect, useState } from "react";
import { ActivityLogType } from "../../../types";
import logService from "../../services/activityLogServiceClient"

const ActivityLog  = () => {
  
  const [logs, setLogs] = useState<ActivityLogType[] | null>(null)
  //const [startDate, setStartDate] = useState("")
  //const [endDate, setEndDate] = useState("")
  
  useEffect(() => {
    logService.getLogs().then(logsData => setLogs(logsData))
                        .catch(() => setLogs([]))
  }, [])

  if (!logs) {
    return <Box sx={{ width: '100vw', height: '100vh', display:'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircularProgress sx={{ minWidth: '200px', minHeight: '200px' }} />
        </Box>
  }

  return <>
    <Container>
      <Typography variant="h5">Activity Logs ({logs.length})</Typography>
        <br />
        {/*<Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', fontFamily: 'roboto', width: '100%' }}>
          <div>Show cheques realisable from{'\u00A0'}</div>
          
          <TextField
            label="Start Date"
            value={startDate}
            type="date"
            size="small"
            onChange={({ target }) => { setStartDate(target.value); console.log(target.value) } }
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <div>{'\u00A0'}to{'\u00A0'}</div>
          <TextField
            label="End Date"
            value={endDate}
            type="date"
            size="small"
            onChange={({ target }) => { setEndDate(target.value); console.log(target.value) }}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <Box>
            <Button
              onClick={applyDateRange}
            >
              Apply date range
            </Button>
          </Box>
        </Box>*/}
        {/*dateRangeError && <Typography sx={{ fontSize: '0.8em', color: 'red' }} >Please enter a valid date range</Typography>*/}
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
                    <TableCell>{log.timestamp.slice(0, 10)}</TableCell>
                    <TableCell>{log.timestamp.slice(11, 19)}</TableCell>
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
}

export default ActivityLog