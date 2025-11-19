import { defineConfig } from 'vite'

export default defineConfig(() => {
  return {
    server: {
      port: 1420,
      strictPort: true,
    },
  }
})
