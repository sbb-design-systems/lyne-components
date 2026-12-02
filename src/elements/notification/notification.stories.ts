import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import { html, nothing, type TemplateResult } from 'lit';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import type { SbbSecondaryButtonElement } from '../button.ts';

import { SbbNotificationElement } from './notification.component.ts';
import readme from './readme.md?raw';
import '../button.ts';
import '../link.ts';
import '../notification.ts';
import '../title.ts';

const appendNotification = (event: Event, args: Args): void => {
  const newNotification = document.createElement('sbb-notification');
  newNotification.style.setProperty(
    '--sbb-notification-margin',
    '0 0 var(--sbb-spacing-fixed-4x) 0',
  );
  newNotification.type = args['type'];
  newNotification.size = args['size'];
  newNotification.readOnly = args['readonly'];
  newNotification.animation = args['animation'];
  newNotification.iconName = args['icon-name'];
  newNotification.innerHTML = args['content'];

  if (args['hasTitle']) {
    const title = document.createElement('sbb-title');
    title.level = '3';
    title.innerText = 'This is a title';
    newNotification.prepend(title);
  }
  (event.target as SbbSecondaryButtonElement).parentElement
    ?.querySelector('.notification-container')
    ?.append(newNotification);
};

const trigger = (args: Args): TemplateResult => html`
  <sbb-secondary-button
    style="max-width: fit-content"
    @click=${(event: Event) => appendNotification(event, args)}
    icon-name="circle-plus-small"
  >
    Add notification
  </sbb-secondary-button>
`;

const pageContent = (): TemplateResult => html`
  <p style="margin: 0;">
    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut
    labore et dolore magna aliqua. Ut enim ad minim veniam, quis
    <sbb-link href="/"> link </sbb-link>
    nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
  </p>
`;

const meta = preview.meta<Args>({
  decorators: [
    (story, context) =>
      html`<div style="display: flex; gap: var(--sbb-spacing-fixed-4x); flex-direction: column;">
        ${trigger(context.args)}
        <div
          class="notification-container"
          style="display: flex; flex-direction: column;"
          aria-live="polite"
        >
          ${story()}
        </div>
        ${pageContent()}
      </div>`,
    withActions as Decorator,
  ],
  parameters: {
    actions: {
      handles: [
        SbbNotificationElement.events.open,
        SbbNotificationElement.events.close,
        SbbNotificationElement.events.beforeopen,
        SbbNotificationElement.events.beforeclose,
      ],
    },
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Notification',
});

const type: InputType = {
  control: {
    type: 'select',
  },
  options: ['info', 'note', 'success', 'warn', 'error'] satisfies SbbNotificationElement['type'][],
};

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['s', 'm'] satisfies SbbNotificationElement['size'][],
};

const readonly: InputType = {
  control: {
    type: 'boolean',
  },
};

const animation: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['all', 'close', 'open', 'none'] satisfies SbbNotificationElement['animation'][],
};

const icon: InputType = {
  control: {
    type: 'text',
  },
};

const hasTitle: InputType = {
  control: {
    type: 'boolean',
  },
};

const content: InputType = {
  control: {
    type: 'text',
  },
};

const basicArgTypes: ArgTypes = {
  type,
  size,
  readonly,
  animation,
  'icon-name': icon,
  hasTitle,
  content,
};

const basicArgs: Args = {
  type: type.options![0],
  size: undefined,
  readonly: false,
  animation: animation.options![0],
  'icon-name': undefined,
  hasTitle: true,
  content:
    'The quick brown fox jumps over the lazy dog. The quick brown fox jumps over the lazy dog.',
};

const simpleNotification = (type: string, title: string): TemplateResult => html`
  <sbb-notification
    type="${type}"
    style="--sbb-notification-margin: 0 0 var(--sbb-spacing-fixed-4x) 0;"
  >
    <sbb-title level="3">${title}</sbb-title>
    This is a ${type} notification.
  </sbb-notification>
`;

const DefaultTemplate = ({ hasTitle, content, ...args }: Args): TemplateResult => html`
  <sbb-notification
    ${sbbSpread({ ...args, animation: 'close' })}
    style="--sbb-notification-margin: 0 0 var(--sbb-spacing-fixed-4x) 0;"
  >
    ${hasTitle ? html`<sbb-title level="3">This is a title</sbb-title>` : nothing} ${content}
    <sbb-link href="/"> Link one</sbb-link>
    <sbb-link href="/"> Link two</sbb-link>
    <sbb-link href="/"> Link three</sbb-link>
  </sbb-notification>
`;

const MultipleNotificationsTemplate = ({
  hasTitle,
  content,
  ...args
}: Args): TemplateResult => html`
  <sbb-notification
    ${sbbSpread({ ...args, animation: 'close' })}
    style="--sbb-notification-margin: 0 0 var(--sbb-spacing-fixed-4x) 0;"
  >
    ${hasTitle ? html`<sbb-title level="3">This is a title</sbb-title>` : nothing} ${content}
    <sbb-link href="/"> Link one</sbb-link>
    <sbb-link href="/"> Link two</sbb-link>
    <sbb-link href="/"> Link three</sbb-link>
  </sbb-notification>

  ${simpleNotification('success', 'Success')} ${simpleNotification('warn', 'Warn')}
  ${simpleNotification('error', 'Error')}
`;

export const Info = meta.story({
  render: DefaultTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs },
});

export const Note = meta.story({
  render: DefaultTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, type: type.options![1] },
});

export const Success = meta.story({
  render: DefaultTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, type: type.options![2] },
});

export const Warn = meta.story({
  render: DefaultTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, type: type.options![3] },
});

export const Error = meta.story({
  render: DefaultTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, type: type.options![4] },
});

export const Readonly = meta.story({
  render: DefaultTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, readonly: true },
});

export const SizeS = meta.story({
  render: DefaultTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, size: 's' },
});

export const SizeM = meta.story({
  render: DefaultTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, size: 'm' },
});

export const MultipleNotifications = meta.story({
  render: MultipleNotificationsTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs },
});

export const WithoutTitle = meta.story({
  render: DefaultTemplate,
  argTypes: basicArgTypes,
  args: { ...basicArgs, hasTitle: false },
});
