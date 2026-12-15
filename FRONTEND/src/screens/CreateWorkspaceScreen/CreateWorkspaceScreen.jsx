import React, { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import useForm from '../../Hooks/useForm'
import useRequest from '../../Hooks/use.Request'
import { createWorkspace } from '../../service/workspaceService'
import AuthLayout from '../../Components/AuthLayout/AuthLayout'
import Form from '../../Components/Form/Form'
import FormField from '../../Components/FormField/FormField'
import './CreateWorkspaceScreen.css'

function CreateWorkspaceScreen() {
  const initial_state = { name: '', description: '' }
  const { formState, handleChangeInput } = useForm(initial_state)
  const { loading, response, error, sendRequest } = useRequest()
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()

    sendRequest(
      () => createWorkspace(formState.name, formState.description)
    )
  }

  useEffect(
    () => {
      // Cuando el backend confirma la creación, volvemos al listado
      if (response?.data) {
        navigate('/', { replace: true })
      }
    },
    [response, navigate]
  )

  return (
    <AuthLayout
      className="create-workspace-screen"
      brandTitle="Creá un espacio para tu equipo."
      brandText="Reuní a tu equipo, organizá conversaciones y empezá a trabajar en un solo lugar."
    >
      <Form
        title="Nuevo espacio de trabajo"
        subtitle="Ponele un nombre y contanos de qué se trata."
        onSubmit={handleSubmit}
        loading={loading}
        error={!loading ? error : null}
        submitLabel="Crear espacio de trabajo"
        loadingText="Creando..."
      >
        <FormField
          label="Nombre"
          name="name"
          type="text"
          value={formState.name}
          onChange={handleChangeInput}
          placeholder="Ej: Equipo de producto"
          required
        />

        <FormField
          label="Descripción"
          name="description"
          type="text"
          value={formState.description}
          onChange={handleChangeInput}
          placeholder="¿De qué trabaja este espacio?"
        />
      </Form>

      <p className="create-workspace-screen__back">
        <Link to="/">Volver a mis espacios de trabajo</Link>
      </p>
    </AuthLayout>
  )
}

export default CreateWorkspaceScreen
