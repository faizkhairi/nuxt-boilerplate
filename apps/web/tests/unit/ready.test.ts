import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeEvent } from './helpers'

const queryRaw = vi.hoisted(() => vi.fn())
const logError = vi.hoisted(() => vi.fn())
vi.mock('@myturborepo/database', () => ({ prisma: { $queryRaw: queryRaw } }))
vi.mock('../../server/utils/logger', () => ({ logError }))

const { default: ready } = await import('../../server/api/ready.get')

beforeEach(() => {
  queryRaw.mockReset()
  logError.mockReset()
})

describe('GET /api/ready', () => {
  it('returns ok when the database answers', async () => {
    queryRaw.mockResolvedValue([{ ok: 1 }])
    const { event, res } = makeEvent({ url: '/api/ready' })

    expect(await ready(event)).toEqual({ status: 'ok' })
    expect(res.statusCode).toBe(200)
    expect(logError).not.toHaveBeenCalled()
  })

  it('returns 503 and logs the error when the database is unreachable', async () => {
    const failure = new Error('connect ECONNREFUSED')
    queryRaw.mockRejectedValue(failure)
    const { event, res } = makeEvent({ url: '/api/ready' })

    expect(await ready(event)).toEqual({ status: 'error' })
    expect(res.statusCode).toBe(503)
    expect(logError).toHaveBeenCalledWith(failure, { context: 'ready' })
  })

  it('wraps a non-Error rejection before logging it', async () => {
    queryRaw.mockRejectedValue('boom')
    const { event, res } = makeEvent({ url: '/api/ready' })

    expect(await ready(event)).toEqual({ status: 'error' })
    expect(res.statusCode).toBe(503)
    expect(logError).toHaveBeenCalledWith(expect.objectContaining({ message: 'boom' }), {
      context: 'ready',
    })
  })
})
