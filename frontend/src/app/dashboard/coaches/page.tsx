'use client';
import { useState, useEffect } from 'react';
import {
  ApolloClient,
  InMemoryCache,
  useQuery,
  useMutation,
  gql,
} from '@apollo/client';
import {
  Box, Typography, Card, CardContent, Button, Grid, TextField,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Table, TableBody, TableCell, TableHead, TableRow, IconButton,
  Chip, CircularProgress, Alert,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SportsBasketballIcon from '@mui/icons-material/SportsBasketball';

const GET_COACHES = gql`
  query GetCoaches {
    coaches {
      _id
      name
      email
      sport
      createdAt
    }
  }
`;

const CREATE_COACH = gql`
  mutation CreateCoach($input: CreateCoachInput!) {
    createCoach(input: $input) {
      _id
      name
      email
      sport
    }
  }
`;

const UPDATE_COACH = gql`
  mutation UpdateCoach($id: String!, $input: UpdateCoachInput!) {
    updateCoach(id: $id, input: $input) {
      _id
      name
      email
      sport
    }
  }
`;

const DELETE_COACH = gql`
  mutation DeleteCoach($id: String!) {
    deleteCoach(id: $id)
  }
`;

const SPORTS = ['basketball', 'football', 'soccer', 'baseball', 'tennis', 'volleyball', 'hockey', 'golf'];

export default function CoachesPage() {
  const { data, loading, refetch } = useQuery(GET_COACHES);
  const [createCoach] = useMutation(CREATE_COACH);
  const [updateCoach] = useMutation(UPDATE_COACH);
  const [deleteCoach] = useMutation(DELETE_COACH);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', sport: 'basketball' });

  const handleSave = async () => {
    try {
      if (editingId) {
        await updateCoach({ variables: { id: editingId, input: form } });
      } else {
        await createCoach({ variables: { input: form } });
      }
      setOpen(false);
      setForm({ name: '', email: '', sport: 'basketball' });
      setEditingId(null);
      refetch();
    } catch (e) {
      console.error(e);
    }
  };

  const handleEdit = (coach: any) => {
    setForm({ name: coach.name, email: coach.email, sport: coach.sport });
    setEditingId(coach._id);
    setOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this coach?')) {
      await deleteCoach({ variables: { id } });
      refetch();
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>Coaches</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setEditingId(null); setForm({ name: '', email: '', sport: 'basketball' }); setOpen(true); }}>
          Add Coach
        </Button>
      </Box>

      {loading && <CircularProgress />}
      {!loading && (
        <Card>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'divider' }}>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Sport</TableCell>
                <TableCell>Created</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data?.coaches?.map((coach: any) => (
                <TableRow key={coach._id}>
                  <TableCell sx={{ fontWeight: 'bold' }}>{coach.name}</TableCell>
                  <TableCell>{coach.email}</TableCell>
                  <TableCell>
                    <Chip label={coach.sport} size="small" sx={{ textTransform: 'capitalize' }} />
                  </TableCell>
                  <TableCell>{new Date(coach.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleEdit(coach)} size="small"><EditIcon /></IconButton>
                    <IconButton onClick={() => handleDelete(coach._id)} size="small" color="error"><DeleteIcon /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {(!data?.coaches || data.coaches.length === 0) && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                      No coaches yet. Add your first coach!
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? 'Edit Coach' : 'Add Coach'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField label="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} fullWidth />
            <TextField label="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} fullWidth />
            <TextField select label="Sport" value={form.sport} onChange={e => setForm({ ...form, sport: e.target.value })} fullWidth SelectProps={{ native: true }}>
              {SPORTS.map(s => <option key={s} value={s}>{s}</option>)}
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={!form.name || !form.email}>
            {editingId ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}