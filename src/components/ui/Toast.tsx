import type { HTMLAttributes, ReactNode } from 'react'
import styles from './ui.module.css'

export type ToastVariant = 'success' | 'error' | 'info'

export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  variant?: ToastVariant
  children: ReactNode
  onClose?: () => void
}

export function Toast({ variant = 'info', children, onClose, className, ...props }: ToastProps) {
  const variantClass = variant === 'success' ? styles.alertSuccess : variant === 'error' ? styles.alertError : styles.alertInfo

  return (
    <div
      className={[styles.alert, variantClass, className].filter(Boolean).join(' ')}
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      {...props}
    >
      <div className={styles.alertMessage}>{children}</div>
      {onClose && (
        <button type="button" className={styles.iconButton} onClick={onClose} aria-label="Close notification">×</button>
      )}
    </div>
  )
}
