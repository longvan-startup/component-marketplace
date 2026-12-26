/** Addresses and paths shared by the Playwright config, the test server and the tests. */
import { join } from 'node:path'

export const GATEWAY_PORT = 43100
export const API_PORT = 43101
export const WEB_PORT = 43102

/** The only address a browser sees, like production: `/api/*` is the API, the rest is the web app. */
export const BASE_URL = `http://localhost:${GATEWAY_PORT}`

export const ROOT_DIR = join(__dirname, '..', '..')

/** The API prints verification links here instead of sending email (NODE_ENV=development). */
export const API_LOG = join(ROOT_DIR, 'e2e', '.output', 'api.log')
