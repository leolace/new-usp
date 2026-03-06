import type { HTMLAttributes } from 'react'
import { cn } from '@/shared/services/cn'

type cardProps = HTMLAttributes<HTMLDivElement>

const card = ({ className, ...props }: cardProps) => {
  return (
    <div
      className={cn('rounded-xl border bg-card text-card-foreground shadow', className)}
      {...props}
    />
  )
}

const cardHeader = ({ className, ...props }: cardProps) => {
  return <div className={cn('flex flex-col space-y-1.5 p-6', className)} {...props} />
}

const cardTitle = ({ className, ...props }: cardProps) => {
  return <h3 className={cn('text-2xl font-semibold leading-none tracking-tight', className)} {...props} />
}

const cardDescription = ({ className, ...props }: cardProps) => {
  return <p className={cn('text-sm text-muted-foreground', className)} {...props} />
}

const cardContent = ({ className, ...props }: cardProps) => {
  return <div className={cn('p-6 pt-0', className)} {...props} />
}

export {
  card as Card,
  cardContent as CardContent,
  cardDescription as CardDescription,
  cardHeader as CardHeader,
  cardTitle as CardTitle,
}
