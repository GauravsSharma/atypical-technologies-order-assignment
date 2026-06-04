'use client'
import { useState } from 'react'

const API = process.env.NEXT_PUBLIC_API_URL

export function AddOrderForm() {
  const [customer, setCustomer] = useState('')
  const [product, setProduct]   = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch(`${API}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer_name: customer, product_name: product })
    })
    setCustomer('')
    setProduct('')
    // Table automatically update hoga SSE se — manually kuch nahi karna
  }

  return (
    <form onSubmit={submit} className="flex gap-3 items-end">
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500">Customer</label>
        <input
          value={customer}
          onChange={e => setCustomer(e.target.value)}
          placeholder="Rahul Sharma"
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500">Product</label>
        <input
          value={product}
          onChange={e => setProduct(e.target.value)}
          placeholder="iPhone 15"
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
      >
        Add Order
      </button>
    </form>
  )
}