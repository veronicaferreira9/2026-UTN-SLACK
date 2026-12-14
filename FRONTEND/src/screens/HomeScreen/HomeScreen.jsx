import React from 'react'
import WorkspaceList from '../../Components/WorkspaceList/WorkspaceList'
import './HomeScreen.css'

function HomeScreen() {
  return (
    <main className="home-screen">
      <section
        className="home-screen__panel"
        aria-labelledby="home-screen-title"
      >
        <header className="home-screen__header">
          <h1 className="home-screen__title" id="home-screen-title">
            Espacios de trabajo
          </h1>
        </header>

        <div className="home-screen__body">
          <p className="home-screen__section-label">Lista para comenzar</p>

          <WorkspaceList />
        </div>
      </section>
    </main>
  )
}

export default HomeScreen
