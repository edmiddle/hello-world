import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Chip, Button, Grid,
  CircularProgress, Alert, Divider, Step, Stepper, StepLabel,
  Table, TableBody, TableCell, TableHead, TableRow, Paper,
} from '@mui/material';
import { ArrowBack, PlayArrow } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { reviewCyclesApi, assessmentsApi } from '../../services/api';
import { ReviewCycle, Assessment, CycleStatus } from '../../types';

const WORKFLOW_STEPS: CycleStatus[] = [
  'draft', 'planning', 'reviewer_assignment', 'in_progress',
  'calibration', 'awaiting_approval', 'finalized', 'completed', 'archived',
];

const STEP_LABELS = [
  'Draft', 'Planning', 'Reviewer Assignment', 'In Progress',
  'Calibration', 'Awaiting Approval', 'Finalized', 'Completed', 'Archived',
];

const NEXT_STATUS: Partial<Record<CycleStatus, CycleStatus>> = {
  draft: 'planning',
  planning: 'reviewer_assignment',
  reviewer_assignment: 'in_progress',
  in_progress: 'calibration',
  calibration: 'awaiting_approval',
  awaiting_approval: 'finalized',
  finalized: 'completed',
};

export default function ReviewCycleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [cycle, setCycle] = useState<ReviewCycle | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      reviewCyclesApi.getOne(id),
      assessmentsApi.getByCycle(id),
    ])
      .then(([c, a]) => { setCycle(c); setAssessments(a); })
      .catch(() => setError('Failed to load cycle details'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleTransition = async () => {
    if (!cycle || !id) return;
    const next = NEXT_STATUS[cycle.status];
    if (!next) return;
    setTransitioning(true);
    try {
      const updated = await reviewCyclesApi.transition(id, next);
      setCycle(updated);
    } catch {
      setError('Failed to advance workflow');
    } finally {
      setTransitioning(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!cycle) return null;

  const activeStep = WORKFLOW_STEPS.indexOf(cycle.status);
  const nextStatus = NEXT_STATUS[cycle.status];
  const submitted = assessments.filter((a) => !a.isDraft).length;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/review-cycles')} variant="text">
          Back
        </Button>
        <Typography variant="h4" sx={{ flex: 1 }}>{cycle.name}</Typography>
        {nextStatus && (
          <Button
            variant="contained"
            startIcon={<PlayArrow />}
            onClick={handleTransition}
            disabled={transitioning}
          >
            Advance to {STEP_LABELS[WORKFLOW_STEPS.indexOf(nextStatus)]}
          </Button>
        )}
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Workflow Progress</Typography>
          <Stepper activeStep={activeStep} alternativeLabel>
            {STEP_LABELS.map((label, i) => (
              <Step key={label} completed={i < activeStep}>
                <StepLabel
                  sx={{
                    '& .MuiStepLabel-label': { fontSize: 11, mt: 0.5 },
                  }}
                >
                  {label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </CardContent>
      </Card>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Cycle Details</Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                {[
                  { label: 'Status', value: <Chip label={cycle.status.replace(/_/g, ' ')} size="small" /> },
                  { label: 'Organization', value: cycle.organization?.name },
                  { label: 'Start Date', value: new Date(cycle.startDate).toLocaleDateString() },
                  { label: 'End Date', value: new Date(cycle.endDate).toLocaleDateString() },
                  { label: 'Calibration Date', value: cycle.calibrationDate ? new Date(cycle.calibrationDate).toLocaleDateString() : '—' },
                  { label: 'Approval Deadline', value: cycle.approvalDeadline ? new Date(cycle.approvalDeadline).toLocaleDateString() : '—' },
                  { label: 'Facilitator', value: cycle.facilitator ? `${cycle.facilitator.firstName} ${cycle.facilitator.lastName}` : '—' },
                ].map(({ label, value }) => (
                  <Grid item xs={6} key={label}>
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                    <Typography variant="body2" fontWeight={500}>{value}</Typography>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Assessment Progress</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h2" fontWeight={700} color="primary">
                  {assessments.length > 0 ? Math.round((submitted / assessments.length) * 100) : 0}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {submitted} of {assessments.length} submitted
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Assessments</Typography>
          <Paper variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Employee</TableCell>
                  <TableCell>Job Title</TableCell>
                  <TableCell>Reviewer</TableCell>
                  <TableCell>Performance</TableCell>
                  <TableCell>Potential</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {assessments.map((a) => (
                  <TableRow key={a.id} hover>
                    <TableCell>
                      {a.employee ? `${a.employee.firstName} ${a.employee.lastName}` : '—'}
                    </TableCell>
                    <TableCell>{a.employee?.jobTitle || '—'}</TableCell>
                    <TableCell>
                      {a.reviewer ? `${a.reviewer.firstName} ${a.reviewer.lastName}` : '—'}
                    </TableCell>
                    <TableCell>{a.performanceRating ?? '—'}</TableCell>
                    <TableCell>{a.potentialRating ?? '—'}</TableCell>
                    <TableCell>
                      <Chip
                        label={a.locked ? 'Locked' : a.isDraft ? 'Draft' : 'Submitted'}
                        size="small"
                        color={a.locked ? 'default' : a.isDraft ? 'warning' : 'success'}
                      />
                    </TableCell>
                  </TableRow>
                ))}
                {assessments.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Typography color="text.secondary" py={2}>No assessments found</Typography>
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
