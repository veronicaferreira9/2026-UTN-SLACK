import React from 'react'
import './AuthLayout.css'

function AuthLayout({
  brandTitle = 'Tu equipo, tu espacio de trabajo.',
  brandText = 'Organizá conversaciones, compartí archivos y mantené a todo tu equipo en sintonía.',
  children,
  className = '',
}) {
  return (
    <div className={`auth-layout ${className}`.trim()}>
      <aside className="auth-layout__brand">
        <span className="auth-layout__logo">Slack</span>
        <h2 className="auth-layout__brand-title">{brandTitle}</h2>
        <p className="auth-layout__brand-text">{brandText}</p>
      </aside>

      <main className="auth-layout__panel">
        <section className="auth-layout__card">{children}</section>
      </main>
    </div>
  )
}

export default AuthLayout
