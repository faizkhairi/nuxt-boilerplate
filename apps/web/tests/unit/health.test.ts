import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeEvent } from './helpers'

const queryRaw = vi.hoisted(() => vi.fn())
vi.mock('@myturborepo/database', () => ({ prisma: { $queryRaw: queryRaw } }))

const { default: health } = await import('../../server/api/health.get')

beforeEach(() => {
  queryRaw.mockReset()
})

describe('GET /api/health', () => {
  it('returns ok without touching the database', async () => {
    const { event, res } = makeEvent({ url: '/api/health' })

    expect(await health(event)).toEqual({ status: 'ok' })
    expect(res.statusCode).toBe(200)
    expect(queryRaw).not.toHaveBeenCalled()
  })

  it('stays 200 while the database is down', async () => {
    queryRaw.mockRejectedValue(new Error('connect ECONNREFUSED'))
    const { event, res } = makeEvent({ url: '/api/health' })

    expect(await health(event)).toEqual({ status: 'ok' })
    expect(res.statusCode).toBe(200)
  })
})
