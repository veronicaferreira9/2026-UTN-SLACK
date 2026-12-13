import React from 'react'
import useForm from '../../Hooks/useForm'
import useRequest from '../../Hooks/use.Request'
import { register } from '../../service/authService'
import AuthLayout from '../../Components/AuthLayout/AuthLayout'
import Form from '../../Components/Form/Form'
import FormField from '../../Components/FormField/FormField'
import './RegisterScreen.css'

function RegisterScreen() {
  const initial_state = { name: '', email: '', password: '' }
  const { formState, handleChangeInput } = useForm(initial_state)
  const { loading, response, error, sendRequest } = useRequest()

  async function handleSubmit(event) {
    event.preventDefault()
    sendRequest(
      () => register(formState.name, formState.email, formState.password)
    )
    console.log('Usuario intenta registrarse', formState)
  }

  return (
    <AuthLayout
      className="register-screen"
      brandTitle="Tu equipo, tu espacio de trabajo."
      brandText="Creá tu cuenta y empezá a organizar conversaciones, compartir archivos y mantener a todos en sintonía."
    >
      <Form
        title="Registrate en Slack"
        subtitle="Completá tus datos para crear tu cuenta."
        onSubmit={handleSubmit}
        loading={loading}
        error={!loading ? error : null}
        success={
          !loading && response
            ? 'Registro exitoso, revisá tu correo electrónico para verificar la cuenta.'
            : null
        }
        submitLabel="Registrarse"
        loadingText="Cargando..."
      >
        <FormField
          label="Nombre"
          name="name"
          type="text"
          value={formState.name}
          onChange={handleChangeInput}
          autoComplete="name"
        />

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
          autoComplete="new-password"
        />
      </Form>
    </AuthLayout>
  )
}

export default RegisterScreen
