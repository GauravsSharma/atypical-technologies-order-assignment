import { Client } from 'pg'
import emitter from '../emitter'

const client = new Client({ connectionString: process.env.DATABASE_URL })

export async function startDbListener() {
  await client.connect()
  await client.query('LISTEN orders_channel')
  console.log('DB listener started — orders_channel sun raha hoon')

  client.on('notification', (msg) => {
    if (!msg.payload) return
    const payload = JSON.parse(msg.payload)
    emitter.emit('order-update', payload) 
  })
}