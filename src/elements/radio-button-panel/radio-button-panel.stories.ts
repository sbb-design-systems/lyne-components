import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import type { SbbRadioButtonPanelElement } from './radio-button-panel.component.ts';
import readme from './readme.md?raw';

import '../icon.ts';
import '../title.ts';
import '../card.ts';
import '../radio-button-panel.ts';

const meta = preview.meta<Args>({
  parameters: {
    decorators: [withActions as Decorator],
    actions: {
      handles: ['change', 'input'],
    },
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Radio Button Panel',
});

const value: InputType = {
  control: {
    type: 'text',
  },
};

const checked: InputType = {
  control: {
    type: 'boolean',
  },
};

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
};

const ariaLabel: InputType = {
  control: {
    type: 'text',
  },
};

const labelBoldClass: InputType = {
  control: {
    type: 'boolean',
  },
};

const color: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['white', 'milk'] satisfies SbbRadioButtonPanelElement['color'][],
};

const borderless: InputType = {
  control: {
    type: 'boolean',
  },
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['xs', 's', 'm'] satisfies SbbRadioButtonPanelElement['size'][],
};

const allowEmptySelection: InputType = {
  control: {
    type: 'boolean',
  },
};

const defaultArgTypes: ArgTypes = {
  value,
  checked,
  disabled,
  'aria-label': ariaLabel,
  labelBoldClass,
  color,
  borderless,
  size,
  'allow-empty-selection': allowEmptySelection,
};

const defaultArgs: Args = {
  value: 'First value',
  checked: false,
  disabled: false,
  'aria-label': undefined,
  labelBoldClass: false,
  color: color.options![0],
  borderless: false,
  size: undefined,
  'allow-empty-selection': false,
};

const cardBadge = (): TemplateResult =>
  html`<sbb-card-badge aria-label="Special offer">%</sbb-card-badge>`;

const DefaultTemplate = ({ labelBoldClass, ...args }: Args): TemplateResult =>
  html`<sbb-radio-button-panel ${sbbSpread(args)} name=${args.name || nothing}
    >${labelBoldClass ? html`<span class="sbb-text--bold">Label</span>` : 'Label'}
    <span slot="subtext">Subtext</span>
    <span slot="suffix" style="margin-inline-start: auto; display:flex; align-items:center;">
      <sbb-icon name="diamond-small" style="margin-inline: var(--sbb-spacing-fixed-2x);"></sbb-icon>
      <span class="${args['size'] ? `sbb-text-${args['size']}` : 'sbb-text-m'} sbb-text--bold">
        CHF 40.00
      </span>
    </span>
    ${cardBadge()}
  </sbb-radio-button-panel>`;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const StandaloneTemplate = ({ value, ...args }: Args): TemplateResult => html`
  <form>
    <sbb-title level="6" style="margin-block-start: 0">Group 1</sbb-title>
      ${repeat(
        new Array(3),
        (_, i) =>
          html` <div style="margin-block-start: .5rem">
            ${DefaultTemplate({ ...args, value: `value-${i + 1}`, name: `group-1` })}
          </div>`,
      )}
    </div>

    <sbb-title level="6">Group 2</sbb-title>
    ${repeat(
      new Array(4),
      (_, i) =>
        html` <div style="margin-block-start: .5rem">
          ${DefaultTemplate({ ...args, value: `value-${i + 1}`, name: `group-2` })}
        </div>`,
    )}
  </form>
`;

export const Default = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const Checked = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, checked: true },
});

export const SizeS = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![1] },
});

export const Milk = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, color: color.options![1] },
});

export const Disabled = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true },
});

export const CheckedDisabled = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, checked: true, disabled: true },
});

export const DefaultBold = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, labelBoldClass: true },
});

export const CheckedBold = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, checked: true, labelBoldClass: true },
});

export const StandaloneGroup = meta.story({
  render: StandaloneTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});
