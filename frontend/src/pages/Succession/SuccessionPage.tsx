import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Chip, Button, Grid,
  CircularProgress, LinearProgress, Divider, Avatar, Tooltip,
  Accordion, AccordionSummary, AccordionDetails, Alert,
} from '@mui/material';
import { ExpandMore, Add, Warning, CheckCircle, Schedule } from '@mui/icons-material';
import ReactECharts from 'echarts-for-react';
import { successionApi, dashboardsApi } from '../../services/api';
import { SuccessionPlan, ReadinessCategory } from '../../types';

const READINESS_META: Record<ReadinessCategory, { label: string; color: 'success' | 'info' | 'warning'; icon: React.ReactNode }> = {
  ready_now:          { label: 'Ready Now',      color: 'success', icon: <CheckCircle fontSize="small" /> },
  one_to_two_years:   { label: '1–2 Years',      color: 'info',    icon: <Schedule fontSize="small" /> },
  three_to_five_years:{ label: '3–5 Years',      color: 'warning', icon: <Schedule fontSize="small" /> },
};

const RISK_META: Record<string, { color: string; label: string }> = {
  critical:             { color: '#f44336', label: 'No Successor' },
  high:                 { color: '#ff5722', label: 'Emergency Only' },
  medium:               { color: '#ff9800', label: 'In Development' },
  low:                  { color: '#4caf50', label: 'Well Covered' },
};

interface BenchData {
  riskDistribution: Record<string, number>;
  plans: Array<{
    planId: string;
    targetRole: string;
    targetEmployee: string;
    organization: string;
    riskLevel: string;
    successorCount: number;
    successors: Array<{ name: string; jobTitle: string; readiness: string; rank: number; isEmergency: boolean }>;
  }>;
  totalCriticalRoles: number;
  coverageRate: number;
}

export default function SuccessionPage() {
  const [plans, setPlans] = useState<SuccessionPlan[]>([]);
  const [benchData, setBenchData] = useState<BenchData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      successionApi.getAll(),
      dashboardsApi.benchStrength(),
    ])
      .then(([p, b]) => { setPlans(p); setBenchData(b); })
      .catch(() => setError('Failed to load succession data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;

  const riskChartOption = benchData ? {
    series: [{
      type: 'pie',
      radius: ['45%', '70%'],
      label: { show: true, formatter: '{b}\n{c}' },
      data: [
        { value: benchData.riskDistribution.no_successor || 0,         name: 'No Successor',   itemStyle: { color: '#f44336' } },
        { value: benchData.riskDistribution.emergency_only || 0,       name: 'Emergency Only', itemStyle: { color: '#ff5722' } },
        { value: benchData.riskDistribution.development_pipeline || 0, name: 'In Development', itemStyle: { color: '#ff9800' } },
        { value: benchData.riskDistribution.ready_now || 0,            name: 'Well Covered',   itemStyle: { color: '#4caf50' } },
      ],
    }],
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { bottom: 0 },
  } : {};

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4">Succession Planning</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Critical role coverage and successor pipeline management
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />}>New Plan</Button>
      </Box>

      {benchData && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Succession Coverage</Typography>
                <Box sx={{ textAlign: 'center', py: 1 }}>
                  <Typography variant="h2" fontWeight={700} color={benchData.coverageRate >= 90 ? 'success.main' : benchData.coverageRate >= 70 ? 'warning.main' : 'error.main'}>
                    {benchData.coverageRate}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {benchData.plans.filter((p) => p.successorCount > 0).length} of {benchData.totalCriticalRoles} critical roles covered
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={benchData.coverageRate}
                  sx={{ height: 8, borderRadius: 4, mt: 1 }}
                  color={benchData.coverageRate >= 90 ? 'success' : benchData.coverageRate >= 70 ? 'warning' : 'error'}
                />
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={8}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Risk Distribution</Typography>
                <ReactECharts option={riskChartOption} style={{ height: 200 }} />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      <Box>
        {benchData?.plans.map((plan) => {
          const risk = RISK_META[plan.riskLevel] || RISK_META.medium;
          return (
            <Accordion key={plan.planId} sx={{ mb: 1, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderRadius: '12px !important', '&:before': { display: 'none' } }}>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, mr: 2 }}>
                  <Box
                    sx={{
                      width: 8, height: 48, borderRadius: 1,
                      bgcolor: risk.color, flexShrink: 0,
                    }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body1" fontWeight={600}>{plan.targetRole}</Typography>
                      <Chip
                        label={risk.label}
                        size="small"
                        sx={{ bgcolor: risk.color + '20', color: risk.color, fontWeight: 600 }}
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      Current: {plan.targetEmployee} · {plan.organization}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                    <Typography variant="h5" fontWeight={700}>{plan.successorCount}</Typography>
                    <Typography variant="caption" color="text.secondary">Successors</Typography>
                  </Box>
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Divider sx={{ mb: 2 }} />
                {plan.successors.length === 0 ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'error.main' }}>
                    <Warning fontSize="small" />
                    <Typography variant="body2">No successors identified. This role is at risk.</Typography>
                  </Box>
                ) : (
                  <Grid container spacing={2}>
                    {plan.successors.map((s, i) => {
                      const readinessMeta = READINESS_META[s.readiness as ReadinessCategory];
                      return (
                        <Grid item xs={12} sm={6} md={4} key={i}>
                          <Box
                            sx={{
                              border: '1px solid',
                              borderColor: 'divider',
                              borderRadius: 2,
                              p: 1.5,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1.5,
                            }}
                          >
                            <Box sx={{ position: 'relative' }}>
                              <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14 }}>
                                {s.name.split(' ').map((n) => n[0]).join('')}
                              </Avatar>
                              {s.isEmergency && (
                                <Tooltip title="Emergency Successor">
                                  <Box sx={{ position: 'absolute', top: -4, right: -4, bgcolor: '#f44336', borderRadius: '50%', width: 14, height: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Typography sx={{ fontSize: 8, color: 'white', fontWeight: 700 }}>E</Typography>
                                  </Box>
                                </Tooltip>
                              )}
                            </Box>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography variant="body2" fontWeight={600} noWrap>{s.name}</Typography>
                              <Typography variant="caption" color="text.secondary" noWrap>{s.jobTitle}</Typography>
                              {readinessMeta && (
                                <Chip
                                  icon={readinessMeta.icon}
                                  label={readinessMeta.label}
                                  size="small"
                                  color={readinessMeta.color}
                                  sx={{ mt: 0.5, height: 20, '& .MuiChip-label': { fontSize: 10 } }}
                                />
                              )}
                            </Box>
                          </Box>
                        </Grid>
                      );
                    })}
                  </Grid>
                )}
              </AccordionDetails>
            </Accordion>
          );
        })}
      </Box>
    </Box>
  );
}
