import type { Args } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';

import preview from '../../docs/config/preview.ts';
import { sampleImages } from '../core/images.private.ts';
import '../image.ts';
import '../title.ts';
import '../button.ts';
import '../message.ts';

import readme from './readme.md?raw';

const meta = preview.meta<Args>({
  decorators: [(story) => html` <div style="max-width: 45rem; margin: auto;">${story()}</div> `],
  parameters: {
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Message',
});

const DefaultTemplate = (): TemplateResult => html`
  <sbb-message>
    <sbb-image slot="image" image-src=${sampleImages.at(-1)!}></sbb-image>
    <sbb-title level="3" slot="title">Unfortunately, an error has occurred.</sbb-title>
    <p slot="subtitle">Please reload the page or try your search again later.</p>
    <p slot="legend">Error code: 0001</p>
    <sbb-secondary-button slot="action" icon-name="arrows-circle-small"></sbb-secondary-button>
  </sbb-message>
`;

const NoImageTemplate = (): TemplateResult => html`
  <sbb-message>
    <sbb-title level="3" slot="title">Unfortunately, an error has occurred.</sbb-title>
    <p slot="subtitle">Please reload the page or try your search again later.</p>
    <p slot="legend">Error code: 0001</p>
    <sbb-secondary-button slot="action" icon-name="arrows-circle-small"></sbb-secondary-button>
  </sbb-message>
`;

const NoErrorCodeTemplate = (): TemplateResult => html`
  <sbb-message>
    <sbb-image slot="image" image-src=${sampleImages.at(-1)!}></sbb-image>
    <sbb-title level="3" slot="title">Unfortunately, an error has occurred.</sbb-title>
    <p slot="subtitle">Please reload the page or try your search again later.</p>
    <sbb-secondary-button slot="action" icon-name="arrows-circle-small"></sbb-secondary-button>
  </sbb-message>
`;

const NoActionTemplate = (): TemplateResult => html`
  <sbb-message>
    <sbb-image slot="image" image-src=${sampleImages.at(-1)!}></sbb-image>
    <sbb-title level="3" slot="title">Unfortunately, an error has occurred.</sbb-title>
    <p slot="subtitle">Please reload the page or try your search again later.</p>
    <p slot="legend">Error code: 0001</p>
  </sbb-message>
`;

export const Default = meta.story({
  render: DefaultTemplate,
});

export const NoImage = meta.story({
  render: NoImageTemplate,
});

export const NoErrorCode = meta.story({
  render: NoErrorCodeTemplate,
});

export const NoAction = meta.story({
  render: NoActionTemplate,
});
