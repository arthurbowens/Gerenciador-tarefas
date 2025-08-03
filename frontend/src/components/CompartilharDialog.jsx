import { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Autocomplete, TextField } from '@mui/material';
import { obterUsuarios, compartilharTarefa } from '../api';

export default function CompartilharDialog({ open, onClose, tarefaId, onShared }) {
  const [usuarios, setUsuarios] = useState([]);
  const [selecionados, setSelecionados] = useState([]);

  useEffect(() => {
    if (open) {
      carregar();
      setSelecionados([]);
    }
  }, [open]);

  async function carregar() {
    const data = await obterUsuarios();
    setUsuarios(data);
  }

  async function handleShare() {
    await compartilharTarefa(tarefaId, selecionados.map((u) => u.id));
    onShared();
    onClose();
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Compartilhar Tarefa</DialogTitle>
      <DialogContent>
        <Autocomplete
          multiple
          options={usuarios}
          isOptionEqualToValue={(option,value)=>option.id===value.id}
          getOptionLabel={(option) => option.username}
          value={selecionados}
          onChange={(_, newValue) => setSelecionados(newValue)}
          renderInput={(params) => <TextField {...params} label="Usuários" placeholder="Selecionar" />}
          sx={{ mt: 2 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={handleShare} variant="contained" disabled={selecionados.length === 0}>
          Compartilhar
        </Button>
      </DialogActions>
    </Dialog>
  );
} 