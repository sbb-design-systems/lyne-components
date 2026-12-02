import type { Args, StoryContext } from '@storybook/web-components-vite';

import preview from '../../config/preview.ts';

import { homeLoggedInTemplate } from './home-logged-in.ts';
import { homeTemplate } from './home.ts';
import readme from './readme.md?raw';

const meta = preview.meta<Args>({
  argTypes: {
    negative: { control: { type: 'boolean' } },
    expanded: { control: { type: 'boolean' } },
  },
  args: {
    negative: false,
    expanded: false,
  },
  parameters: {
    backgroundColor: (context: StoryContext) =>
      context.args.negative
        ? 'var(--sbb-background-color-1-negative)'
        : 'var(--sbb-background-color-1)',
    docs: {
      description: {
        component: readme,
      },
    },
    layout: 'fullscreen',
  },
  title: 'pages/home',
});

export const home = meta.story({
  render: homeTemplate,
});

export const homeLoggedIn = meta.story({
  render: homeLoggedInTemplate,
});
