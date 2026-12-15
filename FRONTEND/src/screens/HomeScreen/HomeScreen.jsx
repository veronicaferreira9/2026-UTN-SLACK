import React from 'react'
import { Link, useNavigate } from 'react-router'
import WorkspaceList from '../../Components/WorkspaceList/WorkspaceList'
import './HomeScreen.css'

function HomeScreen() {
  const navigate = useNavigate()

  /* Slack ofrece "probar con otro correo": cerramos la sesión y volvemos al login */
  function handleSwitchAccount() {
    localStorage.removeItem('auth_token')
    navigate('/login', { replace: true })
  }

  return (
    <main className="home-screen">
      <div className="home-screen__content">
        <header className="home-screen__page-header">
          <h1 className="home-screen__greeting">Bienvenido a slack!</h1>
          <h2 className="home-screen__subtitle">Mis espacios de trabajo:</h2>
        </header>

        <section
          className="home-screen__panel"
          aria-labelledby="home-screen-title"
        >
          <header className="home-screen__panel-header">
            <h3 className="home-screen__panel-title" id="home-screen-title">
              Espacios de trabajo
            </h3>
          </header>

          <div className="home-screen__body">
            <p className="home-screen__section-label">Listo para comenzar</p>

            <WorkspaceList />
          </div>

          <footer className="home-screen__footer">
            <Link className="home-screen__footer-link" to="/workspaces/new">
              Crea otro espacio de trabajo
            </Link>

            <p className="home-screen__footer-text">
              ¿No puedes ver tu espacio de trabajo?{' '}
              <button
                type="button"
                className="home-screen__footer-action"
                onClick={handleSwitchAccount}
              >
                Prueba con otro correo electrónico
              </button>
            </p>
          </footer>
        </section>
      </div>
    </main>
  )
}

export default HomeScreen
