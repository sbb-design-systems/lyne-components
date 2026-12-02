import type { Args } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';

import '../../elements/link.ts';

import '../../elements/core/styles/features/layout.private.scss';

import preview from '../config/preview.ts';

const meta = preview.meta<Args>({
  tags: ['!autodocs'],
  decorators: [(story) => html`<div style="padding-block: 2rem;">${story()}</div>`],
  parameters: {
    layout: 'fullscreen',
  },
  title: 'guides/Layout Stories',
});

const PageSpacingTemplate = (): TemplateResult => html`
  <section class="sbb-page-spacing visualized-page-spacing">
    <div><span>Content</span></div>
  </section>
`;

const PageSpacingExpandedTemplate = (): TemplateResult => html`
  <section class="sbb-page-spacing-expanded visualized-page-spacing">
    <div><span>Content</span></div>
  </section>
`;

const GridContent = (): TemplateResult => html`${repeat(new Array(16), () => html`<div></div>`)}`;

const Warning = (): TemplateResult => html`
  <span class="sbb-text-s">
    This example only intends to visualize the grid and is not meant to be used as is.
    <br />
    <sbb-link href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Grid_Layout">
      See docs on CSS grid </sbb-link
    >.
  </span>
`;

const GridTemplate = (): TemplateResult => html`
  <div class="sbb-grid visualized-grid">${GridContent()}</div>
  <p class="sbb-page-spacing">${Warning()}</p>
`;

const GridExpandedTemplate = (): TemplateResult => html`
  <div class="sbb-grid-expanded visualized-grid">${GridContent()}</div>
  <p class="sbb-page-spacing-expanded">${Warning()}</p>
`;

export const PageSpacing = meta.story({
  render: PageSpacingTemplate,
});

export const PageSpacingExpanded = meta.story({
  render: PageSpacingExpandedTemplate,
});

export const Grid = meta.story({
  render: GridTemplate,
});

export const GridExpanded = meta.story({
  render: GridExpandedTemplate,
});
