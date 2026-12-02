import type { Args } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';

import preview from '../../docs/config/preview.ts';

import readme from './readme.md?raw';
import '../teaser-panel.ts';

const meta = preview.meta<Args>({
  parameters: {
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Teaser Panel',
});

const Template = (): TemplateResult => html`
  <div style="height: 550px; position: relative; background-color: rgb(from #ad00ff r g b / 0.2)">
    <sbb-teaser-panel> Break out and explore castles and palaces. </sbb-teaser-panel>
  </div>
`;

export const Default = meta.story({
  render: Template,
});
