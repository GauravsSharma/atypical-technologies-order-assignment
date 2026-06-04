'use client'
import { useEffect, useState } from 'react'
// import { Order, SSEPayload } from '@/types/order'

const API = process.env.NEXT_PUBLIC_API_URL

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([])

  // Initial load
  useEffect(() => {
    fetch(`${API}/orders`)
      .then(r => r.json())
      .then(setOrders)
  }, [])

  // SSE connection
  useEffect(() => {
    const source = new EventSource(`${API}/stream`)

    source.onmessage = (event) => {
      const payload: SSEPayload = JSON.parse(event.data)

      setOrders(prev => {
        if (payload.type === 'INSERT') {
          return [payload.record, ...prev]
        }
        if (payload.type === 'UPDATE') {
          return prev.map(o => o.id === payload.record.id ? payload.record : o)
        }
        if (payload.type === 'DELETE') {
          return prev.filter(o => o.id !== payload.record.id)
        }
        return prev
      })
    }

    source.onerror = () => console.error('SSE connection error')

    return () => source.close()   // component unmount pe close karo
  }, [])

  return { orders }
}