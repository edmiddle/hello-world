import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Tabs, Tab, Table,
  TableBody, TableCell, TableHead, TableRow, Paper, Chip,
  Avatar, CircularProgress, Alert, Button, Grid,
} from '@mui/material';
import { Add } from '@mui/icons-material';
import { authApi, organizationsApi, auditLogsApi } from '../../services/api';
import { User, Organization, AuditLog } from '../../types';

const ROLE_COLORS: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  system_admin: 'error',
  hrbp: 'primary',
  executive: 'secondary',
  reviewer: 'info',
  facilitator: 'warning',
  viewer: 'default',
};

export default function AdminPage() {
  const [tab, setTab] = useState(0);
  const [users, setUsers] = useState<User[]>([]);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      authApi.users(),
      organizationsApi.getAll(),
      auditLogsApi.getAll(undefined, 50),
    ])
      .then(([u, o, a]) => { setUsers(u); setOrgs(o); setAuditLogs(a); })
      .catch(() => setError('Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress /></Box>;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4">Administration</Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>
          Manage users, roles, organizations, and audit logs
        </Typography>
      </Box>

      {error && <Alert severity="warning" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Total Users', value: users.length, color: '#2196f3' },
          { label: 'Organizations', value: orgs.length, color: '#4caf50' },
          { label: 'Audit Entries', value: auditLogs.length, color: '#ff9800' },
        ].map((s) => (
          <Grid item xs={4} key={s.label}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" fontWeight={700} sx={{ color: s.color }}>{s.value}</Typography>
                <Typography variant="body2" color="text.secondary">{s.label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)}>
            <Tab label="Users & Roles" />
            <Tab label="Organizations" />
            <Tab label="Audit Log" />
          </Tabs>
        </Box>
        <CardContent>
          {tab === 0 && (
            <>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                <Button variant="outlined" startIcon={<Add />} size="small">Add User</Button>
              </Box>
              <Paper variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>User</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell align="center">Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: 'primary.main' }}>
                              {user.firstName?.[0]}{user.lastName?.[0]}
                            </Avatar>
                            <Typography variant="body2" fontWeight={500}>
                              {user.firstName} {user.lastName}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell><Typography variant="body2">{user.email}</Typography></TableCell>
                        <TableCell>
                          <Chip
                            label={user.role.replace('_', ' ')}
                            size="small"
                            color={ROLE_COLORS[user.role] || 'default'}
                            sx={{ textTransform: 'capitalize', fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Chip label="Active" size="small" color="success" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            </>
          )}

          {tab === 1 && (
            <>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                <Button variant="outlined" startIcon={<Add />} size="small">Add Organization</Button>
              </Box>
              <Paper variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Code</TableCell>
                      <TableCell>Parent</TableCell>
                      <TableCell>Effective From</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orgs.map((org) => (
                      <TableRow key={org.id} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={500}>{org.name}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip label={org.code} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {orgs.find((o) => o.id === org.parentId)?.name || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {new Date(org.effectiveStartDate).toLocaleDateString()}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            </>
          )}

          {tab === 2 && (
            <Paper variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Timestamp</TableCell>
                    <TableCell>User</TableCell>
                    <TableCell>Action</TableCell>
                    <TableCell>Entity</TableCell>
                    <TableCell>Details</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {auditLogs.map((log) => (
                    <TableRow key={log.id} hover>
                      <TableCell>
                        <Typography variant="caption">
                          {new Date(log.createdAt).toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{log.userEmail || '—'}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={log.action}
                          size="small"
                          color={log.action === 'CREATE' ? 'success' : log.action === 'DELETE' ? 'error' : 'info'}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{log.entityType}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
                          {log.newValues ? JSON.stringify(log.newValues).slice(0, 60) : '—'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                  {auditLogs.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        <Typography color="text.secondary" py={2}>No audit entries</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Paper>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
