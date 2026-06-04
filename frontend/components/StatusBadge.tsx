// import { OrderStatus } from '@/types/order'

const styles: Record<OrderStatus, string> = {
  pending:   'bg-yellow-100 text-yellow-800',
  shipped:   'bg-blue-100 text-blue-800',
  delivered: 'bg-green-100 text-green-800',
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
      {status}
    </span>
  )
}