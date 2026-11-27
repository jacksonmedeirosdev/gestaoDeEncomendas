import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Input } from '../../../components/ui'
import { AppError } from '../../../errors/AppError'
import type { UserRole } from '../../../types'
import { useAuth } from '../hooks/useAuth'
import { TEST_PASSWORD } from '../services/authService'
import { ProfileSelector } from './ProfileSelector'

export function LoginForm() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [perfil, setPerfil] = useState<UserRole>('portaria')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string; geral?: string }>({})

  const changeProfile = (profile: UserRole) => {
    setPerfil(profile)
    setErrors({})
    setEmail(profile === 'portaria' ? 'portaria@teste.com' : 'morador@teste.com')
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: typeof errors = {}
    if (!email.trim()) nextErrors.email = 'Informe o e-mail.'
    if (!password) nextErrors.password = 'Informe a senha.'
    if (nextErrors.email || nextErrors.password) {
      setErrors(nextErrors)
      return
    }

    try {
      const user = login(email, password, perfil)
      navigate(user.perfil === 'portaria' ? '/portaria' : '/morador', { replace: true })
    } catch (error) {
      if (error instanceof AppError) {
        setErrors({ geral: error.userMessage })
      } else {
        setErrors({ geral: 'Não foi possível entrar. Tente novamente.' })
      }
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <ProfileSelector value={perfil} onChange={changeProfile} />
      <Input
        label="E-mail"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={errors.email}
      />
      <Input
        label="Senha"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
        placeholder={TEST_PASSWORD}
      />
      {errors.geral && (
        <p role="alert" className="rounded-lg border border-status-error bg-background p-3 text-sm font-semibold text-status-error">
          {errors.geral}
        </p>
      )}
      <Button type="submit" className="w-full">
        Entrar
      </Button>
    </form>
  )
}
