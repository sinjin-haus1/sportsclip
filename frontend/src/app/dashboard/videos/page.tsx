'use client';
import { useState } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';
import {
  Box, Typography, Card, CardContent, Button, Grid, TextField,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Table, TableBody, TableCell, TableHead, TableRow, IconButton,
  Chip, CircularProgress, Select, MenuItem, FormControl, InputLabel,
  Alert, LinearProgress,
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';

const GET_VIDEOS = gql`
  query GetVideos {
    videos {
      _id
      coachId
      title
      style
      status
      aspectRatio
      videoUrl
      thumbnailUrl
      hashtags
      createdAt
      completedAt
    }
  }
`;

const GET_COACHES = gql`
  query GetCoaches {
    coaches {
      _id
      name
    }
  }
`;

const CREATE_VIDEO = gql`
  mutation CreateVideo($input: CreateVideoInput!) {
    createVideo(input: $input) {
      _id
      title
      status
    }
  }
`;

const DELETE_VIDEO = gql`
  mutation DeleteVideo($id: String!) {
    deleteVideo(id: $id)
  }
`;

const SPORTS = ['basketball', 'football', 'soccer', 'baseball', 'tennis'];
const STYLES = ['COACHING_TIPS', 'GAME_BREAKDOWN', 'DRILL_DEMO', 'ATHLETE_SPOTLIGHT', 'PLAYBOOK'];
const RATIOS = ['9:16', '1:1', '16:9'];

export default function VideosPage() {
  const { data, loading, refetch } = useQuery(GET_VIDEOS);
  const { data: coachData } = useQuery(GET_COACHES);
  const [createVideo] = useMutation(CREATE_VIDEO);
  const [deleteVideo] = useMutation(DELETE_VIDEO);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    coachId: '', title: '', style: 'COACHING_TIPS', sport: 'basketball',
    aspectRatio: '9:16', transcript: '',
  });

  const handleCreate = async () => {
    if (!form.title) return;
    await createVideo({ variables: { input: form } });
    setOpen(false);
    setForm({ coachId: '', title: '', style: 'COACHING_TIPS', sport: 'basketball', aspectRatio: '9:16', transcript: '' });
    refetch();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this video?')) {
      await deleteVideo({ variables: { id } });
      refetch();
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'processing': return 'primary';
      case 'failed': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>Videos</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={() => refetch()}>Refresh</Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
            New Video
          </Button>
        </Box>
      </Box>

      {loading && <CircularProgress />}
      {!loading && (
        <Grid container spacing={3}>
          {data?.videos?.map((video: any) => (
            <Grid item xs={12} sm={6} md={4} key={video._id}>
              <Card sx={{ bgcolor: 'background.paper', position: 'relative', overflow: 'hidden' }}>
                {video.status === 'processing' && <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0 }} />}
                <Box sx={{ height: 140, bgcolor: 'grey.900', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {video.thumbnailUrl ? (
                    <img src={video.thumbnailUrl} alt={video.title} style={{ height: '100%', objectFit: 'cover', width: '100%' }} />
                  ) : (
                    <VideoLibraryIcon sx={{ fontSize: 48, color: 'grey.700' }} />
                  )}
                </Box>
                <CardContent>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>{video.title}</Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                    <Chip label={video.style} size="small" />
                    <Chip label={video.aspectRatio} size="small" variant="outlined" />
                    <Chip label={video.status} size="small" color={statusColor(video.status) as any} />
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {video.aspectRatio} • {new Date(video.createdAt).toLocaleDateString()}
                  </Typography>
                  <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between' }}>
                    {video.videoUrl && (
                      <Button size="small" startIcon={<PlayArrowIcon />} href={video.videoUrl} target="_blank">
                        View
                      </Button>
                    )}
                    <IconButton size="small" color="error" onClick={() => handleDelete(video._id)}>
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
          {(!data?.videos || data.videos.length === 0) && (
            <Grid item xs={12}>
              <Alert severity="info">No videos yet. Create your first video!</Alert>
            </Grid>
          )}
        </Grid>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Video</DialogTitle>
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
              <Select value={form.coachId} label="Coach" onChange={e => setForm({ ...form, coachId: e.target.value })}
                SelectProps={{ native: true }}>
                <option value="">Select coach...</option>
                {coachData?.coaches?.map((c: any) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Style</InputLabel>
              <Select value={form.style} label="Style" onChange={e => setForm({ ...form, style: e.target.value })}>
                {STYLES.map(s => <MenuItem key={s} value={s}>{s.replace('_', ' ')}</MenuItem>)}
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
                  <InputLabel>Aspect Ratio</InputLabel>
                  <Select value={form.aspectRatio} label="Aspect Ratio" onChange={e => setForm({ ...form, aspectRatio: e.target.value })}>
                    {RATIOS.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <TextField
              label="Narration Transcript"
              value={form.transcript}
              onChange={e => setForm({ ...form, transcript: e.target.value })}
              fullWidth
              multiline
              rows={3}
              placeholder="Enter the voice narration text..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={!form.title}>
            Generate Video
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}