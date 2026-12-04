
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'

function RotaProtegida({ perfilPermitido }) {
  const { sessao } = useAuth()
  const location = useLocation()

  if (!sessao) {
    return (
      <Navigate
        to="/"
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  if (
    perfilPermitido &&
    sessao.perfil !== perfilPermitido
  ) {
    return (
      <Navigate
        to={sessao.perfil === 'garcom' ? '/garcom' : '/dashboard'}
        replace
      />
    )
  }

  return <Outlet />
}

export default RotaProtegida
