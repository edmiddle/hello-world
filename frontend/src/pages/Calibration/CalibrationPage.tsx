import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Button, Grid, CircularProgress,
  Alert, FormControl, InputLabel, Select, MenuItem, Chip, Tooltip,
  Table, TableBody, TableCell, TableHead, TableRow, Paper, TextField, Dialog,
  DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { Tune, Lock } from '@mui/icons-material';
import ReactECharts from 'echarts-for-react';
import { assessmentsApi, reviewCyclesApi } from '../../services/api';
import { Assessment, NineBoxEmployee, ReviewCycle } from '../../types';

const NINE_BOX_QUADRANTS: Record<string, { label: string; color: string }> = {
  '5,5': { label: 'Top Talent', color: '#1b5e20' },
  '5,4': { label: 'High Potential', color: '#2e7d32' },
  '4,5': { label: 'Rising Star', color: '#388e3c' },
  '4,4': { label: 'Key Player', color: '#43a047' },
  '3,3': { label: 'Core Contributor', color: '#1976d2' },
  '5,3': { label: 'Highly Skilled', color: '#0288d1' },
  '3,5': { label: 'Emerging Leader', color: '#0097a7' },
  '2,2': { label: 'Inconsistent Player', color: '#f57c00' },
  '1,1': { label: 'Needs Improvement', color: '#d32f2f' },
};

function getQuadrant(perf: number, pot: number): string {
  const p = Math.round(perf);
  const pt = Math.round(pot);
  const key = `${p},${pt}`;
  return NINE_BOX_QUADRANTS[key]?.label || 'Unknown';
}

export default function CalibrationPage() {
  const [cycles, setCycles] = useState<ReviewCycle[]>([]);
  const [selectedCycle, setSelectedCycle] = useState('');
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [nineBoxData, setNineBoxData] = useState<NineBoxEmployee[]>([]);
  const [loading, setLoading] = useState(true);
  const [calibrateDialog, setCalibrateDialog] = useState<{ open: boolean; assessment: Assessment | null }>({ open: false, assessment: null });
  const [calibForm, setCalibForm] = useState({ calibrationAdjustment: 0, calibrationNotes: '' });

  useEffect(() => {
    reviewCyclesApi.getAll().then((c: ReviewCycle[]) => {
      setCycles(c);
      const calibCycle = c.find((cy) => cy.status === 'calibration') || c[0];
      if (calibCycle) setSelectedCycle(calibCycle.id);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selectedCycle) return;
    Promise.all([
      assessmentsApi.getByCycle(selectedCycle),
      assessmentsApi.getNineBox(selectedCycle),
    ]).then(([a, nb]) => {
      setAssessments(a);
      setNineBoxData(nb);
    });
  }, [selectedCycle]);

  const handleCalibrate = async () => {
    if (!calibrateDialog.assessment) return;
    try {
      await assessmentsApi.calibrate(calibrateDialog.assessment.id, calibForm);
      const updated = await assessmentsApi.getByCycle(selectedCycle);
      const updatedNb = await assessmentsApi.getNineBox(selectedCycle);
      setAssessments(updated);
      setNineBoxData(updatedNb);
      setCalibrateDialog({ open: false, assessment: null });
    } catch {
      // silently ignore
    }
  };

  const scatterOption = {
    grid: { left: 60, right: 20, top: 20, bottom: 60 },
    xAxis: {
      type: 'value', name: 'Performance', nameLocation: 'center', nameGap: 40,
      min: 0.5, max: 5.5, splitNumber: 5,
      axisLabel: { formatter: (v: number) => ['', '1\nLow', '2', '3\nMid', '4', '5\nHigh'][Math.round(v)] || String(v) },
    },
    yAxis: {
      type: 'value', name: 'Potential', nameLocation: 'center', nameGap: 45,
      min: 0.5, max: 5.5, splitNumber: 5,
    },
    series: [{
      type: 'scatter',
      data: nineBoxData.map((d) => ({
        value: [d.performanceRating, d.potentialRating],
        name: d.employeeName,
        itemStyle: { color: d.retentionRisk === 'high' ? '#f44336' : d.retentionRisk === 'medium' ? '#ff9800' : '#4caf50' },
      })),
      symbolSize: 16,
      label: {
        show: true,
        formatter: (p: { name: string }) => p.name.split(' ')[1] || p.name,
        position: 'top', fontSize: 10,
      },
    }],
    tooltip: {
      formatter: (p: { name: string; value: number[]; data: { name: string } }) =>
        `<b>${p.data.name}</b><br/>Performance: ${p.value[0]}<br/>Potential: ${p.value[1]}`,
    },
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress /></Box>;

  const submitted = assessments.filter((a) => !a.isDraft);
  const calibrated = assessments.filter((a) => a.calibrationAdjustment !== 0 || a.calibrationNotes);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4">Calibration Board</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Review 9-box placement and calibrate ratings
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
              <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Submitted', value: submitted.length },
          { label: 'In 9-Box', value: nineBoxData.length },
          { label: 'Calibrated', value: calibrated.length },
        ].map((s) => (
          <Grid item xs={4} key={s.label}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" fontWeight={700} color="primary">{s.value}</Typography>
                <Typography variant="body2" color="text.secondary">{s.label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>9-Box Grid</Typography>
              <Box sx={{ position: 'relative' }}>
                <ReactECharts option={scatterOption} style={{ height: 400 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>9-Box Legend</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1 }}>
                {[
                  { label: 'Top Talent', color: '#1b5e20' },
                  { label: 'High Potential', color: '#2e7d32' },
                  { label: 'Rising Star', color: '#388e3c' },
                  { label: 'Key Player', color: '#43a047' },
                  { label: 'Core Contributor', color: '#1976d2' },
                  { label: 'Highly Skilled', color: '#0288d1' },
                  { label: 'Inconsistent', color: '#f57c00' },
                  { label: 'Developing', color: '#ff9800' },
                  { label: 'Risk', color: '#d32f2f' },
                ].map((item) => (
                  <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Box sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: item.color, flexShrink: 0 }} />
                    <Typography variant="caption" sx={{ lineHeight: 1.2 }}>{item.label}</Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Calibration Actions</Typography>
          <Paper variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Employee</TableCell>
                  <TableCell align="center">Performance</TableCell>
                  <TableCell align="center">Potential</TableCell>
                  <TableCell>9-Box Position</TableCell>
                  <TableCell align="center">Calibration Adj.</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {submitted.map((a) => (
                  <TableRow key={a.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={500}>
                        {a.employee ? `${a.employee.firstName} ${a.employee.lastName}` : '—'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">{a.employee?.jobTitle}</Typography>
                    </TableCell>
                    <TableCell align="center">{a.performanceRating ?? '—'}</TableCell>
                    <TableCell align="center">{a.potentialRating ?? '—'}</TableCell>
                    <TableCell>
                      {a.performanceRating && a.potentialRating ? (
                        <Chip
                          label={getQuadrant(
                            a.performanceRating + (a.calibrationAdjustment || 0),
                            a.potentialRating,
                          )}
                          size="small"
                          sx={{ bgcolor: '#e3f2fd', color: '#1565c0' }}
                        />
                      ) : '—'}
                    </TableCell>
                    <TableCell align="center">
                      {a.calibrationAdjustment !== 0 ? (
                        <Chip
                          label={`${a.calibrationAdjustment > 0 ? '+' : ''}${a.calibrationAdjustment}`}
                          size="small"
                          color={a.calibrationAdjustment > 0 ? 'success' : 'warning'}
                        />
                      ) : '—'}
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title={a.locked ? 'Locked' : 'Calibrate'}>
                        <span>
                          <Button
                            size="small"
                            startIcon={a.locked ? <Lock /> : <Tune />}
                            disabled={a.locked}
                            onClick={() => {
                              setCalibrateDialog({ open: true, assessment: a });
                              setCalibForm({
                                calibrationAdjustment: a.calibrationAdjustment || 0,
                                calibrationNotes: a.calibrationNotes || '',
                              });
                            }}
                          >
                            Calibrate
                          </Button>
                        </span>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </CardContent>
      </Card>

      <Dialog open={calibrateDialog.open} onClose={() => setCalibrateDialog({ open: false, assessment: null })} maxWidth="sm" fullWidth>
        <DialogTitle>
          Calibrate: {calibrateDialog.assessment?.employee
            ? `${calibrateDialog.assessment.employee.firstName} ${calibrateDialog.assessment.employee.lastName}`
            : ''}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <Typography variant="body2" gutterBottom>
              Calibration Adjustment (–2 to +2)
            </Typography>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <Select
                value={calibForm.calibrationAdjustment}
                onChange={(e) => setCalibForm({ ...calibForm, calibrationAdjustment: Number(e.target.value) })}
              >
                {[-2, -1, 0, 1, 2].map((v) => (
                  <MenuItem key={v} value={v}>
                    {v > 0 ? `+${v}` : v === 0 ? 'No adjustment' : `${v}`}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth multiline rows={3} label="Calibration Notes"
              value={calibForm.calibrationNotes}
              onChange={(e) => setCalibForm({ ...calibForm, calibrationNotes: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCalibrateDialog({ open: false, assessment: null })}>Cancel</Button>
          <Button variant="contained" onClick={handleCalibrate}>Apply Calibration</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
