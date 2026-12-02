import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import type { SbbButtonElement } from '../button.ts';

import readme from './readme.md?raw';
import { SbbToastElement } from './toast.component.ts';

import '../toast.ts';
import '../button.ts';
import '../link.ts';

const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: [
        SbbToastElement.events.beforeopen,
        SbbToastElement.events.open,
        SbbToastElement.events.beforeclose,
        SbbToastElement.events.close,
      ],
    },
    docs: {
      // Setting the iFrame height ensures that the story has enough space when used in the docs section.
      story: { inline: false, iframeHeight: '200px' },
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Toast',
});

const position: InputType = {
  control: {
    type: 'select',
  },
  options: [
    'top-left',
    'top-center',
    'top-right',
    'top-start',
    'top-end',
    'bottom-left',
    'bottom-center',
    'bottom-right',
    'bottom-start',
    'bottom-end',
  ],
};

const readonly: InputType = {
  control: {
    type: 'boolean',
  },
};

const timeout: InputType = {
  control: {
    type: 'number',
    step: 500,
  },
};

const politeness: InputType = {
  control: {
    type: 'select',
  },
  options: ['assertive', 'polite', 'off'],
};

const iconName: InputType = {
  control: {
    type: 'text',
  },
};

const defaultArgTypes: ArgTypes = {
  position,
  readonly,
  timeout,
  politeness,
  'icon-name': iconName,
};

const defaultArgs: Args = {
  position: 'bottom-center',
  readonly: false,
  timeout: 0,
  politeness: 'polite',
  'icon-name': 'circle-tick-small',
};

const toastTemplate = (
  { timeout, ...args }: Args,
  action: string | null,
  contentLength = 's',
): TemplateResult => html`
  <sbb-button
    @click=${(event: Event) =>
      (event.currentTarget as SbbButtonElement).parentElement!.querySelector('sbb-toast')!.open()}
  >
    Show toast
  </sbb-button>
  <sbb-toast timeout=${timeout} ${sbbSpread(args)}>
    ${
      contentLength === 's'
        ? 'Lorem ipsum dolor'
        : 'Lorem ipsum dolor sit amet, ipsum consectetur adipiscing elit.'
    }
    ${
      action === 'button'
        ? html`<sbb-transparent-button
            slot="action"
            icon-name="clock-small"
            aria-label="Remind me later"
            sbb-toast-close
          ></sbb-transparent-button>`
        : nothing
    }
    ${
      action === 'link'
        ? html`<sbb-link slot="action" sbb-toast-close href="https://www.sbb.ch" target="_blank">
            Link action
          </sbb-link>`
        : nothing
    }
  </sbb-toast>
`;

const Template = (args: Args): TemplateResult => toastTemplate(args, null, 's');

const LongContentTemplate = (args: Args): TemplateResult => toastTemplate(args, 'button', 'l');

const ActionButtonTemplate = (args: Args): TemplateResult => toastTemplate(args, 'button', 's');

const ActionLinkTemplate = (args: Args): TemplateResult => toastTemplate(args, 'link', 's');

export const Basic = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const ReadOnlyWithTimeout = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, readonly: true, timeout: 5000 },
});

export const LongContent = meta.story({
  render: LongContentTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const WithActionButton = meta.story({
  render: ActionButtonTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const WithActionLink = meta.story({
  render: ActionLinkTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});
