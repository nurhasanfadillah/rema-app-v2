import * as React from 'react'
import { cn } from '../../lib/utils'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'outline' | 'ghost' | 'danger'
    size?: 'default' | 'sm' | 'lg' | 'icon'
    asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'default', ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={cn(
                    'inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-50',
                    {
                        'bg-blue-600 text-white hover:bg-blue-700 shadow-sm active:scale-[0.98]': variant === 'primary',
                        'border border-gray-600 bg-transparent hover:bg-gray-800 text-gray-200 active:scale-[0.98]': variant === 'outline',
                        'hover:bg-gray-800 hover:text-gray-100': variant === 'ghost',
                        'bg-red-500/10 text-red-500 hover:bg-red-500/20 active:scale-[0.98]': variant === 'danger',
                        'h-[44px] px-4 py-2': size === 'default', // Touch target min size
                        'h-9 rounded-lg px-3': size === 'sm',
                        'h-12 rounded-xl px-8': size === 'lg',
                        'h-[44px] w-[44px]': size === 'icon',
                    },
                    className
                )}
                {...props}
            />
        )
    }
)
Button.displayName = 'Button'

export { Button }
