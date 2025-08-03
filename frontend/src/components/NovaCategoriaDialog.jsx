import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField } from '@mui/material';
import { criarCategoria } from '../api';

export default function NovaCategoriaDialog({ open, onClose, onCreated }) {
  const [nome, setNome] = useState('');

  async function handleAdd() {
    if (!nome.trim()) return;
    const categoria = await criarCategoria(nome.trim());
    onCreated(categoria);
    setNome('');
    onClose();
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Nova Categoria</DialogTitle>
      <DialogContent>
        <TextField
          label="Nome da categoria"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          fullWidth
          margin="normal"
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={handleAdd} variant="contained" disabled={!nome.trim()}>
          Adicionar
        </Button>
      </DialogActions>
    </Dialog>
  );
} 