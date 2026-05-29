import React, { useState } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Alert,
  InputAdornment, IconButton, CircularProgress, Chip, Divider,
} from '@mui/material';
import { Visibility, VisibilityOff, Lock } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AppDispatch, RootState } from '../../store';
import { login } from '../../store/slices/authSlice';

const DEMO_ACCOUNTS = [
  { label: 'System Admin', email: 'admin@acme.com', role: 'system_admin' },
  { label: 'HR Business Partner', email: 'hrbp@acme.com', role: 'hrbp' },
  { label: 'Executive', email: 'exec@acme.com', role: 'executive' },
  { label: 'Reviewer', email: 'reviewer@acme.com', role: 'reviewer' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('hrbp@acme.com');
  const [password, setPassword] = useState('Password123!');
  const [showPw, setShowPw] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s: RootState) => s.auth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await dispatch(login({ email, password }));
    if (login.fulfilled.match(result)) navigate('/');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1e3a5f 0%, #2196f3 100%)',
      }}
    >
      <Paper
        elevation={0}
        sx={{ p: 4, width: '100%', maxWidth: 440, borderRadius: 3 }}
        component="form"
        onSubmit={handleSubmit}
      >
        <Box sx={{ mb: 3, textAlign: 'center' }}>
          <Box
            sx={{
              width: 48, height: 48, borderRadius: 2, bgcolor: 'primary.main',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              mx: 'auto', mb: 1.5,
            }}
          >
            <Lock sx={{ color: 'white' }} />
          </Box>
          <Typography variant="h5" fontWeight={700}>TalentIQ</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Enterprise Talent & Succession Platform
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <TextField
          fullWidth
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          sx={{ mb: 2 }}
          autoComplete="email"
          required
        />
        <TextField
          fullWidth
          label="Password"
          type={showPw ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          sx={{ mb: 3 }}
          autoComplete="current-password"
          required
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPw(!showPw)} edge="end">
                  {showPw ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={loading}
          sx={{ mb: 3, py: 1.5 }}
        >
          {loading ? <CircularProgress size={22} color="inherit" /> : 'Sign In'}
        </Button>

        <Divider sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary">Demo Accounts</Typography>
        </Divider>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {DEMO_ACCOUNTS.map((account) => (
            <Chip
              key={account.email}
              label={account.label}
              size="small"
              variant="outlined"
              clickable
              onClick={() => {
                setEmail(account.email);
                setPassword('Password123!');
              }}
            />
          ))}
        </Box>
        <Typography variant="caption" color="text.secondary" display="block" mt={1}>
          Password for all demo accounts: <strong>Password123!</strong>
        </Typography>
      </Paper>
    </Box>
  );
}
