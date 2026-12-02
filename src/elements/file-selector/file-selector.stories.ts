import type { Args, ArgTypes, Decorator } from '@storybook/web-components-vite';
import { type TemplateResult } from 'lit';
import { html, unsafeStatic } from 'lit/static-html.js';
import { withActions } from 'storybook/actions/decorator';
import type { InputType } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';
import type { SbbFileChangeEvent, SbbFileSelectorDropzoneElement } from '../file-selector.ts';
import { SbbFileSelectorElement } from '../file-selector.ts';
import type { SbbErrorElement } from '../form-field.ts';

import readme from './readme.md?raw';

import '../form-field.ts';

/* eslint-disable lit/binding-positions */
const meta = preview.meta<Args>({
  decorators: [withActions as Decorator],
  parameters: {
    actions: {
      handles: [SbbFileSelectorElement.events.filechanged],
    },
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/File Selector',
});

const FileSelectorTemplate = ({ tag, ...args }: Args): TemplateResult =>
  html`<${unsafeStatic(tag)} ${sbbSpread(args)}></${unsafeStatic(tag)}>`;

const FileSelectorTemplateWithError = ({ tag, ...args }: Args): TemplateResult => {
  const error: SbbErrorElement = document.createElement('sbb-error');
  error.setAttribute('slot', 'error');
  error.textContent = 'There has been an error.';

  return html`
    <${unsafeStatic(tag)}
      ${sbbSpread(args)}
      id="sbb-file-selector"
      @filechanged=${(event: SbbFileChangeEvent) => {
        if (event.files && event.files.length > 0) {
          (event.target as SbbFileSelectorElement | SbbFileSelectorDropzoneElement)!.append(error);
        } else {
          error.remove();
        }
      }}
    ></${unsafeStatic(tag)}>
  `;
};
/* eslint-enable lit/binding-positions */

const size: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['s', 'm'] satisfies SbbFileSelectorElement['size'][],
};

const disabled: InputType = {
  control: {
    type: 'boolean',
  },
};

const multiple: InputType = {
  control: {
    type: 'boolean',
  },
};

const multipleMode: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['default', 'persistent'] satisfies SbbFileSelectorElement['multipleMode'][],
};

const accept: InputType = {
  control: {
    type: 'text',
  },
};

const accessibilityLabel: InputType = {
  control: {
    type: 'text',
  },
};

const tag: InputType = {
  control: {
    type: 'text',
  },
  table: {
    disable: true,
  },
};

const fileSelectorDefaultArgTypes: ArgTypes = {
  tag,
  size,
  disabled,
  multiple,
  'multiple-mode': multipleMode,
  accept,
  'accessibility-label': accessibilityLabel,
};

/**
 * NOTE
 * The tag is the tagName of the component to display in stories,
 * so it must be overridden before use.
 */
const fileSelectorDefaultArgs: Args = {
  size: undefined,
  disabled: false,
  multiple: false,
  'multiple-mode': multipleMode.options![0],
  accept: undefined,
  'accessibility-label': 'Select from hard disk',
};

const fileSelectorMultipleDefaultArgs: Args = {
  ...fileSelectorDefaultArgs,
  multiple: true,
  'accessibility-label': 'Select from hard disk - multiple files allowed',
};

const titleContent: InputType = {
  control: {
    type: 'text',
  },
};

const defaultArgTypes: ArgTypes = { ...fileSelectorDefaultArgTypes };
const defaultArgs: Args = { ...fileSelectorDefaultArgs, tag: 'sbb-file-selector' };

export const Default = meta.story({
  render: FileSelectorTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});
export const Disabled = meta.story({
  render: FileSelectorTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, disabled: true },
});
export const Multi = meta.story({
  render: FileSelectorTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, ...fileSelectorMultipleDefaultArgs },
});
export const MultiPersistent = meta.story({
  render: FileSelectorTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, ...fileSelectorMultipleDefaultArgs, 'multiple-mode': 'persistent' },
});
export const WithError = meta.story({
  render: FileSelectorTemplateWithError,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});
export const OnlyPDF = meta.story({
  render: FileSelectorTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, accept: '.pdf' },
});
export const MultiSizeS = meta.story({
  render: FileSelectorTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs, ...fileSelectorMultipleDefaultArgs, size: size.options![0] },
});

const fileSelectorDropzoneArgTypes: ArgTypes = {
  ...fileSelectorDefaultArgTypes,
  'title-content': titleContent,
};

const fileSelectorDropzoneArgs: Args = {
  ...fileSelectorDefaultArgs,
  'title-content': 'Title',
  tag: 'sbb-file-selector-dropzone',
};

export const Dropzone = meta.story({
  render: FileSelectorTemplate,
  argTypes: fileSelectorDropzoneArgTypes,
  args: { ...fileSelectorDropzoneArgs },
});
export const DropzoneDisabled = meta.story({
  render: FileSelectorTemplate,
  argTypes: fileSelectorDropzoneArgTypes,
  args: { ...fileSelectorDropzoneArgs, disabled: true },
});
export const DropzoneMulti = meta.story({
  render: FileSelectorTemplate,
  argTypes: fileSelectorDropzoneArgTypes,
  args: { ...fileSelectorDropzoneArgs, ...fileSelectorMultipleDefaultArgs },
});
export const DropzoneMultiPersistent = meta.story({
  render: FileSelectorTemplate,
  argTypes: fileSelectorDropzoneArgTypes,
  args: {
    ...fileSelectorDropzoneArgs,
    ...fileSelectorMultipleDefaultArgs,
    'multiple-mode': 'persistent',
  },
});
export const DropzoneWithError = meta.story({
  render: FileSelectorTemplateWithError,
  argTypes: fileSelectorDropzoneArgTypes,
  args: { ...fileSelectorDropzoneArgs },
});
export const DropzoneOnlyPDF = meta.story({
  render: FileSelectorTemplate,
  argTypes: fileSelectorDropzoneArgTypes,
  args: { ...fileSelectorDropzoneArgs, accept: '.pdf' },
});
export const DropzoneMultiSizeM = meta.story({
  render: FileSelectorTemplate,
  argTypes: fileSelectorDropzoneArgTypes,
  args: { ...fileSelectorDropzoneArgs, ...fileSelectorMultipleDefaultArgs, size: size.options![1] },
});
