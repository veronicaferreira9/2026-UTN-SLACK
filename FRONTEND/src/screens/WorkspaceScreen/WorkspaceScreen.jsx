import React, { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import useRequest from '../../Hooks/use.Request'
import { getWorkspaceById, getWorkspaceMembers } from '../../service/workspaceService'
import workspace_logo from '../../assets/workspace-logo.png'
import './WorkspaceScreen.css'

const AVATAR_COLORS = [
  '#611f69',
  '#e01e5a',
  '#14855f',
  '#1d6fa5',
  '#b5560a',
  '#5b4b8a',
  '#0f7b6c',
]

/* Mismo miembro => mismo color, para que no cambie entre renders */
function getAvatarColor(member) {
  const seed = String(member.member_id ?? member.nombre ?? '')

  let hash = 0
  for (let index = 0; index < seed.length; index++) {
    hash = (hash * 31 + seed.charCodeAt(index)) % 100000
  }

  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

function getInitial(name) {
  return (name ?? '?').trim().charAt(0).toUpperCase() || '?'
}

/*
Pantalla base de un espacio de trabajo.

Carga el workspace y sus miembros por id.
Queda preparada para agregar los canales.
*/
function WorkspaceScreen() {
  const { workspace_id } = useParams()
  const { loading, response, error, sendRequest } = useRequest()

  function loadWorkspace() {
    sendRequest(
      async () => {
        const [workspace_response, members_response] = await Promise.all([
          getWorkspaceById(workspace_id),
          getWorkspaceMembers(workspace_id),
        ])

        return {
          workspace: workspace_response.data.workspace_selected,
          miembros: members_response.data.miembros,
        }
      }
    )
  }

  useEffect(
    () => {
      loadWorkspace()
    },
    [workspace_id]
  )

  const workspace = response?.workspace
  const miembros = response?.miembros ?? []

  return (
    <main className="workspace-screen">
      <header className="workspace-screen__header">
        <Link className="workspace-screen__back" to="/">
          <span aria-hidden="true">←</span> Espacios de trabajo
        </Link>

        <div className="workspace-screen__identity">
          <img
            className="workspace-screen__logo"
            src={workspace_logo}
            alt=""
            width="48"
            height="48"
          />

          <div className="workspace-screen__titles">
            <h1 className="workspace-screen__name">
              {workspace?.nombre ?? 'Espacio de trabajo'}
            </h1>

            {workspace?.description && (
              <p className="workspace-screen__description">
                {workspace.description}
              </p>
            )}
          </div>
        </div>
      </header>

      <section className="workspace-screen__body">
        {loading && <p className="workspace-screen__message">Cargando espacio de trabajo...</p>}

        {!loading && error && (
          <div className="workspace-screen__feedback">
            <p className="workspace-screen__message workspace-screen__message--error">
              No pudimos abrir este espacio de trabajo: {error}
            </p>

            <button
              type="button"
              className="workspace-screen__retry"
              onClick={loadWorkspace}
            >
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && workspace && (
          <>
            <section className="workspace-screen__members">
              <h2 className="workspace-screen__section-title">
                Miembros ({miembros.length})
              </h2>

              <ul className="workspace-screen__member-list">
                {miembros.map((member) => (
                  <li className="workspace-screen__member" key={member.member_id}>
                    <span
                      className="workspace-screen__member-avatar"
                      style={{ backgroundColor: getAvatarColor(member) }}
                      aria-hidden="true"
                    >
                      {getInitial(member.nombre)}
                    </span>

                    <span className="workspace-screen__member-name">
                      {member.nombre ?? 'Miembro'}
                    </span>

                    <span className="workspace-screen__member-role">
                      {member.rol}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <p className="workspace-screen__message">
              Próximamente: canales de {workspace.nombre}.
            </p>
          </>
        )}
      </section>
    </main>
  )
}

export default WorkspaceScreen
