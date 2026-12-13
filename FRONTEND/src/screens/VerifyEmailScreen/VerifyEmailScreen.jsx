import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import AuthLayout from '../../Components/AuthLayout/AuthLayout'
import Alert from '../../Components/Alert/Alert'
import Button from '../../Components/Button/Button'
import { verifyEmail } from '../../service/authService'
import './VerifyEmailScreen.css'

const REDIRECT_DELAY_MS = 2500

function VerifyEmailScreen() {
  const [searchParams] = useSearchParams()
  const verification_token = searchParams.get('verification_token')
  const navigate = useNavigate()
  const [status, setStatus] = useState('verifying')
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    if (!verification_token) {
      setStatus('error')
      setError(
        'El enlace no incluye un token de verificación. Pedí un nuevo correo de verificación o iniciá sesión.'
      )
      return
    }

    async function verify() {
      try {
        setStatus('verifying')
        setError(null)
        await verifyEmail(verification_token)

        if (!cancelled) {
          setStatus('success')
        }
      } catch (requestError) {
        if (cancelled) {
          return
        }

        // Si la cuenta ya estaba verificada, la tratamos como éxito:
        // el usuario igual puede iniciar sesión.
        if (requestError.message?.toLowerCase().includes('ya estas verificado')) {
          setStatus('success')
          setError(null)
          return
        }

        setStatus('error')
        setError(requestError.message)
      }
    }

    verify()

    return () => {
      cancelled = true
    }
  }, [verification_token])

  useEffect(() => {
    if (status !== 'success') {
      return
    }

    const redirectTimer = setTimeout(() => {
      navigate('/login', { replace: true })
    }, REDIRECT_DELAY_MS)

    return () => clearTimeout(redirectTimer)
  }, [status, navigate])

  const title_by_status = {
    verifying: 'Verificando tu correo',
    success: 'Correo verificado',
    error: 'No pudimos verificar tu cuenta',
  }

  const subtitle_by_status = {
    verifying:
      'Estamos confirmando tu cuenta. No cierres esta ventana, puede tardar unos segundos.',
    success: 'Tu cuenta está lista. Te estamos redirigiendo al inicio de sesión.',
    error: 'Revisá el mensaje y volvé a intentarlo.',
  }

  return (
    <AuthLayout
      className="verify-email-screen"
      brandTitle="Tu equipo, tu espacio de trabajo."
      brandText="Estamos verificando tu correo para que puedas empezar a organizar conversaciones con tu equipo."
    >
      <div className="verify-email" aria-live="polite">
        <header className="verify-email__header">
          <span
            className={`verify-email__badge verify-email__badge--${status}`}
            aria-hidden="true"
          />
          <h1 className="verify-email__title">{title_by_status[status]}</h1>
          <p className="verify-email__subtitle">{subtitle_by_status[status]}</p>
        </header>

        {status === 'success' && (
          <Alert type="success" title="¡Cuenta verificada!">
            Redirigiendo a inicio de sesión...
          </Alert>
        )}

        {status === 'error' && (
          <Alert type="error" title="Error de verificación">
            {error}
          </Alert>
        )}

        {status === 'error' && (
          <Button type="button" onClick={() => navigate('/login')}>
            Ir a iniciar sesión
          </Button>
        )}
      </div>
    </AuthLayout>
  )
}

export default VerifyEmailScreen
