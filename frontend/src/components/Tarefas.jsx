import { useEffect, useState } from 'react';
import { api } from '../api';
import { AppBar, Toolbar, Typography, Container, TextField, Button, Select, MenuItem, Checkbox, IconButton, List, ListItem, ListItemText, ListItemSecondaryAction, Paper, Grid, Snackbar, Alert, CircularProgress, Chip, Box } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import CompartilharDialog from './CompartilharDialog';
import ShareIcon from '@mui/icons-material/Share';
import { criarCategoria } from '../api';
import NovaCategoriaDialog from './NovaCategoriaDialog';
import NotificationsIcon from '@mui/icons-material/Notifications';
import Badge from '@mui/material/Badge';
import ConvitesDialog from './ConvitesDialog';
import { obterCategorias, obterConvites } from '../api';

export default function Tarefas({ token, onLogout }) {
  const [tarefas, setTarefas] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [pagina, setPagina] = useState(1);
  const [concluidaFiltro, setConcluidaFiltro] = useState('');
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const [categorias, setCategorias] = useState([]);
  const [categoriaId, setCategoriaId] = useState('');
  const [openNovaCat, setOpenNovaCat] = useState(false);
  const [shareTarefa, setShareTarefa] = useState(null);
  const [convitesQtd, setConvitesQtd] = useState(0);
  const [openConvites, setOpenConvites] = useState(false);

  useEffect(() => {
    carregarTarefas();
    carregarCategorias();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagina, concluidaFiltro]);

  async function carregarTarefas() {
    setLoading(true);
    try {
      const params = { page: pagina };
      if (concluidaFiltro !== '') params.concluida = concluidaFiltro;
      const { data } = await api.get('tarefas/', { params });
      setTarefas(data.results);
      setTotalPaginas(Math.ceil(data.count / 10));
    } catch (err) {
      setSnack({ open: true, message: 'Erro ao carregar tarefas', severity: 'error' });
    } finally {
      setLoading(false);
    }
  }

  async function criarTarefa(e) {
    e.preventDefault();
    if (!titulo) return;
    try {
      const payload = { titulo, descricao };
      if (categoriaId) payload.categoria_id = categoriaId;
      await api.post('tarefas/', payload);
      setTitulo('');
      setDescricao('');
      setSnack({ open: true, message: 'Tarefa adicionada!', severity: 'success' });
      setPagina(1);
      carregarTarefas();
    } catch {
      setSnack({ open: true, message: 'Erro ao criar tarefa', severity: 'error' });
    }
  }

  async function alternarConclusao(tarefa) {
    await api.patch(`tarefas/${tarefa.id}/`, { concluida: !tarefa.concluida });
    carregarTarefas();
  }

  async function excluirTarefa(id) {
    await api.delete(`tarefas/${id}/`);
    carregarTarefas();
  }

  async function obterCategorias() {
    const { data } = await api.get('categorias/');
    return data.results;
  }

  useEffect(() => { carregarCategorias(); }, []);
  async function carregarCategorias() { const data = await obterCategorias(); setCategorias(data); }

  function handleCategoriaSelect(e) {
    const val = e.target.value;
    if (val === '__outros__') {
      setOpenNovaCat(true);
    } else {
      setCategoriaId(val);
    }
  }

  function handleNovaCreated(categoria){
   carregarCategorias().then(()=>{ setCategoriaId(categoria.id); });
}

  function handleNovaAccepted(categoria){
   carregarCategorias().then(()=>{ setCategoriaId(categoria.id); });
}

  function logout() {
    localStorage.removeItem('token');
    onLogout();
  }

  useEffect(()=>{ atualizarConvites(); },[]);
  async function atualizarConvites(){ const data = await obterConvites(); setConvitesQtd(data.length); }

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Minhas Tarefas
          </Typography>
          <IconButton color="inherit" onClick={()=>setOpenConvites(true)}>
            <Badge badgeContent={convitesQtd} color="error"><NotificationsIcon/></Badge>
          </IconButton>
          <Button color="inherit" onClick={logout}>
            Sair
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper sx={{ p: 3 }} elevation={3}>
          <form onSubmit={criarTarefa}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <TextField label="Título" value={titulo} onChange={(e) => setTitulo(e.target.value)} required fullWidth />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Descrição" value={descricao} onChange={(e) => setDescricao(e.target.value)} fullWidth />
              </Grid>
              <Grid item xs={12} sm={3}>
                <Select value={categoriaId} onChange={handleCategoriaSelect} displayEmpty fullWidth size="small">
                  <MenuItem value=""><em>Sem categoria</em></MenuItem>
                  {categorias.map(c=><MenuItem key={c.id} value={c.id}>{c.nome}</MenuItem>)}
                  <MenuItem value="__outros__"><em>Outros...</em></MenuItem>
                </Select>
              </Grid>
              <Grid item xs={12} sm={2} display="flex" alignItems="center">
                <Button variant="contained" type="submit" fullWidth>
                  Adicionar
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
        <Paper sx={{ p: 3, mt: 3 }} elevation={3}>
          <Grid container alignItems="center" spacing={2}>
            <Grid item>
              <Typography variant="subtitle1">Filtrar:</Typography>
            </Grid>
            <Grid item>
              <Select value={concluidaFiltro} onChange={(e) => setConcluidaFiltro(e.target.value)} size="small">
                <MenuItem value="">Todas</MenuItem>
                <MenuItem value="true">Concluídas</MenuItem>
                <MenuItem value="false">Pendentes</MenuItem>
              </Select>
            </Grid>
          </Grid>
          {loading ? (
            <CircularProgress sx={{ display: 'block', mx: 'auto', my: 4 }} />
          ) : (
            <List sx={{ mt: 2 }}>
              {tarefas.map((t) => (
                <ListItem key={t.id} divider>
                  <Checkbox checked={t.concluida} onChange={() => alternarConclusao(t)} />
                  <ListItemText primary={t.titulo} secondary={t.descricao} />
                  <ListItemSecondaryAction>
                    <Box display="flex" alignItems="center" gap={1}>
                      {t.concluida && <Chip label="Concluído" color="success" size="small" />}
                      <IconButton edge="end" color="error" onClick={() => excluirTarefa(t.id)}>
                        <DeleteIcon />
                      </IconButton>
                      <IconButton edge="end" color="primary" onClick={()=>setShareTarefa(t.id)}><ShareIcon /></IconButton>
                    </Box>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          )}
          <Grid container justifyContent="center" alignItems="center" sx={{ mt: 2 }} spacing={2}>
            <Grid item>
              <Button disabled={pagina === 1} onClick={() => setPagina((p) => p - 1)}>
                Anterior
              </Button>
            </Grid>
            <Grid item>
              <Typography variant="body2">
                Página {pagina} de {totalPaginas}
              </Typography>
            </Grid>
            <Grid item>
              <Button disabled={pagina === totalPaginas} onClick={() => setPagina((p) => p + 1)}>
                Próxima
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Container>
      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack({ ...snack, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setSnack({ ...snack, open: false })} severity={snack.severity} variant="filled" sx={{ width: '100%' }}>
          {snack.message}
        </Alert>
      </Snackbar>
      <NovaCategoriaDialog open={openNovaCat} onClose={()=>setOpenNovaCat(false)} onCreated={handleNovaCreated} />
      <CompartilharDialog open={Boolean(shareTarefa)} onClose={()=>setShareTarefa(null)} tarefaId={shareTarefa} onShared={carregarTarefas}/>
      <ConvitesDialog open={openConvites} onClose={()=>setOpenConvites(false)} onAccepted={()=>{atualizarConvites(); carregarTarefas();}} />
    </>
  );
} 