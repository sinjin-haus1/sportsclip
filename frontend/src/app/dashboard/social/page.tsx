'use client';
import { useState } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';
import {
  Box, Typography, Card, Button, Grid, TextField,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Table, TableBody, TableCell, TableHead, TableRow, IconButton,
  Chip, CircularProgress, Switch, FormControlLabel,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import LinkIcon from '@mui/icons-material/Link';
import ShareIcon from '@mui/icons-material/Share';

const GET_ACCOUNTS = gql`
  query GetAccounts {
    accounts {
      _id
      coachId
      platform
      isActive
      connectedAt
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

const CREATE_ACCOUNT = gql`
  mutation CreateAccount($input: CreateAccountInput!) {
    createAccount(input: $input) {
      _id
      platform
      isActive
    }
  }
`;

const DELETE_ACCOUNT = gql`
  mutation DeleteAccount($id: String!) {
    deleteAccount(id: $id)
  }
`;

const TOGGLE_ACCOUNT = gql`
  mutation ToggleAccount($id: String!, $isActive: Boolean!) {
    updateAccount(id: $id, input: { isActive: $isActive }) {
      _id
      isActive
    }
  }
`;

const GET_POSTS = gql`
  query GetSocialPosts {
    socialPosts {
      _id
      videoId
      coachId
      platform
      status
      postUrl
      createdAt
    }
  }
`;

const PLATFORMS = ['tiktok', 'instagram', 'youtube'];

const platformColor = (p: string) => {
  switch (p) {
    case 'tiktok': return 'error';
    case 'instagram': return 'secondary';
    case 'youtube': return 'error';
    default: return 'default';
  }
};

const platformIcon = (p: string) => {
  switch (p) {
    case 'tiktok': return '🎵';
    case 'instagram': return '📸';
    case 'youtube': return '▶️';
    default: return '🌐';
  }
};

export default function SocialPage() {
  const { data: accountsData, loading: accountsLoading, refetch: refetchAccounts } = useQuery(GET_ACCOUNTS);
  const { data: coachesData } = useQuery(GET_COACHES);
  const { data: postsData } = useQuery(GET_POSTS);
  const [createAccount] = useMutation(CREATE_ACCOUNT);
  const [deleteAccount] = useMutation(DELETE_ACCOUNT);
  const [toggleAccount] = useMutation(TOGGLE_ACCOUNT);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ coachId: '', platform: 'tiktok', accessToken: '' });

  const handleCreate = async () => {
    if (!form.coachId || !form.platform) return;
    await createAccount({ variables: { input: form } });
    setOpen(false);
    setForm({ coachId: '', platform: 'tiktok', accessToken: '' });
    refetchAccounts();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Remove this social account?')) {
      await deleteAccount({ variables: { id } });
      refetchAccounts();
    }
  };

  const handleToggle = async (id: string, currentActive: boolean) => {
    await toggleAccount({ variables: { id, isActive: !currentActive } });
    refetchAccounts();
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 3 }}>Social Accounts</Typography>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h6">Connected Accounts</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          Connect Account
        </Button>
      </Box>

      {accountsLoading && <CircularProgress />}
      {!accountsLoading && (
        <Card sx={{ mb: 4 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'divider' }}>
                <TableCell>Platform</TableCell>
                <TableCell>Coach</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Connected</TableCell>
                <TableCell>Active</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {accountsData?.accounts?.map((account: any) => {
                const coach = coachesData?.coaches?.find((c: any) => c._id === account.coachId);
                return (
                  <TableRow key={account._id}>
                    <TableCell>
                      <Chip
                        icon={<span>{platformIcon(account.platform)}</span>}
                        label={account.platform}
                        color={platformColor(account.platform) as any}
                        sx={{ textTransform: 'capitalize' }}
                      />
                    </TableCell>
                    <TableCell>{coach?.name || account.coachId}</TableCell>
                    <TableCell>
                      <Chip label={account.isActive ? 'connected' : 'disconnected'} size="small"
                        color={account.isActive ? 'success' : 'default'} />
                    </TableCell>
                    <TableCell>{new Date(account.connectedAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Switch checked={account.isActive} onChange={() => handleToggle(account._id, account.isActive)} />
                    </TableCell>
                    <TableCell>
                      <IconButton color="error" size="small" onClick={() => handleDelete(account._id)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
              {(!accountsData?.accounts || accountsData.accounts.length === 0) && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                      No social accounts connected yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      <Typography variant="h6" sx={{ mb: 2 }}>Recent Posts</Typography>
      <Card>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: 'divider' }}>
              <TableCell>Platform</TableCell>
              <TableCell>Video ID</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Post URL</TableCell>
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {postsData?.socialPosts?.map((post: any) => (
              <TableRow key={post._id}>
                <TableCell>
                  <Chip label={post.platform} size="small" sx={{ textTransform: 'capitalize' }} />
                </TableCell>
                <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{post.videoId}</TableCell>
                <TableCell>
                  <Chip label={post.status} size="small"
                    color={post.status === 'posted' ? 'success' : post.status === 'failed' ? 'error' : 'default'} />
                </TableCell>
                <TableCell>
                  {post.postUrl ? (
                    <Button size="small" startIcon={<ShareIcon />} href={post.postUrl} target="_blank">
                      View
                    </Button>
                  ) : '—'}
                </TableCell>
                <TableCell>{new Date(post.createdAt).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
            {(!postsData?.socialPosts || postsData.socialPosts.length === 0) && (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                    No posts yet.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Connect Social Account</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              select
              label="Platform"
              value={form.platform}
              onChange={e => setForm({ ...form, platform: e.target.value })}
              fullWidth
              SelectProps={{ native: true }}>
              {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
            </TextField>
            <TextField
              select
              label="Coach"
              value={form.coachId}
              onChange={e => setForm({ ...form, coachId: e.target.value })}
              fullWidth
              SelectProps={{ native: true }}>
              <option value="">Select coach...</option>
              {coachesData?.coaches?.map((c: any) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </TextField>
            <TextField
              label="Access Token"
              value={form.accessToken}
              onChange={e => setForm({ ...form, accessToken: e.target.value })}
              fullWidth
              helperText="Paste the OAuth access token from the platform"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={!form.coachId}>
            Connect
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}