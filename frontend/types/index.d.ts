type OrderStatus = 'pending' | 'shipped' | 'delivered'

 interface Order {
  id: number
  customer_name: string
  product_name: string
  status: OrderStatus
  updated_at: string
}

 interface SSEPayload {
  type: 'INSERT' | 'UPDATE' | 'DELETE'
  record: Order
}