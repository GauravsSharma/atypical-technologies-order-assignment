import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
// import { startDbListener } from './db/listener'
import streamRouter from './routes/stream'
import ordersRouter from './routes/order'
import { startDbListener } from './db/listeners'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

app.use('/stream', streamRouter)
app.use('/orders', ordersRouter)

const PORT = process.env.PORT || 3001

app.listen(PORT, async () => {
    await startDbListener()
    console.log(`Backend chal raha hai: http://localhost:${PORT}`)
})