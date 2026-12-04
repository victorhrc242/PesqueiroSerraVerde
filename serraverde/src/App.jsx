
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { AuthProvider, useAuth } from './Pages/AuthContext.jsx'
import RotaProtegida from './Pages/RotaProtegida.jsx'

import Login from './Login.jsx'
import Dashboard from './Pages/Dashboard.jsx'
import Caixa from './Pages/Caixa.jsx'
import Estoque from './Pages/Estoque.jsx'
import Relatorios from './Pages/Relatorios.jsx'
import Garcom from './Pages/Garcom.jsx'

import './Css/Global.css'

function Inicio() {
  const { sessao } = useAuth()

  if (!sessao) return <Login />

  return (
    <Navigate
      to={sessao.perfil === 'garcom' ? '/garcom' : '/dashboard'}
      replace
    />
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Inicio />} />

          {/* Rotas exclusivas do caixa */}
          <Route element={<RotaProtegida perfilPermitido="caixa" />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/caixa" element={<Caixa nome="Caixa" />} />
            <Route path="/estoque" element={<Estoque />} />
            <Route path="/relatorios" element={<Relatorios />} />
          </Route>

          {/* Rotas exclusivas dos garçons */}
          <Route element={<RotaProtegida perfilPermitido="garcom" />}>
            <Route path="/garcom" element={<Garcom />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
