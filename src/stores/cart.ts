import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CategoryId, OptionType } from '@/data/types'

/** A configured print item ready to be added to an order draft. */
export interface ConfiguredItem {
  /** unique line id (product + specs hash) */
  id: string
  productId: number
  slug: string
  name: string
  category: CategoryId
  image: string
  /** selected option labels keyed by type, e.g. { tamanho: '9x5 cm' } */
  specs: Partial<Record<OptionType, string>>
  /** unit count (from the quantidade option) */
  qty: number
  /** calculated total for this configured line */
  price: number
}

function lineKey(productId: number, specs: Partial<Record<OptionType, string>>): string {
  return [productId, specs.tamanho ?? '', specs.papel ?? '', specs.acabamento ?? '', specs.quantidade ?? ''].join('|')
}

interface CartState {
  items: ConfiguredItem[]
  add: (item: Omit<ConfiguredItem, 'id'>) => void
  remove: (id: string) => void
  clear: () => void
  count: () => number
  total: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add(item) {
        const id = lineKey(item.productId, item.specs)
        const existing = get().items.find((i) => i.id === id)
        if (existing) {
          // same configuration: keep one line (configured qty already encodes the run)
          set({ items: get().items.map((i) => (i.id === id ? { ...item, id } : i)) })
        } else {
          set({ items: [...get().items, { ...item, id }] })
        }
      },
      remove(id) {
        set({ items: get().items.filter((i) => i.id !== id) })
      },
      clear() {
        set({ items: [] })
      },
      count() {
        return get().items.length
      },
      total() {
        return Math.round(get().items.reduce((s, i) => s + i.price, 0) * 100) / 100
      },
    }),
    { name: 'pr-cart', partialize: (s) => ({ items: s.items }) }
  )
)
