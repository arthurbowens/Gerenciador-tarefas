import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { Box, Button, Card, CardContent, TextField, Typography, Link as MuiLink, Avatar, CircularProgress, Snackbar, Alert } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';

export default function Registro() {
  const [username, setUsername] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('auth/registro/', { username, senha });
      setSnack({ open: true, message: 'Registro realizado! Faça login.', severity: 'success' });
      navigate('/login');
    } catch (err) {
      setErro('Erro ao registrar usuário');
      setSnack({ open: true, message: 'Erro ao registrar', severity: 'error' });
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
              <PersonAddIcon />
            </Avatar>
            <Typography variant="h5" component="div" gutterBottom>
              Registro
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
              {loading ? 'Registrando...' : 'Registrar'}
            </Button>
          </Box>
          <Typography variant="body2" align="center" sx={{ mt: 2 }}>
            Já possui conta?{' '}
            <MuiLink component={Link} to="/login">
              Entrar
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