import { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, List, ListItem, ListItemText, Typography, Box } from '@mui/material';
import { obterConvites, aceitarConvite, recusarConvite } from '../api';

export default function ConvitesDialog({ open, onClose, onAccepted }) {
  const [convites, setConvites] = useState([]);

  useEffect(() => {
    if (open) carregar();
  }, [open]);

  async function carregar() {
    const data = await obterConvites();
    setConvites(data);
  }

  async function handleAceitar(id) {
    await aceitarConvite(id);
    carregar();
    if (onAccepted) onAccepted();
  }

  async function handleRecusar(id){ await recusarConvite(id); carregar(); if(onAccepted) onAccepted(); }

  const lista = Array.isArray(convites) ? convites : [];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Convites de Compartilhamento</DialogTitle>
      <DialogContent dividers>
        {lista.length === 0 ? (
          <Typography>Nenhum convite pendente.</Typography>
        ) : (
          <List>
            {lista.map((c) => (
              <ListItem key={c.id} divider secondaryAction={<Box><Button size="small" onClick={()=>handleAceitar(c.id)}>Aceitar</Button><Button size="small" color="error" onClick={()=>handleRecusar(c.id)}>Recusar</Button></Box>}>
                <ListItemText primary={c.tarefa} secondary={`Enviado por ${c.remetente}`}/>
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fechar</Button>
      </DialogActions>
    </Dialog>
  );
} 