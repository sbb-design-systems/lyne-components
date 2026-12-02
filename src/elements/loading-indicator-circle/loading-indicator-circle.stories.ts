import type { Args, ArgTypes } from '@storybook/web-components-vite';
import type { TemplateResult } from 'lit';
import { html } from 'lit';
import { type StyleInfo, styleMap } from 'lit/directives/style-map.js';
import type { InputType, StoryContext } from 'storybook/internal/types';

import preview from '../../docs/config/preview.ts';
import { sbbSpread } from '../../docs/helpers/spread.ts';

import type { SbbLoadingIndicatorCircleElement } from './loading-indicator-circle.component.ts';
import readme from './readme.md?raw';

import '../loading-indicator-circle.ts';
import '../button.ts';
import '../title.ts';
import '../card.ts';

const meta = preview.meta<Args>({
  decorators: [
    (story, context) => {
      if (context.args.color === 'white') {
        return html`<div
          style="color: var(--sbb-color-1-negative); --sbb-title-color: var(--sbb-color-1-negative)"
        >
          ${story()}
        </div>`;
      }
      return story();
    },
  ],
  parameters: {
    backgroundColor: (context: StoryContext) =>
      context.args.color === 'white'
        ? 'var(--sbb-background-color-1-negative)'
        : 'var(--sbb-background-color-1)',
    docs: {
      description: {
        component: readme,
      },
    },
  },
  title: 'elements/Loading Indicator Circle',
});

const getLoader = (event: Event): SbbLoadingIndicatorCircleElement =>
  (event.currentTarget as HTMLElement).parentElement!.querySelector(
    'sbb-loading-indicator-circle',
  )!;

const getLoadingResult = (event: Event): HTMLParagraphElement =>
  (event.currentTarget as HTMLElement).parentElement!.querySelector('.loading-result')!;

const loadingRequestIdAttribute = 'data-request-id';

const beginLoadingRequest = (loader: SbbLoadingIndicatorCircleElement): string => {
  const requestId = `${Number(loader.getAttribute(loadingRequestIdAttribute) ?? '0') + 1}`;
  loader.setAttribute(loadingRequestIdAttribute, requestId);

  return requestId;
};

const createLoadingIndicator = (event: Event): void => {
  const loader: SbbLoadingIndicatorCircleElement = document.createElement(
    'sbb-loading-indicator-circle',
  );
  const container = (event.currentTarget as HTMLElement).parentElement!.querySelector(
    '.loader-container',
  )!;
  loader.setAttribute('aria-label', 'Loading, please wait');
  container.append(loader);
  setTimeout(() => {
    const p = document.createElement('p');
    p.textContent = "Loading complete. Here's your data: ...";
    container.append(p);
    loader.remove();
  }, 5000);
};

const showLoadingIndicatorWithMinimumDisplayTime = (event: Event): void => {
  const loader = getLoader(event);
  const result = getLoadingResult(event);
  const requestId = beginLoadingRequest(loader);

  loader.style.display = 'inline-block';
  result.hidden = true;

  // Minimum display time in milliseconds
  const minimumDisplayTime = 500;
  const minimumDisplayTimePromise = new Promise((resolve) =>
    setTimeout(resolve, minimumDisplayTime),
  );

  // Mock an API call with a random duration between 250ms and 1500ms.
  const mockApiCallDuration = Math.floor(Math.random() * (1500 - 250)) + 250;
  const mockApiCall = new Promise((resolve) => setTimeout(resolve, mockApiCallDuration));

  Promise.all([mockApiCall, minimumDisplayTimePromise]).then(() => {
    if (loader.getAttribute(loadingRequestIdAttribute) === requestId) {
      loader.style.display = 'none';
      result.hidden = false;
    }
  });
};

const showLoadingIndicatorAfterDelay = (event: Event): void => {
  const loader = getLoader(event);
  const result = getLoadingResult(event);
  const requestId = beginLoadingRequest(loader);

  loader.style.display = 'none';
  result.hidden = true;

  setTimeout(() => {
    if (loader.getAttribute(loadingRequestIdAttribute) === requestId) {
      loader.style.display = 'inline-block';
    }
  }, 1000);

  setTimeout(() => {
    if (loader.getAttribute(loadingRequestIdAttribute) === requestId) {
      loader.style.display = 'none';
      result.hidden = false;
    }
  }, 3500);
};

const showLoadingIndicatorImmediately = (event: Event): void => {
  const loader = getLoader(event);
  const result = getLoadingResult(event);
  const requestId = beginLoadingRequest(loader);

  loader.style.display = 'inline-block';
  result.hidden = true;

  // Mock an API call with a known long duration.
  setTimeout(() => {
    if (loader.getAttribute(loadingRequestIdAttribute) === requestId) {
      loader.style.display = 'none';
      result.hidden = false;
    }
  }, 4000);
};

const TemplateAccessibility = (): TemplateResult => html`
  <sbb-card color="milk">
    Turn on your screen-reader and click the button to make the loading indicator appear.
  </sbb-card>
  <br />
  <sbb-button @click=${(event: Event) => createLoadingIndicator(event)}> Start loading </sbb-button>
  <div
    class="loader-container"
    aria-live="polite"
    style="padding-block: var(--sbb-spacing-fixed-4x)"
  ></div>
`;

const Template = (args: Args): TemplateResult => html`
  <p>
    <sbb-loading-indicator-circle ${sbbSpread(args)}></sbb-loading-indicator-circle> Inline loading
    indicator
  </p>
  <sbb-title level="4">
    <sbb-loading-indicator-circle ${sbbSpread(args)}></sbb-loading-indicator-circle> Adaptive to
    font size
  </sbb-title>
`;

const codeStyle: Readonly<StyleInfo> = {
  padding: 'var(--sbb-spacing-fixed-4x)',
  borderRadius: 'var(--sbb-border-radius-4x)',
  backgroundColor: 'var(--sbb-background-color-4)',
  fontSize: 'small',
};

const MinimumDisplayTimeTemplate = (args: Args): TemplateResult => html`
  <sbb-button @click=${showLoadingIndicatorWithMinimumDisplayTime}>Start loading</sbb-button>
  <sbb-loading-indicator-circle
    ${sbbSpread(args)}
    style="display: none;"
  ></sbb-loading-indicator-circle>
  <p class="loading-result" hidden>Loading complete. Here's your data: ...</p>

  <p>
    Here's an example of how to implement a minimum display time for the loading indicator. <br />
    It will be displayed for at least 500 milliseconds, even if the API call completes faster than
    that.
  </p>
  <pre style=${styleMap(codeStyle)}>
function showLoadingIndicatorWithMinimumDisplayTime(event) {
  document.querySelector('sbb-loading-indicator-circle')!.style.display = 'inline-block';

  // Minimum display time in milliseconds.
  const minimumDisplayTime = 500;
  const minimumDisplayTimePromise = new Promise((resolve) => setTimeout(resolve, minimumDisplayTime));

  // Mock an API call with a random duration between 250ms and 1500ms.
  const mockApiCallDuration = Math.floor(Math.random() * (1500 - 250)) + 250;
  const mockApiCall = new Promise((resolve) => setTimeout(resolve, mockApiCallDuration));

  Promise.all([mockApiCall, minimumDisplayTimePromise]).then(() => {
    document.querySelector('sbb-loading-indicator-circle')!.style.display = 'none';
  });
} </pre>
`;

const ExpectedShortLoadingTimeTemplate = (args: Args): TemplateResult => html`
  <sbb-button @click=${showLoadingIndicatorAfterDelay}> Start loading </sbb-button>
  <sbb-loading-indicator-circle
    ${sbbSpread(args)}
    style="display: none;"
  ></sbb-loading-indicator-circle>
  <p class="loading-result" hidden>Loading complete. Here's your data: ...</p>

  <p>
    Here's an example of how to delay the loading indicator until one second has elapsed since the
    action started. <br />
    This avoids showing the indicator immediately for short loading states.
  </p>
`;

const ExpectedLongLoadingTimeTemplate = (args: Args): TemplateResult => html`
  <sbb-button @click=${showLoadingIndicatorImmediately}>Start loading</sbb-button>
  <sbb-loading-indicator-circle
    ${sbbSpread(args)}
    style="display: none;"
  ></sbb-loading-indicator-circle>
  <p class="loading-result" hidden>Loading complete. Here's your data: ...</p>

  <p>
    Here's an example of how to show the loading indicator immediately when a long loading time is
    expected. <br />
    This is useful when it is known in advance that the back-end service will take at least one
    second to respond.
  </p>
`;

const color: InputType = {
  control: {
    type: 'inline-radio',
  },
  options: ['default', 'smoke', 'white'],
};

const defaultArgTypes: ArgTypes = {
  color,
};

const defaultArgs: Args = {
  color: color.options![0],
};

export const Default = meta.story({
  render: Template,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const ExpectedShortLoadingTime = meta.story({
  render: ExpectedShortLoadingTimeTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const ExpectedLongLoadingTime = meta.story({
  render: ExpectedLongLoadingTimeTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const MinimumDisplayTime = meta.story({
  render: MinimumDisplayTimeTemplate,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});

export const Accessibility = meta.story({
  render: TemplateAccessibility,
  argTypes: defaultArgTypes,
  args: { ...defaultArgs },
});
