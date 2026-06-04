'use client'
import { useOrders } from '@/hooks/useOrders'
import { OrdersTable } from '@/components/OrdersTable'
import { AddOrderForm } from '@/components/AddOrderForm'

export default function Home() {
  const { orders } = useOrders()

  return (
    <main className="max-w-4xl mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">Orders Dashboard</h1>
        <p className="text-sm text-gray-500 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse inline-block"/>
          Live updates via SSE
        </p>
      </div>

      <div className="mb-6">
        <AddOrderForm />
      </div>

      <OrdersTable orders={orders} />
    </main>
  )
}