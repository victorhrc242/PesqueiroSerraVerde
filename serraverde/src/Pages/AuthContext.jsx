
import { createContext, useContext, useMemo, useState } from 'react'

const CHAVE_SESSAO = 'pesqueiro:sessao'

const USUARIOS = [
  {
    usuario: import.meta.env.VITE_USUARIO ?? 'SerraVerde',
    senha: import.meta.env.VITE_SENHA ?? 'SerraVerde2026',
    nome: 'Administrador',
    perfil: 'caixa',
    prefixo: 'CX-'
  },
  {
    usuario: 'GR-1',
    senha: '123456',
    nome: 'Garçom 1',
    perfil: 'garcom',
    prefixo: 'GR-'
  },
  {
    usuario: 'GR-2',
    senha: '654321',
    nome: 'Garçom 2',
    perfil: 'garcom',
    prefixo: 'GR-'
  }
]

async function autenticar(usuario, senha) {
  const encontrado = USUARIOS.find(
    u => u.usuario === usuario && u.senha && u.senha === senha
  )

  if (!encontrado) return null

  return {
    usuario: encontrado.usuario,
    nome: encontrado.nome,
    empresa: 'Pesqueiro Serra Verde',
    perfil: encontrado.perfil,
    prefixo: encontrado.prefixo
  }
}

function lerSessao() {
  try {
    const dados = JSON.parse(sessionStorage.getItem(CHAVE_SESSAO))

    if (!dados) return null

    // Compatibilidade com sessões antigas do administrador
    if (!dados.perfil) {
      return {
        ...dados,
        perfil: 'caixa',
        prefixo: 'CX-'
      }
    }

    return dados
  } catch {
    return null
  }
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState(lerSessao)

  const valor = useMemo(() => ({
    sessao,

    async entrar(usuario, senha) {
      const dados = await autenticar(usuario.trim(), senha)

      if (!dados) return false

      sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(dados))
      setSessao(dados)

      return true
    },

    sair() {
      sessionStorage.removeItem(CHAVE_SESSAO)
      setSessao(null)
    }
  }), [sessao])

  return (
    <AuthContext.Provider value={valor}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const contexto = useContext(AuthContext)

  if (!contexto) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider')
  }

  return contexto
}
