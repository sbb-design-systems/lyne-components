import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import { type StyleInfo, styleMap } from 'lit/directives/style-map.js';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import type { SbbErrorElement } from '../form-field.ts';
import type { SbbRadioButtonElement } from '../radio-button.ts';

import type { SbbRadioButtonGroupElement } from './radio-button-group.component.ts';
import readme from './readme.md?raw';
import '../radio-button-group.ts';
import '../radio-button.ts';
import '../radio-button-panel.ts';
import '../form-field.ts';
import '../icon.ts';
import '../card.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: ['change', 'input'],
    },
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Radio Button Group',
});

const suffixStyle: Readonly<StyleInfo> = {
  display: 'flex',
  alignItems: 'center',
  marginInlineStart: 'auto',
};

const cardBadge = (): TemplateResult =>
  html`<sbb-card-badge aria-label="Special offer">%</sbb-card-badge>`;

const suffixAndSubtext = (): TemplateResult => html`
  <span slot="subtext">Subtext</span>
  <span slot="suffix" style=${styleMap(suffixStyle)}>
    <sbb-icon name="diamond-small" style="margin-inline: var(--sbb-spacing-fixed-2x);"></sbb-icon>
    <span class="sbb-text-m sbb-text--bold">CHF 40.00</span>
  </span>
  ${cardBadge()}
`;

const value: InputType = {
  control: {
    type: 'text',
  },
};

const name: InputType = {
  control: {
    type: 'text',
  },
};

const required: InputType = {
  control: {
    type: 'boolean',
  },
};

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
};

const allowEmptySelection: InputType = {
  control: {
    type: 'boolean',
  },
};

const orientation: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['horizontal', 'vertical'],
};

const horizontalFrom: InputType = {
  control: {
    type: 'select',
  },
  options: ['unset', 'zero', 'small', 'large', 'ultra'],
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['xs', 's', 'm'] satisfies SbbRadioButtonGroupElement['size'][],
};

const ariaLabel: InputType = {
  control: {
    type: 'text',
  },
};

const defaultArgTypes: ArgTypes = {
  value,
  name,
  required,
  disabled,
  'allow-empty-selection': allowEmptySelection,
  orientation,
  'horizontal-from': horizontalFrom,
  size,
  'aria-label': ariaLabel,
};

const defaultArgs: Args = {
  value: 'Value two',
  name: undefined,
  required: false,
  disabled: false,
  'allow-empty-selection': false,
  orientation: orientation.options![0],
  'horizontal-from': undefined,
  size: undefined,
  'aria-label': undefined,
};

const complexValues = [
  { id: 1, name: 'Option 1' },
  { id: 2, name: 'Option 2' },
  { id: 3, name: 'Option 3' },
];

const changeEventHandler = (event: Event): void => {
  const div = document.createElement('div');
  div.innerText = `current value is: ${JSON.stringify((event.target as SbbRadioButtonElement).value)}`;
  document.getElementById('container-value')!.append(div);
};

const radioButtons = (): TemplateResult => html`
  <sbb-radio-button value="Value one">Value one</sbb-radio-button>
  <sbb-radio-button value="Value two">Value two</sbb-radio-button>
  <sbb-radio-button value="Value three" disabled> Value three </sbb-radio-button>
  <sbb-radio-button value="Value four">Value four</sbb-radio-button>
`;

const radioButtonPanels = (): TemplateResult => html`
  <sbb-radio-button-panel value="Value one">Value 1 ${suffixAndSubtext()}</sbb-radio-button-panel>
  <sbb-radio-button-panel value="Value two">Value 2 ${suffixAndSubtext()}</sbb-radio-button-panel>
  <sbb-radio-button-panel value="Value three">
    Value 3 ${suffixAndSubtext()}</sbb-radio-button-panel
  >
`;

const DefaultTemplate = (args: Args): TemplateResult => html`
  <sbb-radio-button-group ${sbbSpread(args)}>${radioButtons()}</sbb-radio-button-group>
`;

const CompareWithTemplate = ({ ...args }: Args): TemplateResult => html`
  <sbb-radio-button-group
    .compareWith=${(v1: (typeof complexValues)[number] | null, v2: (typeof complexValues)[number] | null) => v1?.id === v2?.id}
    .value=${{ id: 1 }}
    @change=${(event: Event) => changeEventHandler(event)}
    ${sbbSpread(args)}
  >
    ${complexValues.map((v) => html`<sbb-radio-button .value=${v}>${v.name}</sbb-radio-button>`)}
  </sbb-radio-button-group>
  <div id="container-value" style="margin-block-start: 2rem; color: var(--sbb-color-smoke);">
    <div>current value is: {"id":1}</div>
  </div>
`;

const PanelTemplate = (args: Args): TemplateResult => html`
  <sbb-radio-button-group ${sbbSpread(args)}>${radioButtonPanels()}</sbb-radio-button-group>
`;

const ErrorMessageTemplate = (args: Args): TemplateResult => {
  const error: SbbErrorElement = document.createElement('sbb-error');
  error.setAttribute('slot', 'error');
  error.textContent = 'This is a required field.';

  return html`
    <sbb-radio-button-group
      ${sbbSpread(args)}
      @change=${(event: Event) => {
        if ((event.currentTarget as SbbRadioButtonGroupElement).value) {
          error.remove();
        } else if (args.required) {
          (event.target as HTMLElement).closest('sbb-radio-button-group')?.append(error);
        }
      }}
    >
      ${radioButtons()} ${args.required && error}
    </sbb-radio-button-group>
  `;
};

export const Horizontal = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const Vertical = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, orientation: orientation.options![1] },
});

export const VerticalToHorizontal = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    orientation: orientation.options![1],
    'horizontal-from': horizontalFrom.options![4],
  },
});

export const HorizontalSizeS = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![1] },
});

export const VerticalSizeS = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, orientation: orientation.options![1], size: size.options![1] },
});

export const SizeXS = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, size: size.options![0] },
});

export const Disabled = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true },
});

export const AllowEmptySelection = meta.story({
  render: DefaultTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, value: undefined, 'allow-empty-selection': true },
});

export const CompareWith = meta.story({
  render: CompareWithTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, value: undefined },
});

export const ErrorMessage = meta.story({
  render: ErrorMessageTemplate,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    value: undefined,
    required: true,
    'allow-empty-selection': true,
  },
});

export const ErrorMessageVertical = meta.story({
  render: ErrorMessageTemplate,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    value: undefined,
    required: true,
    orientation: orientation.options![1],
    'allow-empty-selection': true,
  },
});

export const HorizontalPanels = meta.story({
  render: PanelTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const VerticalPanels = meta.story({
  render: PanelTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, orientation: orientation.options![1] },
});

export const VerticalToHorizontalPanels = meta.story({
  render: PanelTemplate,
  argTypes: defaultArgTypes,
  args: {
    ...defaultArgs,
    orientation: orientation.options![1],
    'horizontal-from': horizontalFrom.options![4],
  },
});
