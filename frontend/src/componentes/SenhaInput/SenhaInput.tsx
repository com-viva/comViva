import { useState } from 'react'
import './SenhaInput.css'

interface SenhaInputProps {
  id: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoComplete?: string
  minLength?: number
  required?: boolean
}

export default function SenhaInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
  minLength,
  required
}: SenhaInputProps) {
  const [visivel, setVisivel] = useState(false)

  return (
    <div className="senha-input">
      <input
        id={id}
        type={visivel ? 'text' : 'password'}
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        minLength={minLength}
        required={required}
      />
      <button
        type="button"
        className="senha-input__alternar"
        onClick={() => setVisivel(atual => !atual)}
        aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
        aria-pressed={visivel}
        aria-controls={id}
        title={visivel ? 'Ocultar senha' : 'Mostrar senha'}
      >
        {visivel ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10.58 10.59a2 2 0 0 0 2.83 2.82" />
            <path d="M9.88 5.09A10.94 10.94 0 0 1 12 4.9c7 0 10 7.1 10 7.1a14.6 14.6 0 0 1-3.1 4.14" />
            <path d="M6.61 6.61A14.9 14.9 0 0 0 2 12s3 7.1 10 7.1a10.8 10.8 0 0 0 5.3-1.34" />
            <path d="M2 2l20 20" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  )
}
