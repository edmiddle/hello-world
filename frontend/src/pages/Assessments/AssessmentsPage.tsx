import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Chip, Button, Grid,
  CircularProgress, Alert, FormControl, InputLabel, Select, MenuItem,
  Table, TableBody, TableCell, TableHead, TableRow, Paper, Avatar, Rating,
} from '@mui/material';
import { Edit, CheckCircle, Lock } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { assessmentsApi, reviewCyclesApi } from '../../services/api';
import { Assessment, ReviewCycle } from '../../types';

export default function AssessmentsPage() {
  const [cycles, setCycles] = useState<ReviewCycle[]>([]);
  const [selectedCycle, setSelectedCycle] = useState('');
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    reviewCyclesApi.getAll().then((c: ReviewCycle[]) => {
      setCycles(c);
      if (c.length > 0) {
        const active = c.find(
          (cy) => cy.status === 'in_progress' || cy.status === 'calibration',
        ) || c[0];
        setSelectedCycle(active.id);
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selectedCycle) return;
    assessmentsApi.getByCycle(selectedCycle).then(setAssessments);
  }, [selectedCycle]);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress /></Box>;

  const retentionColor = { low: 'success', medium: 'warning', high: 'error' } as const;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4">Assessments</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Review and manage employee talent assessments
          </Typography>
        </Box>
        <FormControl size="small" sx={{ minWidth: 280 }}>
          <InputLabel>Review Cycle</InputLabel>
          <Select
            value={selectedCycle}
            onChange={(e) => setSelectedCycle(e.target.value)}
            label="Review Cycle"
          >
            {cycles.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Total', value: assessments.length, color: '#2196f3' },
          { label: 'Submitted', value: assessments.filter((a) => !a.isDraft).length, color: '#4caf50' },
          { label: 'Drafts', value: assessments.filter((a) => a.isDraft).length, color: '#ff9800' },
          { label: 'Locked', value: assessments.filter((a) => a.locked).length, color: '#9e9e9e' },
        ].map((stat) => (
          <Grid item xs={6} sm={3} key={stat.label}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" fontWeight={700} sx={{ color: stat.color }}>
                  {stat.value}
                </Typography>
                <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card>
        <CardContent>
          <Paper variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Employee</TableCell>
                  <TableCell>Job Title</TableCell>
                  <TableCell align="center">Performance</TableCell>
                  <TableCell align="center">Potential</TableCell>
                  <TableCell align="center">Retention Risk</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {assessments.map((a) => (
                  <TableRow key={a.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: 'primary.main' }}>
                          {a.employee?.firstName?.[0]}{a.employee?.lastName?.[0]}
                        </Avatar>
                        <Typography variant="body2" fontWeight={500}>
                          {a.employee ? `${a.employee.firstName} ${a.employee.lastName}` : '—'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{a.employee?.jobTitle || '—'}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      {a.performanceRating
                        ? <Rating value={a.performanceRating} max={5} readOnly size="small" />
                        : <Typography color="text.secondary">—</Typography>}
                    </TableCell>
                    <TableCell align="center">
                      {a.potentialRating
                        ? <Rating value={a.potentialRating} max={5} readOnly size="small" />
                        : <Typography color="text.secondary">—</Typography>}
                    </TableCell>
                    <TableCell align="center">
                      {a.retentionRisk ? (
                        <Chip
                          label={a.retentionRisk}
                          size="small"
                          color={retentionColor[a.retentionRisk]}
                          sx={{ textTransform: 'capitalize' }}
                        />
                      ) : '—'}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        icon={a.locked ? <Lock fontSize="small" /> : a.isDraft ? undefined : <CheckCircle fontSize="small" />}
                        label={a.locked ? 'Locked' : a.isDraft ? 'Draft' : 'Submitted'}
                        size="small"
                        color={a.locked ? 'default' : a.isDraft ? 'warning' : 'success'}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        startIcon={<Edit />}
                        disabled={a.locked}
                        onClick={() => navigate(`/assessments/${a.id}`)}
                      >
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {assessments.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Typography color="text.secondary" py={2}>
                        No assessments for this cycle
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Paper>
        </CardContent>
      </Card>
    </Box>
  );
}
