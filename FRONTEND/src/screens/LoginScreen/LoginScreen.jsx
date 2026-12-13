import React, { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import useForm from '../../Hooks/useForm'
import useRequest from '../../Hooks/use.Request'
import { login } from '../../service/authService'
import AuthLayout from '../../Components/AuthLayout/AuthLayout'
import Form from '../../Components/Form/Form'
import FormField from '../../Components/FormField/FormField'
import './LoginScreen.css'

function LoginScreen() {
  const { loading, response, error, sendRequest } = useRequest()
  const initial_state = { email: '', password: '' }
  const { formState, handleChangeInput } = useForm(initial_state)
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    sendRequest(
      () => login(formState.email, formState.password)
    )
  }

  useEffect(
    () => {
      if (response && response.data) {
        localStorage.setItem('auth_token', response.data.auth_token)
        navigate('/')
      }
    },
    [response, navigate]
  )

  return (
    <AuthLayout
      className="login-screen"
      brandTitle="Tu equipo, tu espacio de trabajo."
      brandText="Iniciá sesión para volver a tus conversaciones, canales y mensajes."
    >
      <Form
        title="Iniciá sesión en Slack"
        subtitle="Ingresá con tu email y contraseña para continuar."
        onSubmit={handleSubmit}
        loading={loading}
        error={!loading ? error : null}
        success={
          !loading && response
            ? 'Inicio de sesión exitoso'
            : null
        }
        submitLabel="Iniciar sesión"
        loadingText="Cargando..."
      >
        <FormField
          label="Email"
          name="email"
          type="email"
          value={formState.email}
          onChange={handleChangeInput}
          autoComplete="email"
        />

        <FormField
          label="Password"
          name="password"
          type="password"
          value={formState.password}
          onChange={handleChangeInput}
          autoComplete="current-password"
        />

        <p className="login-screen__forgot">
          <Link to="/forgot-password">¿Olvidaste tu contraseña?</Link>
        </p>

        <p className="login-screen__resend">
          ¿No recibiste el correo de verificación?{' '}
          <Link to="/resend-email-verification">Reenviarlo</Link>
        </p>
      </Form>

      <p className="login-screen__footer">
        ¿No tenés cuenta? <Link to="/register">Registrate</Link>
      </p>
    </AuthLayout>
  )
}

export default LoginScreen
