import React from 'react'
import { Link } from 'react-router'
import useWorkspaceList from '../../Hooks/useWorkspaceList'
import workspace_logo from '../../assets/workspace-logo.png'
import './WorkspaceList.css'

const MAX_VISIBLE_MEMBERS = 5

/* Paleta para los recuadros de iniciales de los miembros (sin imagen) */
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

function getMembersLabel(member_count) {
  return member_count === 1 ? '1 miembro' : `${member_count} miembros`
}

/* Los owner/admin primero, para que se vean en el stack de iniciales */
const ROLE_ORDER = { owner: 0, admin: 1, user: 2 }

function sortMembers(members) {
  return [...members].sort((member_a, member_b) => {
    const role_difference =
      (ROLE_ORDER[member_a.rol] ?? 99) - (ROLE_ORDER[member_b.rol] ?? 99)

    if (role_difference !== 0) {
      return role_difference
    }

    return String(member_a.nombre ?? '').localeCompare(String(member_b.nombre ?? ''))
  })
}

function WorkspaceListSkeleton() {
  return (
    <div className="workspace-list__skeleton" role="status" aria-live="polite">
      <span className="workspace-list__skeleton-label">Cargando espacios de trabajo...</span>

      {[0, 1, 2].map((row) => (
        <div className="workspace-list__skeleton-row" key={row} aria-hidden="true">
          <span className="workspace-list__skeleton-logo" />
          <span className="workspace-list__skeleton-lines">
            <span className="workspace-list__skeleton-line workspace-list__skeleton-line--title" />
            <span className="workspace-list__skeleton-line workspace-list__skeleton-line--meta" />
          </span>
        </div>
      ))}
    </div>
  )
}

function WorkspaceList() {
  const {
    workspaces_error,
    workspaces_loading,
    workspaces_response,
    reloadWorkspaces,
  } = useWorkspaceList()

  if (workspaces_loading && !workspaces_response) {
    return <WorkspaceListSkeleton />
  }

  if (workspaces_error && !workspaces_response) {
    return (
      <div className="workspace-list__feedback">
        <p className="workspace-list__feedback-text">
          No pudimos cargar tus espacios de trabajo: {workspaces_error}
        </p>

        <button
          type="button"
          className="workspace-list__retry"
          onClick={reloadWorkspaces}
        >
          Reintentar
        </button>
      </div>
    )
  }

  if (!workspaces_response) {
    return (
      <div className="workspace-list__feedback">
        <p className="workspace-list__feedback-text">
          Ocurrió un problema al obtener la lista de espacios de trabajo.
        </p>

        <button
          type="button"
          className="workspace-list__retry"
          onClick={reloadWorkspaces}
        >
          Reintentar
        </button>
      </div>
    )
  }

  const workspaces = workspaces_response.data?.workspaces ?? []

  if (workspaces.length === 0) {
    return (
      <p className="workspace-list__empty">
        Todavía no sos miembro de ningún espacio de trabajo.
      </p>
    )
  }

  return (
    <ul className="workspace-list">
      {workspaces.map((workspace) => {
        const members = sortMembers(workspace.miembros ?? [])
        const visible_members = members.slice(0, MAX_VISIBLE_MEMBERS)

        return (
          <li key={workspace.workspace_id}>
            <Link
              className="workspace-list__item"
              to={`/workspace/${workspace.workspace_id}`}
            >
              <img
                className="workspace-list__logo"
                src={workspace_logo}
                alt=""
                width="44"
                height="44"
              />

              <span className="workspace-list__info">
                <span className="workspace-list__name">
                  {workspace.workspace_nombre}
                </span>

                <span className="workspace-list__meta">
                  {visible_members.length > 0 && (
                    <span className="workspace-list__avatars" aria-hidden="true">
                      {visible_members.map((member) => (
                        <span
                          className="workspace-list__avatar"
                          key={member.member_id}
                          title={`${member.nombre} (${member.rol})`}
                          style={{ backgroundColor: getAvatarColor(member) }}
                        >
                          {getInitial(member.nombre)}
                        </span>
                      ))}
                    </span>
                  )}

                  <span className="workspace-list__members">
                    {getMembersLabel(members.length)}
                  </span>
                </span>
              </span>

              <svg
                className="workspace-list__arrow"
                viewBox="0 0 24 24"
                width="20"
                height="20"
                aria-hidden="true"
              >
                <path
                  d="M5 12h14M13 6l6 6-6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export default WorkspaceList
