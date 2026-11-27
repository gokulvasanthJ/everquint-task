import type { HTMLAttributes } from 'react'
import styles from './ui.module.css'

export type BadgeVariant = 'default' | 'low' | 'medium' | 'high' | 'info' | 'success' | 'error'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

export function Badge({ variant = 'default', className, children, ...props }: BadgeProps) {
  const variantClass = variant === 'default' ? '' : variant === 'error' ? styles.errorBadge : styles[variant]

  return (
    <span className={[styles.badge, variantClass, className].filter(Boolean).join(' ')} {...props}>
      {children}
    </span>
  )
}
