import React from 'react'
import Alert from '../Alert/Alert'
import Button from '../Button/Button'
import './Form.css'

function Form({
  onSubmit,
  loading = false,
  error,
  success,
  submitLabel = 'Enviar',
  loadingText = 'Cargando...',
  title,
  subtitle,
  children,
  className = '',
}) {
  const hasMessages = Boolean(error || success)

  return (
    <form className={`form ${className}`.trim()} onSubmit={onSubmit}>
      {(title || subtitle) && (
        <header className="form__header">
          {title && <h1 className="form__title">{title}</h1>}
          {subtitle && <p className="form__subtitle">{subtitle}</p>}
        </header>
      )}

      <div className="form__fields">{children}</div>

      <Button type="submit" loading={loading} loadingText={loadingText}>
        {submitLabel}
      </Button>

      {hasMessages && (
        <div className="form__messages" aria-live="polite">
          {error && <Alert type="error">{error}</Alert>}
          {success && <Alert type="success">{success}</Alert>}
        </div>
      )}
    </form>
  )
}

export default Form
