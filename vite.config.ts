import { cpSync, existsSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

function publishStaticSite(): Plugin {
  return {
    name: 'publish-static-site',
    closeBundle() {
      const dist = resolve('dist')
      const source = existsSync(resolve('static-site')) ? 'static-site' : 'site'
      rmSync(dist, { recursive: true, force: true })
      cpSync(resolve(source), dist, { recursive: true })
    },
  }
}

export default defineConfig({
  plugins: [publishStaticSite()],
})
