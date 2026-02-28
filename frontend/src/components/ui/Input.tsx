import * as React from 'react'
import { cn } from '../../lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    error?: string
    onlyNumbers?: boolean
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type, error, onlyNumbers, onChange, ...props }, ref) => {
        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            if (onlyNumbers) {
                const val = e.target.value
                e.target.value = val.replace(/[^0-9]/g, '')
            }
            if (onChange) {
                onChange(e)
            }
        }

        return (
            <div className="flex flex-col gap-1.5 w-full">
                <input
                    type={type}
                    onChange={handleChange}
                    className={cn(
                        'flex w-full rounded-xl border border-gray-700 bg-gray-800/50 px-4 py-3 text-base text-gray-100 shadow-sm transition-colors',
                        'file:border-0 file:bg-transparent file:text-sm file:font-medium',
                        'placeholder:text-gray-500',
                        'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 focus-visible:border-blue-500',
                        'disabled:cursor-not-allowed disabled:opacity-50',
                        // Ensure min-height 44px for touch targets
                        'min-h-[44px]',
                        error && 'border-red-500 focus-visible:ring-red-500 focus-visible:border-red-500',
                        className
                    )}
                    ref={ref}
                    {...props}
                />
                {error && <span className="text-xs text-red-400 pl-1">{error}</span>}
            </div>
        )
    }
)
Input.displayName = 'Input'

export { Input }
