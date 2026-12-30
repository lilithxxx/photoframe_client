import preact from '@preact/preset-vite'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import http from 'node:http'
import { viteSingleFile } from 'vite-plugin-singlefile'

// keep the connection open: the frame's server resets "Connection: close" requests
const frame = {
  target: 'http://127.0.0.1:8080',
  agent: new http.Agent({ keepAlive: true, maxSockets: 1 }),
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [preact(), tailwindcss(), viteSingleFile()],
  server: {
    proxy: {
      '/photos': frame,
      '/thumb': frame,
      '/order': frame,
      '/submit': frame,
    },
  },
})
