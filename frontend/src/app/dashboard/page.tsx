'use client';
import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import SportsBasketballIcon from '@mui/icons-material/SportsBasketball';
import ShareIcon from '@mui/icons-material/Share';

const SPORTS = ['basketball', 'football', 'soccer', 'baseball', 'tennis'];
const STYLES = ['COACHING_TIPS', 'GAME_BREAKDOWN', 'DRILL_DEMO', 'ATHLETE_SPOTLIGHT', 'PLAYBOOK'];

export default function DashboardPage() {
  const [sport, setSport] = useState('basketball');
  const [style, setStyle] = useState('COACHING_TIPS');

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, color: 'primary.main', fontWeight: 'bold' }}>
        SportsClip Dashboard
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: 'background.paper' }}>
            <CardContent>
              <SportsBasketballIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6">Coaches</Typography>
              <Typography variant="h3" sx={{ color: 'primary.main' }}>0</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: 'background.paper' }}>
            <CardContent>
              <VideoLibraryIcon sx={{ fontSize: 40, color: 'secondary.main', mb: 2 }} />
              <Typography variant="h6">Videos</Typography>
              <Typography variant="h3" sx={{ color: 'secondary.main' }}>0</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: 'background.paper' }}>
            <CardContent>
              <ShareIcon sx={{ fontSize: 40, color: 'success.main', mb: 2 }} />
              <Typography variant="h6">Posts</Typography>
              <Typography variant="h3" sx={{ color: 'success.main' }}>0</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>Create Video</Typography>
      <Card sx={{ bgcolor: 'background.paper', p: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Sport</InputLabel>
              <Select value={sport} label="Sport">
                {SPORTS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Style</InputLabel>
              <Select value={style} label="Style">
                {STYLES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <Button variant="contained" size="large" fullWidth sx={{ mt: 2 }}>
              Generate Video
            </Button>
          </Grid>
        </Grid>
      </Card>
    </Box>
  );
}
