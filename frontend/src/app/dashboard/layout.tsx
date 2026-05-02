import Navbar from '@/components/Navbar';
import Box from '@mui/material/Box';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Navbar />
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: 30 }}>
        {children}
      </Box>
    </Box>
  );
}
