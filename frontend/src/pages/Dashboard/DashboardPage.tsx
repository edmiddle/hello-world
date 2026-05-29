import React, { useEffect, useState } from 'react';
import {
  Grid, Card, CardContent, Typography, Box, LinearProgress,
  Chip, CircularProgress, Alert, Divider,
} from '@mui/material';
import {
  People, Loop, AccountTree, TrendingUp, CheckCircle, Warning,
} from '@mui/icons-material';
import ReactECharts from 'echarts-for-react';
import { dashboardsApi } from '../../services/api';
import { ExecutiveDashboard, CycleStatus } from '../../types';

const STATUS_COLORS: Record<CycleStatus, string> = {
  draft: '#9e9e9e',
  planning: '#2196f3',
  reviewer_assignment: '#03a9f4',
  in_progress: '#4caf50',
  calibration: '#ff9800',
  awaiting_approval: '#f44336',
  finalized: '#9c27b0',
  completed: '#607d8b',
  archived: '#bdbdbd',
};

function StatCard({
  title, value, icon, color, subtitle,
}: {
  title: string; value: string | number; icon: React.ReactNode;
  color: string; subtitle?: string;
}) {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing={0.5}>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight={700} mt={0.5}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" mt={0.5}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              width: 48, height: 48, borderRadius: 2,
              bgcolor: `${color}20`, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Box sx={{ color }}>{icon}</Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

function BenchStrengthGauge({ rate }: { rate: number }) {
  const option = {
    series: [
      {
        type: 'gauge',
        startAngle: 200,
        endAngle: -20,
        min: 0,
        max: 100,
        radius: '90%',
        pointer: { show: true, length: '60%', width: 6 },
        axisLine: {
          lineStyle: {
            width: 20,
            color: [
              [0.4, '#f44336'],
              [0.7, '#ff9800'],
              [1, '#4caf50'],
            ],
          },
        },
        axisTick: { show: false },
        splitLine: { length: 15, lineStyle: { width: 2, color: '#999' } },
        axisLabel: { distance: 25, color: '#999', fontSize: 12 },
        detail: {
          valueAnimation: true,
          formatter: '{value}%',
          color: 'inherit',
          fontSize: 24,
          fontWeight: 700,
          offsetCenter: [0, '60%'],
        },
        data: [{ value: rate, name: 'Coverage' }],
      },
    ],
  };
  return <ReactECharts option={option} style={{ height: 200 }} />;
}

export default function DashboardPage() {
  const [data, setData] = useState<ExecutiveDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dashboardsApi
      .executive()
      .then(setData)
      .catch(() => setError('Failed to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return null;

  const benchOption = {
    legend: { bottom: 0, textStyle: { fontSize: 12 } },
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        label: { show: false },
        data: [
          { value: data.benchStrength.readyNow, name: 'Ready Now', itemStyle: { color: '#4caf50' } },
          { value: data.benchStrength.oneToTwoYears, name: '1–2 Years', itemStyle: { color: '#2196f3' } },
          { value: data.benchStrength.threeToFiveYears, name: '3–5 Years', itemStyle: { color: '#ff9800' } },
        ],
      },
    ],
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
  };

  const cycleStatusOption = {
    series: [
      {
        type: 'pie',
        radius: '60%',
        label: { show: true, formatter: '{b}: {c}' },
        data: [
          { value: data.cycleSummary.draft, name: 'Draft', itemStyle: { color: '#9e9e9e' } },
          { value: data.cycleSummary.active, name: 'Active', itemStyle: { color: '#4caf50' } },
          { value: data.cycleSummary.completed, name: 'Completed', itemStyle: { color: '#2196f3' } },
        ],
      },
    ],
    tooltip: { trigger: 'item' },
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4">Executive Dashboard</Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>
          Organization-wide talent review and succession overview
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Employees"
            value={data.summary.totalEmployees}
            icon={<People />}
            color="#2196f3"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Review Cycles"
            value={data.summary.activeCycles}
            icon={<Loop />}
            color="#4caf50"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Critical Roles Covered"
            value={`${data.summary.coveredCriticalRoles}/${data.summary.totalCriticalRoles}`}
            icon={<AccountTree />}
            color="#ff9800"
            subtitle={`${data.summary.successionCoverageRate}% coverage rate`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Succession Pipeline"
            value={data.benchStrength.total}
            icon={<TrendingUp />}
            color="#9c27b0"
            subtitle={`${data.benchStrength.readyNow} ready now`}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Succession Coverage</Typography>
              <BenchStrengthGauge rate={data.summary.successionCoverageRate} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Bench Strength by Readiness</Typography>
              <ReactECharts option={benchOption} style={{ height: 220 }} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Review Cycle Status</Typography>
              <ReactECharts option={cycleStatusOption} style={{ height: 220 }} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Active Cycle Completion</Typography>
          <Divider sx={{ mb: 2 }} />
          {data.cycleCompletion.length === 0 ? (
            <Typography color="text.secondary">No active cycles</Typography>
          ) : (
            data.cycleCompletion.map((cycle) => (
              <Box key={cycle.cycleId} sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Box>
                    <Typography variant="body1" fontWeight={600}>{cycle.cycleName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Due: {new Date(cycle.endDate).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={cycle.status.replace(/_/g, ' ')}
                      size="small"
                      sx={{
                        bgcolor: STATUS_COLORS[cycle.status] + '20',
                        color: STATUS_COLORS[cycle.status],
                        fontWeight: 600,
                        textTransform: 'capitalize',
                      }}
                    />
                    {cycle.completionRate >= 100
                      ? <CheckCircle color="success" fontSize="small" />
                      : cycle.completionRate < 50
                      ? <Warning color="warning" fontSize="small" />
                      : null}
                    <Typography variant="body2" fontWeight={700} color={cycle.completionRate < 50 ? 'warning.main' : 'success.main'}>
                      {cycle.completionRate}%
                    </Typography>
                  </Box>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={cycle.completionRate}
                  sx={{
                    height: 8, borderRadius: 4,
                    bgcolor: 'grey.200',
                    '& .MuiLinearProgress-bar': {
                      bgcolor: cycle.completionRate < 50 ? 'warning.main' : 'success.main',
                    },
                  }}
                />
                <Typography variant="caption" color="text.secondary" mt={0.5} display="block">
                  {cycle.submittedAssessments} of {cycle.totalAssessments} assessments submitted
                </Typography>
              </Box>
            ))
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
