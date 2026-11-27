import { useId, type ChangeEvent, type TextareaHTMLAttributes, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react'
import styles from './ui.module.css'

export interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'size'> {
  label: string
  error?: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
}

export function TextInput({ label, error, id, className, onChange, ...props }: TextInputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={inputId}>{label}</label>
      <input
        {...props}
        id={inputId}
        onChange={onChange}
        className={[styles.control, error ? styles.invalid : '', className].filter(Boolean).join(' ')}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      {error && <span id={errorId} className={styles.error} role="alert">{error}</span>}
    </div>
  )
}

export interface TextAreaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  label: string
  error?: string
  onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void
}

export function TextArea({ label, error, id, className, onChange, ...props }: TextAreaProps) {
  const generatedId = useId()
  const textareaId = id ?? generatedId
  const errorId = `${textareaId}-error`

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={textareaId}>{label}</label>
      <textarea
        {...props}
        id={textareaId}
        onChange={onChange}
        className={[styles.control, styles.textarea, error ? styles.invalid : '', className].filter(Boolean).join(' ')}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      {error && <span id={errorId} className={styles.error} role="alert">{error}</span>}
    </div>
  )
}

export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  label: string
  options: SelectOption[]
  placeholder?: string
  error?: string
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void
}

export function Select({ label, options, placeholder, error, id, className, onChange, value, ...props }: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const errorId = `${selectId}-error`

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={selectId}>{label}</label>
      <select
        {...props}
        id={selectId}
        value={value}
        onChange={onChange}
        className={[styles.control, error ? styles.invalid : '', className].filter(Boolean).join(' ')}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      >
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>
        ))}
      </select>
      {error && <span id={errorId} className={styles.error} role="alert">{error}</span>}
    </div>
  )
}
