import { existsSync, globSync } from 'node:fs';
import { join } from 'node:path';

import type { TestRunnerPlugin } from '@web/test-runner';
import { createServer, type ViteDevServer } from 'vite';

// Replacement for the Vite client (`/@vite/client`), which Vite injects e.g. for dynamic imports
// with non-static specifiers. The original client connects to the HMR websocket (fixed port 24678
// in middleware mode) and reloads the page when the connection is lost, or throws if the port is
// owned by another process (e.g. a parallel test run). Both abort running tests, so we provide
// the same API without any websocket connection.
const viteClientStub = `
const sheets = new Map();
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return \`\${pathname}?\${queryToInject}\${search ? '&' + search.slice(1) : ''}\${hash || ''}\`;
}
export function updateStyle(id, content) {
  let style = sheets.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    document.head.appendChild(style);
    sheets.set(id, style);
  }
  style.textContent = content;
}
export function removeStyle(id) {
  sheets.get(id)?.remove();
  sheets.delete(id);
}
export function createHotContext() {
  const noop = () => {};
  return {
    data: {},
    accept: noop,
    acceptExports: noop,
    dispose: noop,
    prune: noop,
    decline: noop,
    invalidate: noop,
    on: noop,
    off: noop,
    send: noop,
  };
}
export class ErrorOverlay extends HTMLElement {}
`;

// Reference: https://github.com/remcovaes/web-test-runner-vite-plugin
export function vitePlugin(): TestRunnerPlugin {
  let viteServer: ViteDevServer;

  return {
    name: 'vite-plugin',

    async serverStart({ app, fileWatcher }) {
      const externals = [
        // @web/test-runner-commands needs to establish a web-socket
        // connection. It expects a file to be served from the
        // @web/dev-server. So it should be ignored by Vite.
        '/__web-dev-server__web-socket.js',
      ];
      const clientFiles = globSync('src/{elements,elements-experimental}/**/*.ts', {
        cwd: new URL('../../', import.meta.url),
        withFileTypes: true,
      })
        .filter((d) => d.isFile() && !d.name.endsWith('.stories.ts'))
        .map((d) => join(d.parentPath, d.name));

      viteServer = await createServer({
        clearScreen: false,
        // Disable hmr and the websocket server in favor of the @web/test-runner to take care of
        // restarts. See viteClientStub above.
        server: { middlewareMode: true, hmr: false, ws: false, warmup: { clientFiles } },
        appType: 'custom',
        // Use inline source maps to avoid separate .map file requests.
        // When source maps are external, Vite appends `.js.map` to the URL including
        // the `?wtr-session-id=` query parameter, resulting in a malformed session ID
        // (e.g. `ABC123.js.map`) that WTR cannot resolve, causing an uncaught exception.
        esbuild: { sourcemap: 'inline' },
        plugins: [
          {
            name: 'file-name',
            transform(_src, id) {
              const file = id.split('?')[0];
              if (!file.startsWith('\0') && existsSync(file)) {
                fileWatcher.add(file);
              }
            },
          },
          {
            name: 'vite-client-stub',
            enforce: 'pre',
            load: (id) =>
              id.split('?')[0].endsWith('/vite/dist/client/client.mjs')
                ? viteClientStub
                : undefined,
          },
          {
            name: 'mark-external',
            resolveId: (id) => (externals.includes(id) ? { id, external: true } : undefined),
          },
        ],
        assetsInclude: ['**/*.md'],
        // This configuration is necessary, as vite will otherwise detect dependencies
        // that can be optimized. This will cause vite to reload, which leads to
        // 'Could not import your test module.' errors, that happen randomly.
        // Disabling discovery prevents this from happening at the cost of slightly
        // increased test times.
        optimizeDeps: {
          noDiscovery: true,
        },
        build: {
          cssMinify: 'esbuild',
          minify: true,
        },
      });
      app.use(
        (ctx, next) =>
          new Promise<void>((resolve, reject) => {
            viteServer.middlewares(ctx.req, ctx.res, (err?: unknown) => {
              if (err) {
                reject(err);
              } else {
                resolve(next());
              }
            });
          }),
      );
    },
    async serverStop() {
      return await viteServer.close();
    },
  };
}
