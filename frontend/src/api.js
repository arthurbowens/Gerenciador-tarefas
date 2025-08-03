import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api/',
});

export function salvarToken(token) {
  localStorage.setItem('token', token);
  api.defaults.headers.common.Authorization = `Bearer ${token}`;
}

export function obterTokenArmazenado() {
  const token = localStorage.getItem('token');
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  }
  return token;
}

export { api };

export async function obterCategorias() {
  const { data } = await api.get('categorias/');
  return data;
}

export async function criarCategoria(nome) {
  const { data } = await api.post('categorias/', { nome });
  return data;
}

export async function excluirCategoria(id) {
  await api.delete(`categorias/${id}/`);
}

export async function obterUsuarios() {
  const { data } = await api.get('usuarios/', { params: { page_size: 1000 } });
  return data.results ?? data; // se paginado retorna lista, senão array
}

export async function compartilharTarefa(idTarefa, usuariosIds) {
  const { data } = await api.post(`tarefas/${idTarefa}/compartilhar/`, { usuarios: usuariosIds });
  return data;
}

export async function obterConvites() {
  const { data } = await api.get('convites/');
  return Array.isArray(data) ? data : data.results ?? [];
}

export async function aceitarConvite(id) {
  await api.post(`convites/${id}/aceitar/`);
}

export async function recusarConvite(id){
  await api.post(`convites/${id}/recusar/`);
} 