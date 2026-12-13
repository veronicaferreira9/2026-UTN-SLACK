import React from 'react'
import './FormField.css'

function FormField({
  label,
  name,
  id,
  type = 'text',
  value,
  onChange,
  hint,
  required = false,
  disabled = false,
  autoComplete,
  placeholder,
}) {
  const fieldId = id || name
  const hintId = hint ? `${fieldId}-hint` : undefined

  return (
    <div className="form-field">
      <label className="form-field__label" htmlFor={fieldId}>
        {label}
        {required && (
          <span className="form-field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <input
        className="form-field__input"
        id={fieldId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-describedby={hintId}
      />

      {hint && (
        <span className="form-field__hint" id={hintId}>
          {hint}
        </span>
      )}
    </div>
  )
}

export default FormField
