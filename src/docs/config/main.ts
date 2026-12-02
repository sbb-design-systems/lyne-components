import { fileURLToPath } from 'node:url';

import { defineMain } from '@storybook/web-components-vite/node';
import remarkGfm from 'remark-gfm';
import { mergeConfig, type UserConfig } from 'vite';

import viteConfig from '../../../vite.config.ts';

const projectRoot = fileURLToPath(new URL('../../../', import.meta.url));
export default defineMain({
  features: {
    docgenServer: false,
  },
  core: {
    builder: {
      name: '@storybook/builder-vite',
      options: {
        viteConfigPath: 'vite.config.ts',
      },
    },
  },
  stories: ['../../**/*.mdx', '../../**/*.stories.ts'],
  storySorts: [
    {
      order: [
        'introduction',
        'guides',
        ['Theming', 'Layout', 'DateTime', 'Form Support'],
        'elements',
        'styles',
        'experimental',
        'pages',
        'internals',
      ],
    },
    {
      method: 'alphabetical',
    },
  ],
  addons: [
    '@storybook/addon-a11y',
    {
      name: '@storybook/addon-docs',
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: {
            // We have to use remarkGfm as suggested by storybook docs in order to render markdown tables correctly
            // https://storybook.js.org/docs/writing-docs/mdx#markdown-tables-arent-rendering-correctly
            remarkPlugins: [remarkGfm],
          },
        },
      },
    },
  ],
  framework: {
    name: '@storybook/web-components-vite',
    options: {},
  },
  env: (config) => ({ ...config, VERSION: process.env.VERSION ?? '' }),
  async viteFinal(config) {
    config = mergeConfig(config, viteConfig as UserConfig);

    return mergeConfig(config, <UserConfig>{
      root: projectRoot,
      assetsInclude: ['src/**/*.md'],
      build: {
        cssMinify: 'esbuild',
      },
    });
  },
});
