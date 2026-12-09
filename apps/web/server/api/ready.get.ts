import { defineEventHandler, setResponseStatus } from 'h3'
import { prisma } from '@myturborepo/database'
import { logError } from '../utils/logger'

/**
 * GET /api/ready
 *
 * Readiness probe: runs a cheap query to confirm the database is reachable.
 * Point load balancers and deploy checks here, not liveness checks.
 *
 * @returns {200} { status: "ok" }
 * @returns {503} { status: "error" } - database connection failed (logged)
 */
export default defineEventHandler(async (event) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    return { status: 'ok' }
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { context: 'ready' })
    setResponseStatus(event, 503)
    return { status: 'error' }
  }
})
