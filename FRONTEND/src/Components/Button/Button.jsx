import React from 'react'
import './Button.css'

function Button({
  type = 'button',
  variant = 'primary',
  loading = false,
  disabled = false,
  loadingText = 'Cargando...',
  children,
  className = '',
  ...rest
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    loading ? 'btn--loading' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading}
      {...rest}
    >
      {loading && <span className="btn__spinner" aria-hidden="true" />}
      <span className="btn__label">{loading ? loadingText : children}</span>
    </button>
  )
}

export default Button
