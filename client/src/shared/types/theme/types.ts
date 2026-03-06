export type semanticColor =
  | 'brand'
  | 'accent'
  | 'surface'
  | 'text'
  | 'border'
  | 'success'
  | 'danger'

export type surfaceVariant = 'page' | 'panel' | 'card' | 'muted'

export type stateVariant = 'default' | 'hover' | 'focus' | 'disabled'

export type designTokenContract = {
  color: Record<semanticColor, string>
  radius: {
    sm: string
    md: string
    lg: string
    xl: string
  }
  shadow: {
    sm: string
    md: string
    lg: string
  }
}
