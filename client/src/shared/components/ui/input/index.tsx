import type { InputHTMLAttributes } from 'react'
import { cn } from '@/shared/services/cn'

type inputProps = InputHTMLAttributes<HTMLInputElement>

const input = ({ className, type = 'text', ...props }: inputProps) => {
  return (
    <input
      className={cn(
        'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      type={type}
      {...props}
    />
  )
}

export { input as Input }
