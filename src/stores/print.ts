import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CLIENTS, ORDERS, PRODUCTS, QUOTES, productById } from '@/data/mock'
import { nextStage } from '@/data/stages'
import { computePrice, selectedQty } from '@/data/query'
import type {
  Client,
  Order,
  OrderItem,
  OptionType,
  Product,
  ProductionStage,
  Quote,
} from '@/data/types'

let seq = 9000
const nextId = () => ++seq

const today = () => new Date().toISOString().slice(0, 10)
const addDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10)

interface PrintState {
  products: Product[]
  orders: Order[]
  quotes: Quote[]
  clients: Client[]

  // ---- Quotes ----
  /** Create a quote from a product + selected specs; estimate is computed. */
  addQuote: (input: {
    clientId: number
    productId: number
    specs: Partial<Record<OptionType, string>>
  }) => Quote
  updateQuoteStatus: (id: number, status: Quote['status']) => void
  /** Turn an approved quote into a production order (starts at 'arte'). */
  convertQuoteToOrder: (quoteId: number) => Order | null

  // ---- Orders ----
  addOrder: (input: {
    clientId: number
    items: OrderItem[]
    deadlineDays?: number
    notes?: string
  }) => Order
  /** Move an order to the next production stage. */
  advanceProductionStatus: (id: number) => void
  setOrderStage: (id: number, stage: ProductionStage) => void
  attachArt: (id: number, fileName: string, kind: 'image' | 'pdf', sizeKb: number) => void

  // ---- Products ----
  addProduct: (p: Omit<Product, 'id'>) => Product
  updateProduct: (id: number, patch: Partial<Product>) => void
  removeProduct: (id: number) => void

  reset: () => void
}

export const usePrintStore = create<PrintState>()(
  persist(
    (set, get) => ({
      products: PRODUCTS,
      orders: ORDERS,
      quotes: QUOTES,
      clients: CLIENTS,

      addQuote({ clientId, productId, specs }) {
        const product = get().products.find((p) => p.id === productId)
        const estimate = product ? computePrice(product, specs) : 0
        const qty = product ? selectedQty(product, specs) : 1
        const id = nextId()
        const quote: Quote = {
          id,
          code: `ORC-${id}`,
          clientId,
          productId,
          specs,
          qty,
          estimate,
          status: 'novo',
          createdAt: today(),
        }
        set({ quotes: [quote, ...get().quotes] })
        return quote
      },

      updateQuoteStatus(id, status) {
        set({ quotes: get().quotes.map((q) => (q.id === id ? { ...q, status } : q)) })
      },

      convertQuoteToOrder(quoteId) {
        const quote = get().quotes.find((q) => q.id === quoteId)
        if (!quote || quote.orderId) return null
        const product = get().products.find((p) => p.id === quote.productId)
        if (!product) return null
        const id = nextId()
        const order: Order = {
          id,
          code: `PED-${id}`,
          clientId: quote.clientId,
          items: [
            {
              productId: product.id,
              name: product.name,
              category: product.category,
              specs: quote.specs,
              qty: quote.qty,
              unitPrice: Math.round((quote.estimate / Math.max(1, quote.qty)) * 100) / 100,
            },
          ],
          total: quote.estimate,
          stage: 'arte',
          createdAt: today(),
          deadline: addDays(product.leadDays),
          art: null,
        }
        set({
          orders: [order, ...get().orders],
          quotes: get().quotes.map((q) =>
            q.id === quoteId ? { ...q, status: 'aprovado', orderId: id } : q
          ),
        })
        return order
      },

      addOrder({ clientId, items, deadlineDays, notes }) {
        const id = nextId()
        const total = items.reduce((s, it) => s + it.unitPrice * it.qty, 0)
        const lead = deadlineDays ?? Math.max(...items.map((it) => productById(it.productId)?.leadDays ?? 3))
        const order: Order = {
          id,
          code: `PED-${id}`,
          clientId,
          items,
          total: Math.round(total * 100) / 100,
          stage: 'arte',
          createdAt: today(),
          deadline: addDays(lead),
          art: null,
          notes,
        }
        set({ orders: [order, ...get().orders] })
        return order
      },

      advanceProductionStatus(id) {
        set({
          orders: get().orders.map((o) => {
            if (o.id !== id) return o
            const next = nextStage(o.stage)
            return next ? { ...o, stage: next } : o
          }),
        })
      },

      setOrderStage(id, stage) {
        set({ orders: get().orders.map((o) => (o.id === id ? { ...o, stage } : o)) })
      },

      attachArt(id, fileName, kind, sizeKb) {
        set({
          orders: get().orders.map((o) =>
            o.id === id ? { ...o, art: { name: fileName, kind, sizeKb, uploadedAt: today() } } : o
          ),
        })
      },

      addProduct(p) {
        const id = nextId()
        const product: Product = { ...p, id }
        set({ products: [product, ...get().products] })
        return product
      },

      updateProduct(id, patch) {
        set({ products: get().products.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
      },

      removeProduct(id) {
        set({ products: get().products.filter((p) => p.id !== id) })
      },

      reset() {
        set({ products: PRODUCTS, orders: ORDERS, quotes: QUOTES, clients: CLIENTS })
      },
    }),
    { name: 'pr-print' }
  )
)
