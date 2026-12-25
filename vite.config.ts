import { readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

function walk(dir: string, files: string[] = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, files)
    else files.push(path)
  }
  return files
}

function precacheAssets(): Plugin {
  return {
    name: 'precache-assets',
    closeBundle() {
      const dist = join(process.cwd(), 'dist')
      const urls = walk(dist)
        .map((file) => `/${relative(dist, file).replaceAll('\\', '/')}`)
        .filter((url) => url !== '/sw.js' && url !== '/precache-assets.json')
        .sort()
      writeFileSync(join(dist, 'precache-assets.json'), `${JSON.stringify(urls, null, 2)}\n`)
    },
  }
}

export default defineConfig({
  plugins: [react(), precacheAssets()],
})
