import React from 'react'
import { Link } from 'react-router'
import useForm from '../../Hooks/useForm'
import useRequest from '../../Hooks/use.Request'
import { resendEmailVerification } from '../../service/authService'
import AuthLayout from '../../Components/AuthLayout/AuthLayout'
import Form from '../../Components/Form/Form'
import FormField from '../../Components/FormField/FormField'
import './ResendEmailVerificationScreen.css'

function ResendEmailVerificationScreen() {
  const initial_state = { email: '' }
  const { formState, handleChangeInput } = useForm(initial_state)
  const { loading, response, error, sendRequest } = useRequest()

  async function handleSubmit(event) {
    event.preventDefault()
    sendRequest(
      () => resendEmailVerification(formState.email)
    )
  }

  return (
    <AuthLayout
      className="resend-email-screen"
      brandTitle="Tu equipo, tu espacio de trabajo."
      brandText="Te enviamos un nuevo enlace para activar tu cuenta y volver a tus conversaciones."
    >
      <Form
        title="Reenviá tu verificación"
        subtitle="Ingresá tu email y te enviamos un nuevo enlace para activar tu cuenta."
        onSubmit={handleSubmit}
        loading={loading}
        error={!loading ? error : null}
        success={
          !loading && response
            ? 'Te enviamos un nuevo correo de verificación. Revisá tu bandeja de entrada.'
            : null
        }
        submitLabel="Reenviar correo"
        loadingText="Enviando..."
      >
        <FormField
          label="Email"
          name="email"
          type="email"
          value={formState.email}
          onChange={handleChangeInput}
          autoComplete="email"
          required={true}
        />
      </Form>

      <p className="resend-email-screen__footer">
        <Link to="/login">Volver a iniciar sesión</Link>
      </p>
    </AuthLayout>
  )
}

export default ResendEmailVerificationScreen
