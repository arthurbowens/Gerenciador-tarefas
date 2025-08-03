import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, salvarToken } from '../api';
import { Box, Button, Card, CardContent, TextField, Typography, Link as MuiLink, Avatar, CircularProgress, Snackbar, Alert } from '@mui/material';
import LockOpenIcon from '@mui/icons-material/LockOpen';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'error' });
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('auth/login/', { username, password: senha });
      salvarToken(data.access);
      onLogin(data.access);
      navigate('/');
    } catch (err) {
      setErro('Credenciais inválidas');
      setSnack({ open: true, message: 'Credenciais inválidas', severity: 'error' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh" sx={{ backgroundColor: 'background.default' }}>
      <Card sx={{ width: 420 }}>
        <CardContent>
          <Box display="flex" flexDirection="column" alignItems="center">
            <Avatar sx={{ bgcolor: 'primary.main', mb: 1 }}>
              <LockOpenIcon />
            </Avatar>
            <Typography variant="h5" component="div" gutterBottom>
              Login
            </Typography>
          </Box>
          <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
            <TextField label="Usuário" fullWidth margin="normal" value={username} onChange={(e) => setUsername(e.target.value)} required />
            <TextField label="Senha" type="password" fullWidth margin="normal" value={senha} onChange={(e) => setSenha(e.target.value)} required />
            {erro && (
              <Typography color="error" variant="body2">
                {erro}
              </Typography>
            )}
            <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }} disabled={loading} startIcon={loading && <CircularProgress size={20} color="inherit" /> }>
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </Box>
          <Typography variant="body2" align="center" sx={{ mt: 2 }}>
            Não tem conta?{' '}
            <MuiLink component={Link} to="/registro">
              Registrar
            </MuiLink>
          </Typography>
        </CardContent>
      </Card>
      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack({ ...snack, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snack.severity} variant="filled" sx={{ width: '100%' }}>
          {snack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
} 