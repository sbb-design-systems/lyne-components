import type { Args, ArgTypes } from '@storybook/web-components-vite';
import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import { sampleImages } from '../core/images.private.ts';

import readme from './readme.md?raw';
import type { SbbTeaserElement } from './teaser/teaser.component.ts';

import '../button.ts';
import '../chip-label.ts';
import '../image.ts';
import '../teaser.ts';
import '../title.ts';

const meta = preview.meta<Args>({
  decorators: [(story) => html`<div style="max-width: 760px;">${story()}</div>`],
  parameters: {
    actions: {
      handles: ['click'],
    },
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Teaser',
});

const loremIpsum: string = `Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor
invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea
rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.`;

const title: InputType = {
  control: {
    type: 'text',
  },
};

const chipContent: InputType = {
  control: {
    type: 'text',
  },
};

const alignment: InputType = {
  control: {
    type: 'select',
  },
  options: [
    'before',
    'before-centered',
    'after-centered',
    'after',
    'below',
  ] satisfies SbbTeaserElement['alignment'][],
};

const size: InputType = {
  control: {
    type: 'select',
  },
  options: ['m', 'l'] satisfies SbbTeaserElement['size'][],
};

const hrefs: string[] = [
  'https://www.sbb.ch',
  'https://github.com/sbb-design-systems/lyne-components',
];
const href: InputType = {
  options: Object.keys(hrefs),
  mapping: hrefs,
  control: {
    type: 'select',
    labels: {
      0: 'sbb.ch',
      1: 'GitHub Lyne Components',
    },
  },
  table: {
    category: 'Link',
  },
};

const description: InputType = {
  control: {
    type: 'text',
  },
};

const accessibilityLabel: InputType = {
  control: {
    type: 'text',
  },
};

const commonArgTypes: ArgTypes = {
  title,
  chipContent,
  alignment,
  size,
  description,
};

const linkArgTypes: ArgTypes = {
  ...commonArgTypes,
  href,
  'accessibility-label': accessibilityLabel,
};

const commonArgs: Args = {
  title: 'This is a title',
  chipContent: undefined,
  alignment: 'after-centered',
  size: 'm',
  description: 'This is a paragraph',
};

const linkArgs: Args = {
  ...commonArgs,
  href: href.options![1],
  'accessibility-label':
    'The text which gets exposed to screen reader users. The text should reflect all the information which gets passed into the components slots and which is visible in the Teaser, either through text or iconography',
};

const TemplateDefault = ({
  description,
  title,
  chipContent,
  withButton,
  ...remainingArgs
}: Args): TemplateResult => {
  return html`
    <sbb-teaser ${sbbSpread(remainingArgs)}>
      <figure slot="image" class="sbb-figure">
        <img src=${sampleImages[9]} alt="400x300" width="400" />
        <sbb-chip-label class="sbb-figure-overlap-start-start">AI Generated</sbb-chip-label>
      </figure>
      ${
        chipContent && chipContent !== ''
          ? html`<sbb-chip-label>${chipContent}</sbb-chip-label>`
          : nothing
      }
      ${title && title !== '' ? html`<sbb-title level="2">${title}</sbb-title>` : nothing}
      ${description}
      ${withButton ? html`<sbb-secondary-button-static>See more</sbb-secondary-button-static>` : nothing}
    </sbb-teaser>
  `;
};

const TemplateDefaultFixedWidth = ({
  description,
  title,
  chipContent,
  ...remainingArgs
}: Args): TemplateResult => {
  return html`
    <sbb-teaser ${sbbSpread(remainingArgs)} style="width:400px">
      <img src=${sampleImages[9]} alt="400x300" slot="image" width="400" />
      ${
        title && chipContent !== ''
          ? html`<sbb-chip-label>${chipContent}</sbb-chip-label>`
          : nothing
      }
      ${title && title !== '' ? html`<sbb-title level="2">${title}</sbb-title>` : nothing}
      ${description}
    </sbb-teaser>
  `;
};

const TemplateCustom = ({
  description,
  title,
  chipContent,
  ...remainingArgs
}: Args): TemplateResult => {
  return html`
    <sbb-teaser ${sbbSpread(remainingArgs)}>
      <img
        src=${sampleImages[9]}
        alt="200x100"
        class="sbb-image-2-1"
        style="width: 200px;"
        slot="image"
      />
      ${
        chipContent && chipContent !== ''
          ? html`<sbb-chip-label>${chipContent}</sbb-chip-label>`
          : nothing
      }
      ${title && title !== '' ? html`<sbb-title level="2">${title}</sbb-title>` : nothing}
      ${description}
    </sbb-teaser>
  `;
};

const TemplateSlots = ({
  title,
  chipContent,
  description,
  ...remainingArgs
}: Args): TemplateResult => {
  return html`
    <sbb-teaser ${sbbSpread(remainingArgs)}>
      <img src=${sampleImages[9]} alt="400x300" slot="image" width="400" />
      ${
        chipContent && chipContent !== ''
          ? html`<sbb-chip-label>${chipContent}</sbb-chip-label>`
          : nothing
      }
      ${title && title !== '' ? html`<sbb-title level="2">${title}</sbb-title>` : nothing}
      ${description}
    </sbb-teaser>
  `;
};

const TemplateList = (args: Args): TemplateResult => html`
  <ul style="list-style: none;">
    ${repeat(
      new Array(6),
      () => html`<li style="margin-block: 1rem;">${TemplateDefault(args)}</li>`,
    )}
  </ul>
`;

const TemplateGrid = ({ description, ...remainingArgs }: Args): TemplateResult => html`
  <div style="display:grid; gap: 2rem; grid-template-columns: repeat(4, 1fr);">
    ${repeat(
      new Array(4),
      () => html`
        <sbb-teaser ${sbbSpread(remainingArgs)} style="--sbb-teaser-align-items: stretch;">
          <figure slot="image" class="sbb-figure" style="width: 100%;">
            <sbb-image image-src=${sampleImages[6]} alt="400x300"></sbb-image>
          </figure>
          ${description}
        </sbb-teaser>
      `,
    )}
  </div>
`;

const TemplateStatic = ({
  description,
  title,
  chipContent,
  ...remainingArgs
}: Args): TemplateResult => {
  return html`
    <sbb-teaser-static ${sbbSpread(remainingArgs)}>
      <figure slot="image" class="sbb-figure">
        <img src=${sampleImages[9]} alt="400x300" width="400" />
        <sbb-chip-label class="sbb-figure-overlap-start-start">AI Generated</sbb-chip-label>
      </figure>
      ${
        chipContent && chipContent !== ''
          ? html`<sbb-chip-label>${chipContent}</sbb-chip-label>`
          : nothing
      }
      ${title && title !== '' ? html`<sbb-title level="2">${title}</sbb-title>` : nothing}
      ${description}
      <sbb-secondary-button-link href="#">See more</sbb-secondary-button-link>
    </sbb-teaser-static>
  `;
};

export const Before = meta.story({
  render: TemplateDefault,
  argTypes: linkArgTypes,
  args: { ...linkArgs, alignment: 'before' },
});

export const BeforeCentered = meta.story({
  render: TemplateDefault,
  argTypes: linkArgTypes,
  args: { ...linkArgs, alignment: 'before-centered' },
});

export const After = meta.story({
  render: TemplateDefault,
  argTypes: linkArgTypes,
  args: { ...linkArgs, alignment: 'after' },
});

export const AfterCentered = meta.story({
  render: TemplateDefault,
  argTypes: linkArgTypes,
  args: { ...linkArgs },
});

export const Below = meta.story({
  render: TemplateDefault,
  argTypes: linkArgTypes,
  args: { ...linkArgs, alignment: 'below' },
});

export const SizeL = meta.story({
  render: TemplateDefault,
  argTypes: linkArgTypes,
  args: { ...linkArgs, size: 'l' },
});

export const AfterCenteredChip = meta.story({
  render: TemplateDefault,
  argTypes: linkArgTypes,
  args: { ...linkArgs, alignment: 'after-centered', chipContent: 'This is a chip.' },
});

export const AfterChip = meta.story({
  render: TemplateDefault,
  argTypes: linkArgTypes,
  args: { ...linkArgs, alignment: 'after', chipContent: 'This is a chip.' },
});

export const AfterWithLongContentChip = meta.story({
  render: TemplateDefaultFixedWidth,
  argTypes: linkArgTypes,
  args: {
    ...linkArgs,
    alignment: 'after',
    chipContent: 'This is a chip which has a very long content and should receive ellipsis.',
  },
});

export const BelowChip = meta.story({
  render: TemplateDefault,
  argTypes: linkArgTypes,
  args: { ...linkArgs, alignment: 'below', chipContent: 'This is a chip.' },
});

export const BelowWithLongContentChip = meta.story({
  render: TemplateDefaultFixedWidth,
  argTypes: linkArgTypes,
  args: {
    ...linkArgs,
    alignment: 'below',
    chipContent: 'This is a chip which has a very long content and should receive ellipsis.',
  },
});

export const WithButton = meta.story({
  render: TemplateDefault,
  argTypes: linkArgTypes,
  args: { ...linkArgs, withButton: true, alignment: 'below' },
});

export const WithLongTextCentered = meta.story({
  render: TemplateDefault,
  argTypes: linkArgTypes,
  args: { ...linkArgs, title: loremIpsum, description: loremIpsum },
});

export const WithLongTextAfter = meta.story({
  render: TemplateDefault,
  argTypes: linkArgTypes,
  args: {
    ...linkArgs,
    title: loremIpsum,
    description: loremIpsum,
    alignment: 'after',
  },
});

export const WithLongTextBelow = meta.story({
  render: TemplateDefault,
  argTypes: linkArgTypes,
  args: {
    ...linkArgs,
    title: loremIpsum,
    description: loremIpsum,
    alignment: 'below',
  },
});

export const WithCustomWidthAndAspectRatio = meta.story({
  render: TemplateCustom,
  argTypes: linkArgTypes,
  args: { ...linkArgs },
});

export const List = meta.story({
  render: TemplateList,
  argTypes: linkArgTypes,
  args: { ...linkArgs },
});

export const WithSlots = meta.story({
  render: TemplateSlots,
  argTypes: linkArgTypes,
  args: { ...linkArgs, chipContent: 'Chip content' },
});

export const Grid = meta.story({
  render: TemplateGrid,
  argTypes: linkArgTypes,
  args: { ...linkArgs, alignment: 'below' },
});

export const Static = meta.story({
  render: TemplateStatic,
  argTypes: commonArgTypes,
  args: { ...commonArgs },
});
