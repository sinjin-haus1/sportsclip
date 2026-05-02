'use client';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Button from '@mui/material/Button';
import SportsBasketballIcon from '@mui/icons-material/SportsBasketball';

export default function Navbar() {
  return (
    <AppBar position="fixed" sx={{ bgcolor: '#121218', width: 280, ml: 0 }}>
      <Toolbar sx={{ flexDirection: 'column', alignItems: 'flex-start', py: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <SportsBasketballIcon sx={{ color: 'primary.main', fontSize: 32, mr: 1 }} />
          <Typography variant="h6" sx={{ color: 'white', fontWeight: 'bold' }}>
            SportsClip
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
          <Button sx={{ justifyContent: 'flex-start', color: 'white', mb: 1 }} href="/dashboard">
            Dashboard
          </Button>
          <Button sx={{ justifyContent: 'flex-start', color: 'white', mb: 1 }} href="/dashboard/coaches">
            Coaches
          </Button>
          <Button sx={{ justifyContent: 'flex-start', color: 'white', mb: 1 }} href="/dashboard/videos">
            Videos
          </Button>
          <Button sx={{ justifyContent: 'flex-start', color: 'white' }} href="/dashboard/social">
            Social Accounts
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
