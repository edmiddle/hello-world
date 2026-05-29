import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Button, Grid, Alert,
  CircularProgress, Slider, FormControl, InputLabel, Select,
  MenuItem, TextField, Divider, Chip,
} from '@mui/material';
import { ArrowBack, Save, Send } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { assessmentsApi } from '../../services/api';
import { Assessment } from '../../types';

const RATING_MARKS = [
  { value: 1, label: '1\nLow' },
  { value: 2, label: '2' },
  { value: 3, label: '3\nMid' },
  { value: 4, label: '4' },
  { value: 5, label: '5\nHigh' },
];

function RatingSlider({ label, value, onChange, disabled }: {
  label: string; value: number | null; onChange: (v: number) => void; disabled?: boolean;
}) {
  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="body2" fontWeight={600}>{label}</Typography>
        {value !== null && (
          <Chip label={value} size="small" color="primary" sx={{ minWidth: 32 }} />
        )}
      </Box>
      <Slider
        value={value ?? 3}
        min={1}
        max={5}
        step={1}
        marks={RATING_MARKS}
        disabled={disabled}
        onChange={(_, v) => onChange(v as number)}
        sx={{ '& .MuiSlider-markLabel': { fontSize: 11 } }}
      />
    </Box>
  );
}

export default function AssessmentFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState({
    performanceRating: 3,
    potentialRating: 3,
    leadershipRating: 3,
    valuesAlignmentRating: 3,
    learningAgilityRating: 3,
    retentionRisk: 'low' as 'low' | 'medium' | 'high',
    mobilityFlag: false,
    strengthsComments: '',
    developmentComments: '',
    overallComments: '',
  });

  useEffect(() => {
    if (!id) return;
    assessmentsApi.getOne(id).then((a: Assessment) => {
      setAssessment(a);
      setForm({
        performanceRating: a.performanceRating ?? 3,
        potentialRating: a.potentialRating ?? 3,
        leadershipRating: a.leadershipRating ?? 3,
        valuesAlignmentRating: a.valuesAlignmentRating ?? 3,
        learningAgilityRating: a.learningAgilityRating ?? 3,
        retentionRisk: a.retentionRisk ?? 'low',
        mobilityFlag: a.mobilityFlag ?? false,
        strengthsComments: a.strengthsComments ?? '',
        developmentComments: a.developmentComments ?? '',
        overallComments: a.overallComments ?? '',
      });
    }).catch(() => setError('Failed to load assessment')).finally(() => setLoading(false));
  }, [id]);

  const handleSave = async (submit = false) => {
    if (!id) return;
    setSaving(true);
    try {
      await assessmentsApi.update(id, form);
      if (submit) {
        await assessmentsApi.submit(id);
        setSuccess('Assessment submitted successfully');
      } else {
        setSuccess('Draft saved');
      }
      const updated = await assessmentsApi.getOne(id);
      setAssessment(updated);
    } catch {
      setError('Failed to save assessment');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress /></Box>;
  if (!assessment) return <Alert severity="error">Assessment not found</Alert>;

  const disabled = assessment.locked;
  const employee = assessment.employee;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/assessments')} variant="text">
          Back
        </Button>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h4">
            Assessment: {employee ? `${employee.firstName} ${employee.lastName}` : '—'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {employee?.jobTitle} · {employee?.jobFamily}
          </Typography>
        </Box>
        <Chip
          label={assessment.locked ? 'Locked' : assessment.isDraft ? 'Draft' : 'Submitted'}
          color={assessment.locked ? 'default' : assessment.isDraft ? 'warning' : 'success'}
        />
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>{success}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Core Ratings</Typography>
              <Divider sx={{ mb: 3 }} />
              <RatingSlider label="Performance Rating" value={form.performanceRating} onChange={(v) => setForm({ ...form, performanceRating: v })} disabled={disabled} />
              <RatingSlider label="Leadership Potential" value={form.potentialRating} onChange={(v) => setForm({ ...form, potentialRating: v })} disabled={disabled} />
            </CardContent>
          </Card>

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Additional Dimensions</Typography>
              <Divider sx={{ mb: 3 }} />
              <RatingSlider label="Leadership Rating" value={form.leadershipRating} onChange={(v) => setForm({ ...form, leadershipRating: v })} disabled={disabled} />
              <RatingSlider label="Values Alignment" value={form.valuesAlignmentRating} onChange={(v) => setForm({ ...form, valuesAlignmentRating: v })} disabled={disabled} />
              <RatingSlider label="Learning Agility" value={form.learningAgilityRating} onChange={(v) => setForm({ ...form, learningAgilityRating: v })} disabled={disabled} />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Risk & Mobility</Typography>
              <Divider sx={{ mb: 2 }} />
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Retention Risk</InputLabel>
                <Select
                  value={form.retentionRisk}
                  onChange={(e) => setForm({ ...form, retentionRisk: e.target.value as 'low' | 'medium' | 'high' })}
                  label="Retention Risk"
                  disabled={disabled}
                >
                  <MenuItem value="low">Low Risk</MenuItem>
                  <MenuItem value="medium">Medium Risk</MenuItem>
                  <MenuItem value="high">High Risk</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Mobility</InputLabel>
                <Select
                  value={form.mobilityFlag ? 'yes' : 'no'}
                  onChange={(e) => setForm({ ...form, mobilityFlag: e.target.value === 'yes' })}
                  label="Mobility"
                  disabled={disabled}
                >
                  <MenuItem value="yes">Mobile — Open to Relocation</MenuItem>
                  <MenuItem value="no">Not Mobile</MenuItem>
                </Select>
              </FormControl>
            </CardContent>
          </Card>

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Comments</Typography>
              <Divider sx={{ mb: 2 }} />
              <TextField
                fullWidth multiline rows={3} label="Key Strengths" disabled={disabled}
                value={form.strengthsComments}
                onChange={(e) => setForm({ ...form, strengthsComments: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth multiline rows={3} label="Development Areas" disabled={disabled}
                value={form.developmentComments}
                onChange={(e) => setForm({ ...form, developmentComments: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth multiline rows={2} label="Overall Comments" disabled={disabled}
                value={form.overallComments}
                onChange={(e) => setForm({ ...form, overallComments: e.target.value })}
              />
            </CardContent>
          </Card>

          {!disabled && (
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="outlined" fullWidth startIcon={<Save />}
                onClick={() => handleSave(false)} disabled={saving}
              >
                Save Draft
              </Button>
              <Button
                variant="contained" fullWidth startIcon={<Send />}
                onClick={() => handleSave(true)} disabled={saving}
              >
                {saving ? <CircularProgress size={20} /> : 'Submit'}
              </Button>
            </Box>
          )}
        </Grid>
      </Grid>
    </Box>
  );
}
