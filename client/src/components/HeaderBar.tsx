import { AppBar, Box, Button, Toolbar, Typography } from "@mui/material"
import useLoggedInUser from "../zustand/zustand.ts"
import { useNavigate } from "react-router"



const HeaderBar = () => {
  const navigate = useNavigate()

  const user = useLoggedInUser((state) => state.user)
  const removeUser = useLoggedInUser((state) => state.removeUser)
  //const user = useLoggedInUser((state) => state.user)
  const navButtons = user?.admin ? ["cheques", "customers", "activity", "admin"]
                                 : ["cheques", "customers"]

  return (
    <Box sx={{/* width: '100vw',*/ flexGrow: 1 }} >
      <AppBar sx={{ backgroundColor: '#21414a' }} >
        <Toolbar>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6">Axo Trade</Typography>
            <Typography variant="caption">Cheque-tracking application</Typography>
          </Box>
          <Box sx={{ marginLeft: 'auto', display: 'flex', gap: 1 }}>
            {navButtons.map((label) => (
              <Button key={label} sx={{ color: 'white' }} onClick={() => navigate(`/${label}`)}>
                {label}
              </Button>
            ))}
            <Button onClick={removeUser} sx={{ color: 'white' }}>Logout</Button>
            
          </Box>
        </Toolbar>
      </AppBar>
      <Toolbar />
    </Box>
  )
}

export default HeaderBar

/**
 * <Box>Welcome, {user?.name}</Box>
            <Box>{user?.admin ? "Admin" : "Staff"}</Box>
 */