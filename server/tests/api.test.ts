import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Server } from 'node:http'
import { createTaskSchema } from '../src/validators/taskSchemas.js'

let server: Server
let baseUrl: string

before(async () => {
  process.env.MONGODB_URI ??= 'mongodb://127.0.0.1:27017/student-task-manager-test'
  process.env.JWT_SECRET ??= 'test_only_secret_that_is_at_least_32_characters'
  process.env.CLIENT_ORIGIN ??= 'http://localhost:5173'

  const { app } = await import('../src/app.js')

  await new Promise<void>((resolve, reject) => {
    server = app.listen(0, resolve)
    server.once('error', reject)
  })

  const address = server.address()
  assert.ok(address && typeof address !== 'string')
  baseUrl = `http://127.0.0.1:${address.port}`
})

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()))
    })
  }
})

test('health endpoint returns the standard success response', async () => {
  const response = await fetch(`${baseUrl}/api/health`)
  const body = await response.json()

  assert.equal(response.status, 200)
  assert.deepEqual(body, { success: true, data: { status: 'ok' } })
})

test('private task routes reject requests without a session', async () => {
  const response = await fetch(`${baseUrl}/api/tasks`)
  const body = await response.json()

  assert.equal(response.status, 401)
  assert.equal(body.success, false)
})

test('registration validates input before accessing the database', async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email', password: 'short' }),
  })
  const body = await response.json()

  assert.equal(response.status, 400)
  assert.equal(body.error.message, 'Request validation failed.')
})

test('malformed JSON receives a client error response', async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{"email":',
  })
  const body = await response.json()

  assert.equal(response.status, 400)
  assert.equal(body.success, false)
})

test('state-changing requests reject a different browser origin', async () => {
  const response = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { origin: 'https://untrusted.example' },
  })
  const body = await response.json()

  assert.equal(response.status, 403)
  assert.equal(body.error.message, 'Request origin is not allowed.')
})

test('task creation accepts an empty optional description and an ISO date', () => {
  const validTask = createTaskSchema.safeParse({
    title: 'Python Assignment 1',
    description: '',
    subject: 'Python',
    dueDate: '2026-12-24',
    category: 'Assignment',
    priority: 'Medium',
    status: 'Pending',
  })
  const invalidTask = createTaskSchema.safeParse({
    title: 'Python Assignment 1',
    dueDate: null,
  })

  assert.equal(validTask.success, true)
  if (validTask.success) {
    assert.equal(validTask.data.description, '')
  }
  assert.equal(invalidTask.success, false)
})
