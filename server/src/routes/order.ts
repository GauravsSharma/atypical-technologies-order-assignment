import { Router, Request, Response } from 'express'
import prisma from '../lib/prisma'

const router = Router()

router.get('/', async (req: Request, res: Response) => {
  const orders = await prisma.order.findMany({ orderBy: { updated_at: 'desc' } })
  res.json(orders)
})

router.post('/', async (req: Request, res: Response) => {
  const { customer_name, product_name } = req.body
  const order = await prisma.order.create({
    data: { customer_name, product_name, status: 'pending' }
  })
  res.json(order)
})

router.patch('/:id', async (req: Request, res: Response) => {
  const { status } = req.body
  const order = await prisma.order.update({
    where: { id: Number(req.params.id) },
    data: { status }
  })
  res.json(order)
})

router.delete('/:id', async (req: Request, res: Response) => {
  await prisma.order.delete({ where: { id: Number(req.params.id) } })
  res.json({ success: true })
})

export default router