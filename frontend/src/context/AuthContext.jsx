/**
 * AuthContext
 * Global authentication state using React Context + useReducer
 */

import { createContext, useContext, useReducer, useEffect, useCallback } from 'react'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
}

function authReducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload, isAuthenticated: true, isLoading: false }
    case 'LOGOUT':
      return { ...initialState, isLoading: false }
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.payload } }
    default:
      return state
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // ── Bootstrap: check existing session on mount ─────────────────────
  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) { dispatch({ type: 'SET_LOADING', payload: false }); return }
    authAPI.getMe()
      .then(({ data }) => dispatch({ type: 'SET_USER', payload: data.data }))
      .catch(() => { localStorage.removeItem('accessToken'); dispatch({ type: 'LOGOUT' }) })
  }, [])

  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password })
    localStorage.setItem('accessToken', data.data.accessToken)
    dispatch({ type: 'SET_USER', payload: data.data.user })
    toast.success(`Welcome back, ${data.data.user.name}! 👋`)
    return data.data.user
  }, [])

  const register = useCallback(async (formData) => {
    const { data } = await authAPI.register(formData)
    localStorage.setItem('accessToken', data.data.accessToken)
    dispatch({ type: 'SET_USER', payload: data.data.user })
    toast.success('Account created successfully! 🎉')
    return data.data.user
  }, [])

  const logout = useCallback(async () => {
    try { await authAPI.logout() } catch {}
    localStorage.removeItem('accessToken')
    dispatch({ type: 'LOGOUT' })
    toast.success('Logged out successfully')
  }, [])

  const updateUser = useCallback((data) => {
    dispatch({ type: 'UPDATE_USER', payload: data })
  }, [])

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
