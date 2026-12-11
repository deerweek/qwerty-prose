import type { IncomingMessage, ServerResponse } from 'node:http'

export function handleApiRequest(
  req: IncomingMessage,
  res: ServerResponse,
  meta?: { mode?: string; port?: number },
): boolean
