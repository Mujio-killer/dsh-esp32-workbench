/**
 * ESP32 workbench: serves the data file the scheduled weekly search writes.
 *
 * The Client half fetches `/esp32-workbench/data.json` from the same origin;
 * this Host half answers that route from the workspace file so an agent can
 * update it without restarting DSH. A broken or missing file falls back to the
 * last successfully parsed payload so a half-written file never blanks the panel.
 */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const ROUTE_PATH = '/esp32-workbench/data.json'
// The profile links this package to its workspace directory, so the data file
// sits next to this module and the scheduled weekly search can rewrite it.
const DATA_FILE = fileURLToPath(new URL('./data.json', import.meta.url))

let lastGood = null

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

export const inject = ['webServer']

export function apply(ctx) {
  ctx.effect(() => {
    const dispose = ctx.webServer.register({
      kind: 'exact',
      path: ROUTE_PATH,
      resource: async (request) => {
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          return new Response('Method Not Allowed', {
            status: 405,
            headers: { allow: 'GET, HEAD' },
          })
        }

        let text
        try {
          text = await readFile(DATA_FILE, 'utf8')
        } catch (error) {
          if (lastGood) return jsonResponse({ ...lastGood, stale: true })
          if (error && error.code === 'ENOENT') {
            return jsonResponse({ updatedAt: null, items: [] })
          }
          return jsonResponse({ error: 'data-unreadable', message: String(error && error.message) }, 500)
        }

        try {
          lastGood = JSON.parse(text)
        } catch (error) {
          if (lastGood) return jsonResponse({ ...lastGood, stale: true })
          return jsonResponse({ error: 'data-invalid-json', message: String(error && error.message) }, 500)
        }

        return new Response(text, {
          status: 200,
          headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
          },
        })
      },
    })
    return dispose
  }, 'esp32-workbench data route')
}
