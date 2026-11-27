import type { HTMLAttributes } from 'react'
import styles from './ui.module.css'

export type CardProps = HTMLAttributes<HTMLDivElement>

export function Card({ className, children, ...props }: CardProps) {
  return <div className={[styles.card, className].filter(Boolean).join(' ')} {...props}>{children}</div>
}
