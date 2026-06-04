import { Router, Request, Response } from 'express'
import emitter from '../emitter'

const router = Router()

router.get('/', (req: Request, res: Response) => {

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  const onUpdate = (data: unknown) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`)
  }

  emitter.on('order-update', onUpdate)
  console.log(`Client connected. Total: ${emitter.listenerCount('order-update')}`)

  req.on('close', () => {
    emitter.off('order-update', onUpdate)
    console.log(`Client disconnected. Total: ${emitter.listenerCount('order-update')}`)
  })
})

export default router