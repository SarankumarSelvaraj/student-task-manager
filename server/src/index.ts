import { app } from './app.js'
import { connectToDatabase } from './config/database.js'
import { env } from './config/env.js'

async function startServer(): Promise<void> {
  await connectToDatabase()
  app.listen(env.PORT, () => {
    console.info(`API server listening on port ${env.PORT}.`)
  })
}

startServer().catch((error: unknown) => {
  console.error('Server startup failed:', error)
  process.exitCode = 1
})
