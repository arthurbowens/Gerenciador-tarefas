import { Routes, Route, Navigate } from 'react-router-dom';
import Tarefas from './components/Tarefas';
import Login from './components/Login';
import Registro from './components/Registro';
import { useState } from 'react';
import { obterTokenArmazenado } from './api';

export default function App() {
  const [token, setToken] = useState(obterTokenArmazenado());

  return (
    <Routes>
      <Route
        path="/"
        element={token ? <Tarefas token={token} onLogout={() => setToken(null)} /> : <Navigate to="/login" />}
      />
      <Route path="/login" element={<Login onLogin={setToken} />} />
      <Route path="/registro" element={<Registro />} />
    </Routes>
  );
} 