import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { pathToFileURL } from 'node:url'

const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' }
const root = new URL('../', import.meta.url)

export function createPreviewServer(base = '/') {
  return createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname
    const relative = path.slice(base.length) || 'index.html'
    const file = new URL(relative, root)
    if (!path.startsWith(base) || !file.href.startsWith(root.href) || !types[extname(relative)]) {
      res.writeHead(404).end()
      return
    }
    try {
      const buffer = await readFile(file)
      res.writeHead(200, { 'Content-Type': types[extname(relative)] }).end(buffer)
    } catch {
      res.writeHead(404).end()
    }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createPreviewServer().listen(4175, '127.0.0.1', () => console.log('http://127.0.0.1:4175/'))
}
