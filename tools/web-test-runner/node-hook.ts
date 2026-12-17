import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { registerHooks } from 'node:module';
import { EOL } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { threadId } from 'node:worker_threads';

import * as sass from 'sass-embedded';
import ts from 'typescript';

const projectRoot = fileURLToPath(new URL('../../', import.meta.url));
const rootHref = new URL('../../', import.meta.url).href;
const tsconfigFile = join(projectRoot, 'tsconfig.json');
const cachePath = join(projectRoot, 'node_modules', '.cache', 'node-hook-typescript-transform');
mkdirSync(cachePath, { recursive: true });
// Remove stale caches (older than a week). This module is loaded by multiple SSR workers
// in parallel, so files might be removed concurrently by another worker.
const staleDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
readdirSync(cachePath, { withFileTypes: true })
  .filter((d) => {
    const stat = d.isFile() && statSync(join(cachePath, d.name), { throwIfNoEntry: false });
    return stat && stat.mtime < staleDate;
  })
  .forEach((d) => rmSync(join(cachePath, d.name), { force: true }));

// TypeScript
const result = ts.readConfigFile(tsconfigFile, ts.sys.readFile);
if (result.error) {
  throw new Error(`Error reading ${tsconfigFile}: ${result.error.messageText}`);
}
const config = ts.parseJsonConfigFileContent(
  result.config,
  ts.sys,
  dirname(tsconfigFile),
  undefined,
  basename(tsconfigFile),
);
config.options.module = ts.ModuleKind.ESNext;
config.options.moduleResolution = ts.ModuleResolutionKind.Bundler;
config.options.rewriteRelativeImportExtensions = false;
const jsonifiedOptions = JSON.stringify(config.options);

// Aliases
const aliases = Object.entries(config.options.paths || {})
  .filter(([alias]) => !alias.includes('*'))
  .map(([alias, paths]) => ({ alias, path: resolve(projectRoot, paths[0]) }));

// Sass
const compileSass = (fileUrl: string): string =>
  sass
    .compile(fileURLToPath(fileUrl), {
      loadPaths: ['.', './node_modules/'],
      importers: [
        {
          findFileUrl(url, _context) {
            if (url.includes('node_modules')) {
              return null;
            }

            for (const { alias, path } of aliases) {
              if (url.startsWith(alias)) {
                const resolvedUrl = url.replace(alias, path);
                return new URL(resolvedUrl, import.meta.url);
              }
            }
            return null;
          },
        },
      ],
    })
    .css.replace(/`/g, '\\`')
    .replace(/\\(?!`)/g, '\\\\');

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@sbb-esta/lyne-')) {
      for (const { alias, path } of aliases) {
        if (specifier.startsWith(alias)) {
          const url = new URL(specifier.replace(alias, path).replace(/\.js$/, '.ts'), rootHref)
            .href;
          return { format: 'module', shortCircuit: true, url };
        }
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (!url.startsWith(rootHref) || url.includes('/node_modules/')) {
      return nextLoad(url, context);
    } else if (url.includes('?raw')) {
      const content = readFileSync(new URL(url), 'utf8');
      const source = `export default \`${content.replace(/`/g, '\\`')}\`;`;
      return { format: 'module', shortCircuit: true, source };
    } else if (url.includes('?inline')) {
      const filePath = fileURLToPath(new URL(url.split('?')[0]));
      const ext = filePath.split('.').pop()?.toLowerCase() ?? '';
      const mimeTypes: Record<string, string> = {
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        gif: 'image/gif',
        svg: 'image/svg+xml',
        webp: 'image/webp',
      };
      const mimeType = mimeTypes[ext] ?? 'application/octet-stream';
      const content = readFileSync(filePath).toString('base64');
      const source = `export default "data:${mimeType};base64,${content}";`;
      return { format: 'module', shortCircuit: true, source };
    } else if (url.includes('.scss?')) {
      const source = `import { css } from 'lit';\nexport default css\`${compileSass(url)}\`;`;
      return { format: 'module', shortCircuit: true, source };
    } else if (url.endsWith('.ts')) {
      const file = fileURLToPath(url);
      const code = readFileSync(file, 'utf8');

      const key = jsonifiedOptions + code;
      const hash = createHash('sha256').update(key).digest('hex');
      const cacheFilePath = join(cachePath, hash);
      if (existsSync(cacheFilePath)) {
        try {
          utimesSync(cacheFilePath, new Date(), new Date());
          const source = readFileSync(cacheFilePath, 'utf-8');
          return { format: 'module', shortCircuit: true, source };
        } catch {
          // The cache file might have been removed concurrently. Fall through to transpiling.
        }
      }

      try {
        const transpileResult = ts.transpileModule(code, {
          compilerOptions: { ...config.options, sourceMap: true, inlineSourceMap: true },
          fileName: file,
          transformers: {
            after: [
              // We want to replace import.meta.env usages with constants.
              // @ts-expect-error The typings are not fully correct, but it is the intended usage.
              (context) => (sourceFile: ts.SourceFile) => {
                const visitor = (node: ts.Node): ts.Node => {
                  if (
                    ts.isPropertyAccessExpression(node) &&
                    ts.isPropertyAccessExpression(node.expression) &&
                    ts.isMetaProperty(node.expression.expression) &&
                    ts.isIdentifier(node.expression.name) &&
                    node.expression.name.escapedText === 'env'
                  ) {
                    return node.name.escapedText === 'DEV'
                      ? context.factory.createTrue()
                      : context.factory.createFalse();
                  }

                  return ts.visitEachChild(node, visitor, context);
                };

                return ts.visitNode(sourceFile, visitor);
              },
            ],
          },
        });

        // Write atomically, so that parallel workers never read a partially written file.
        const tempFilePath = `${cacheFilePath}.${process.pid}.${threadId}.tmp`;
        writeFileSync(tempFilePath, transpileResult.outputText);
        renameSync(tempFilePath, cacheFilePath);
        return { format: 'module', shortCircuit: true, source: transpileResult.outputText };
      } catch (error) {
        throw typeof error === 'string' || error instanceof Error
          ? error
          : ts.flattenDiagnosticMessageText(error as ts.DiagnosticMessageChain, EOL);
      }
    }
    return nextLoad(url, context);
  },
});
