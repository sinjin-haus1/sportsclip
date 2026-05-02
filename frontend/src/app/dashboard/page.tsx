'use client';
import { useState } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';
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
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import SportsBasketballIcon from '@mui/icons-material/SportsBasketball';
import ShareIcon from '@mui/icons-material/Share';
import AddIcon from '@mui/icons-material/Add';

const GET_STATS = gql`
  query GetStats {
    coaches { _id }
    videos { _id status }
    socialPosts { _id }
  }
`;

const GET_COACHES = gql`
  query GetCoaches {
    coaches { _id name }
  }
`;

const CREATE_VIDEO = gql`
  mutation CreateVideo($input: CreateVideoInput!) {
    createVideo(input: $input) { _id title status }
  }
`;

const SPORTS = ['basketball', 'football', 'soccer', 'baseball', 'tennis', 'volleyball', 'hockey'];
const STYLES = ['COACHING_TIPS', 'GAME_BREAKDOWN', 'DRILL_DEMO', 'ATHLETE_SPOTLIGHT', 'PLAYBOOK'];
const RATIOS = ['9:16', '1:1', '16:9'];

export default function DashboardPage() {
  const { data, loading } = useQuery(GET_STATS);
  const { data: coachData } = useQuery(GET_COACHES);
  const [createVideo] = useMutation(CREATE_VIDEO);
  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState({
    coachId: '', title: '', style: 'COACHING_TIPS', sport: 'basketball',
    aspectRatio: '9:16', transcript: '',
  });

  const coaches = data?.coaches?.length || 0;
  const videos = data?.videos?.length || 0;
  const posts = data?.socialPosts?.length || 0;
  const processingCount = data?.videos?.filter((v: any) => v.status === 'processing').length || 0;

  const handleCreate = async () => {
    if (!form.title) return;
    await createVideo({ variables: { input: form } });
    setCreateOpen(false);
    setForm({ coachId: '', title: '', style: 'COACHING_TIPS', sport: 'basketball', aspectRatio: '9:16', transcript: '' });
  };

  return (
    <Box>
      {processingCount > 0 && <LinearProgress sx={{ mb: 2 }} />}

      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
        SportsClip Dashboard
      </Typography>

      {loading ? (
        <CircularProgress />
      ) : (
        <>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card sx={{ bgcolor: 'background.paper' }}>
                <CardContent>
                  <SportsBasketballIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
                  <Typography variant="h6">Coaches</Typography>
                  <Typography variant="h3" sx={{ color: 'primary.main' }}>{coaches}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ bgcolor: 'background.paper' }}>
                <CardContent>
                  <VideoLibraryIcon sx={{ fontSize: 40, color: 'secondary.main', mb: 2 }} />
                  <Typography variant="h6">Videos</Typography>
                  <Typography variant="h3" sx={{ color: 'secondary.main' }}>{videos}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ bgcolor: 'background.paper' }}>
                <CardContent>
                  <ShareIcon sx={{ fontSize: 40, color: 'success.main', mb: 2 }} />
                  <Typography variant="h6">Posts</Typography>
                  <Typography variant="h3" sx={{ color: 'success.main' }}>{posts}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>Quick Create Video</Typography>
          <Card sx={{ bgcolor: 'background.paper', p: 3 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Sport</InputLabel>
                  <Select value={form.sport} label="Sport" onChange={e => setForm({ ...form, sport: e.target.value })}>
                    {SPORTS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Style</InputLabel>
                  <Select value={form.style} label="Style" onChange={e => setForm({ ...form, style: e.target.value })}>
                    {STYLES.map(s => <MenuItem key={s} value={s}>{s.replace('_', ' ')}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Ratio</InputLabel>
                  <Select value={form.aspectRatio} label="Ratio" onChange={e => setForm({ ...form, aspectRatio: e.target.value })}>
                    {RATIOS.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <Button variant="contained" size="large" fullWidth startIcon={<AddIcon />} onClick={() => setCreateOpen(true)}>
                  Create
                </Button>
              </Grid>
            </Grid>
          </Card>
        </>
      )}

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Video</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Video Title"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              fullWidth
              placeholder="e.g. Post Move Drill - Ball Fakes"
            />
            <FormControl fullWidth>
              <InputLabel>Coach</InputLabel>
              <Select value={form.coachId} label="Coach" onChange={e => setForm({ ...form, coachId: e.target.value })} SelectProps={{ native: true }}>
                <option value="">Select coach...</option>
                {coachData?.coaches?.map((c: any) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </Select>
            </FormControl>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Sport</InputLabel>
                  <Select value={form.sport} label="Sport" onChange={e => setForm({ ...form, sport: e.target.value })}>
                    {SPORTS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Style</InputLabel>
                  <Select value={form.style} label="Style" onChange={e => setForm({ ...form, style: e.target.value })}>
                    {STYLES.map(s => <MenuItem key={s} value={s}>{s.replace('_', ' ')}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Aspect Ratio</InputLabel>
                  <Select value={form.aspectRatio} label="Aspect Ratio" onChange={e => setForm({ ...form, aspectRatio: e.target.value })}>
                    {RATIOS.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Sport (for hashtags)"
                  value={form.sport}
                  onChange={e => setForm({ ...form, sport: e.target.value })}
                  fullWidth
                />
              </Grid>
            </Grid>
            <TextField
              label="Narration Text"
              value={form.transcript}
              onChange={e => setForm({ ...form, transcript: e.target.value })}
              fullWidth
              multiline
              rows={3}
              placeholder="Enter voice narration for the video..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={!form.title}>
            Generate Video
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}