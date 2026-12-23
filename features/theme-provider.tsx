'use client'

import * as React from 'react'
import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps,
} from 'next-themes'

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      scriptProps={{ type: typeof window === 'undefined' ? 'text/javascript' : 'text/plain' }}
      {...props}
    >
      {children}
    </NextThemesProvider>
  )
}
