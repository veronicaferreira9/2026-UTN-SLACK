import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import useForm from '../../Hooks/useForm'
import useRequest from '../../Hooks/use.Request'
import { resetPassword } from '../../service/authService'
import AuthLayout from '../../Components/AuthLayout/AuthLayout'
import Alert from '../../Components/Alert/Alert'
import Button from '../../Components/Button/Button'
import Form from '../../Components/Form/Form'
import FormField from '../../Components/FormField/FormField'
import './ResetPasswordScreen.css'

const MIN_PASSWORD_LENGTH = 8
const REDIRECT_DELAY_MS = 2500

function ResetPasswordScreen() {
  const [searchParams] = useSearchParams()
  const reset_token = searchParams.get('reset_token')
  const navigate = useNavigate()

  const initial_state = { password: '', confirm_password: '' }
  const { formState, handleChangeInput } = useForm(initial_state)
  const { loading, response, error, sendRequest } = useRequest()
  const [validationError, setValidationError] = useState(null)

  // Al corregir un campo, limpiamos el error de validacion anterior.
  function handleInputChange(event) {
    setValidationError(null)
    handleChangeInput(event)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setValidationError(null)

    if (formState.password.length < MIN_PASSWORD_LENGTH) {
      setValidationError(
        `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`
      )
      return
    }

    if (formState.password !== formState.confirm_password) {
      setValidationError('Las contraseñas no coinciden')
      return
    }

    sendRequest(
      () => resetPassword(reset_token, formState.password)
    )
  }

  useEffect(
    () => {
      if (!response) {
        return
      }

      const redirectTimer = setTimeout(() => {
        navigate('/login', { replace: true })
      }, REDIRECT_DELAY_MS)

      return () => clearTimeout(redirectTimer)
    },
    [response, navigate]
  )

  if (!reset_token) {
    return (
      <AuthLayout
        className="reset-password-screen"
        brandTitle="Recuperá el acceso a tu espacio de trabajo."
        brandText="El enlace para restablecer tu contraseña no es válido. Pedí uno nuevo desde el inicio de sesión."
      >
        <div className="reset-password" aria-live="polite">
          <header className="reset-password__header">
            <span className="reset-password__badge" aria-hidden="true" />
            <h1 className="reset-password__title">Enlace inválido</h1>
            <p className="reset-password__subtitle">
              El enlace no incluye un token de restablecimiento. Pedí un correo nuevo para crear tu contraseña.
            </p>
          </header>

          <Alert type="error" title="Falta el token">
            Abrí el enlace completo que recibiste por correo o solicitá uno nuevo.
          </Alert>

          <Button type="button" onClick={() => navigate('/forgot-password')}>
            Pedir un enlace nuevo
          </Button>
        </div>

        <p className="reset-password-screen__footer">
          <Link to="/login">Volver a iniciar sesión</Link>
        </p>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      className="reset-password-screen"
      brandTitle="Creá una contraseña nueva y volvé a tu equipo."
      brandText="Elegí una contraseña segura para recuperar el acceso a tus conversaciones, canales y mensajes."
    >
      <Form
        title="Creá una contraseña nueva"
        subtitle="Ingresá y confirmá tu nueva contraseña para volver a tu espacio de trabajo."
        onSubmit={handleSubmit}
        loading={loading}
        error={!loading ? (validationError || error) : null}
        success={
          !loading && response
            ? `${response.message}. Te estamos redirigiendo al inicio de sesión...`
            : null
        }
        submitLabel="Restablecer contraseña"
        loadingText="Guardando..."
      >
        <FormField
          label="Nueva contraseña"
          name="password"
          type="password"
          value={formState.password}
          onChange={handleInputChange}
          autoComplete="new-password"
          hint={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`}
          required={true}
        />

        <FormField
          label="Confirmá la nueva contraseña"
          name="confirm_password"
          type="password"
          value={formState.confirm_password}
          onChange={handleInputChange}
          autoComplete="new-password"
          required={true}
        />
      </Form>

      <p className="reset-password-screen__footer">
        ¿El enlace venció? <Link to="/forgot-password">Pedí uno nuevo</Link>
      </p>
    </AuthLayout>
  )
}

export default ResetPasswordScreen
