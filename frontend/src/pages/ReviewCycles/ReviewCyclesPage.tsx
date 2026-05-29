import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Chip, Button, Grid,
  CircularProgress, Alert, Avatar, LinearProgress, Tooltip,
} from '@mui/material';
import { Add, ArrowForward, CalendarToday } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { reviewCyclesApi } from '../../services/api';
import { ReviewCycle, CycleStatus } from '../../types';

const STATUS_META: Record<CycleStatus, { label: string; color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'; step: number }> = {
  draft:               { label: 'Draft',               color: 'default',   step: 0 },
  planning:            { label: 'Planning',             color: 'info',      step: 1 },
  reviewer_assignment: { label: 'Assigning Reviewers',  color: 'info',      step: 2 },
  in_progress:         { label: 'In Progress',          color: 'success',   step: 3 },
  calibration:         { label: 'Calibration',          color: 'warning',   step: 4 },
  awaiting_approval:   { label: 'Awaiting Approval',    color: 'warning',   step: 5 },
  finalized:           { label: 'Finalized',            color: 'primary',   step: 6 },
  completed:           { label: 'Completed',            color: 'secondary', step: 7 },
  archived:            { label: 'Archived',             color: 'default',   step: 8 },
};

const STEPS = ['Draft', 'Planning', 'Assigning', 'In Progress', 'Calibration', 'Approval', 'Finalized', 'Completed', 'Archived'];

export default function ReviewCyclesPage() {
  const [cycles, setCycles] = useState<ReviewCycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    reviewCyclesApi
      .getAll()
      .then(setCycles)
      .catch(() => setError('Failed to load review cycles'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress /></Box>;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4">Review Cycles</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Manage and monitor talent review cycles across the organization
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />}>
          New Cycle
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2}>
        {cycles.map((cycle) => {
          const meta = STATUS_META[cycle.status];
          const progress = Math.round((meta.step / (STEPS.length - 1)) * 100);
          return (
            <Grid item xs={12} key={cycle.id}>
              <Card
                sx={{ cursor: 'pointer', '&:hover': { boxShadow: 4 }, transition: 'box-shadow 0.2s' }}
                onClick={() => navigate(`/review-cycles/${cycle.id}`)}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Typography variant="h6">{cycle.name}</Typography>
                        <Chip
                          label={meta.label}
                          color={meta.color}
                          size="small"
                          sx={{ fontWeight: 600 }}
                        />
                      </Box>
                      {cycle.description && (
                        <Typography variant="body2" color="text.secondary">
                          {cycle.description}
                        </Typography>
                      )}
                    </Box>
                    <Tooltip title="View Details">
                      <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32, cursor: 'pointer' }}>
                        <ArrowForward fontSize="small" />
                      </Avatar>
                    </Tooltip>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 3, mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <CalendarToday fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(cycle.startDate).toLocaleDateString()} –{' '}
                        {new Date(cycle.endDate).toLocaleDateString()}
                      </Typography>
                    </Box>
                    {cycle.organization && (
                      <Typography variant="caption" color="text.secondary">
                        {cycle.organization.name}
                      </Typography>
                    )}
                    {cycle.facilitator && (
                      <Typography variant="caption" color="text.secondary">
                        Facilitator: {cycle.facilitator.firstName} {cycle.facilitator.lastName}
                      </Typography>
                    )}
                  </Box>

                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption" color="text.secondary">Workflow Progress</Typography>
                      <Typography variant="caption" fontWeight={600}>{meta.label}</Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={progress}
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                      {['Draft', 'Active', 'Calibration', 'Finalized'].map((s) => (
                        <Typography key={s} variant="caption" color="text.secondary">{s}</Typography>
                      ))}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
        {cycles.length === 0 && !error && (
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 6 }}>
                <Typography variant="h6" color="text.secondary">No review cycles found</Typography>
                <Typography variant="body2" color="text.secondary" mt={1}>
                  Create your first review cycle to get started
                </Typography>
                <Button variant="contained" startIcon={<Add />} sx={{ mt: 2 }}>
                  Create Review Cycle
                </Button>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
