import { cpSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

function publishStaticSite(): Plugin {
  return {
    name: 'publish-static-site',
    closeBundle() {
      const dist = resolve('dist')
      rmSync(dist, { recursive: true, force: true })
      cpSync(resolve('static-site'), dist, { recursive: true })
    },
  }
}

export default defineConfig({
  plugins: [publishStaticSite()],
})
