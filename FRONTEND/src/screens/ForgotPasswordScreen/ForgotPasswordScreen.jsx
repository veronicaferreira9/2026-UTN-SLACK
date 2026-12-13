import React from 'react'
import { Link } from 'react-router'
import useForm from '../../Hooks/useForm'
import useRequest from '../../Hooks/use.Request'
import { forgotPassword } from '../../service/authService'
import AuthLayout from '../../Components/AuthLayout/AuthLayout'
import Form from '../../Components/Form/Form'
import FormField from '../../Components/FormField/FormField'
import './ForgotPasswordScreen.css'

function ForgotPasswordScreen() {
  const initial_state = { email: '' }
  const { formState, handleChangeInput } = useForm(initial_state)
  const { loading, response, error, sendRequest } = useRequest()

  async function handleSubmit(event) {
    event.preventDefault()
    sendRequest(
      () => forgotPassword(formState.email)
    )
  }

  return (
    <AuthLayout
      className="forgot-password-screen"
      brandTitle="Recuperá el acceso a tu espacio de trabajo."
      brandText="Te enviamos un enlace seguro para que puedas crear una contraseña nueva y volver a tus conversaciones."
    >
      <Form
        title="Restablecé tu contraseña"
        subtitle="Ingresá el email de tu cuenta y te enviamos un enlace para crear una contraseña nueva."
        onSubmit={handleSubmit}
        loading={loading}
        error={!loading ? error : null}
        success={!loading && response ? response.message : null}
        submitLabel="Enviar enlace"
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

      <p className="forgot-password-screen__footer">
        <Link to="/login">Volver a iniciar sesión</Link>
      </p>
    </AuthLayout>
  )
}

export default ForgotPasswordScreen
