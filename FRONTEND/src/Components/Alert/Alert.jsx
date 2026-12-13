import React from 'react'
import './Alert.css'

const ROLE_BY_TYPE = {
  error: 'alert',
  success: 'status',
  info: 'status',
}

function Alert({ type = 'info', title, children, className = '' }) {
  return (
    <div
      className={`alert alert--${type} ${className}`.trim()}
      role={ROLE_BY_TYPE[type] || 'status'}
    >
      <span className="alert__icon" aria-hidden="true" />
      <div className="alert__content">
        {title && <p className="alert__title">{title}</p>}
        <p className="alert__text">{children}</p>
      </div>
    </div>
  )
}

export default Alert
