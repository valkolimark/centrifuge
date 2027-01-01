'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Family } from '@/content/equipment'

// Keep this selection local to the current brand page. A visitor can override it in the form.
const Selection = createContext<{
  family?: Family
  select: (family: Family) => void
} | null>(null)

export function EquipmentSelection({
  children,
  initial,
}: {
  children: ReactNode
  initial?: Family
}) {
  const [family, select] = useState(initial)
  return <Selection.Provider value={{ family, select }}>{children}</Selection.Provider>
}

export function useEquipmentSelection() {
  return useContext(Selection)
}
