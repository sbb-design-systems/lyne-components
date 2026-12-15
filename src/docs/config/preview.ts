import {
  SbbBreakpointLargeMin,
  SbbBreakpointSmallMin,
  SbbBreakpointUltraMin,
  SbbBreakpointZeroMin,
} from '@sbb-esta/lyne-design-tokens';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonLinks from '@storybook/addon-links';
import { definePreview } from '@storybook/web-components-vite';
import type { Parameters, StoryContext } from 'storybook/internal/types';

import leanOffBrandTheme from '../../elements/core/styles/lean-off-brand-theme.scss?inline';
import leanSafetyTheme from '../../elements/core/styles/lean-safety-theme.scss?inline';
import leanTheme from '../../elements/core/styles/lean-theme.scss?inline';
import offBrandTheme from '../../elements/core/styles/off-brand-theme.scss?inline';
import safetyTheme from '../../elements/core/styles/safety-theme.scss?inline';
import standardTheme from '../../elements/core/styles/standard-theme.scss?inline';
import { mergeConfig } from '../../elements/core.ts';
import experimentalLeanOffBrandTheme from '../../elements-experimental/core/styles/lean-off-brand-theme.scss?inline';
import experimentalLeanSafetyTheme from '../../elements-experimental/core/styles/lean-safety-theme.scss?inline';
import experimentalLeanTheme from '../../elements-experimental/core/styles/lean-theme.scss?inline';
import experimentalOffBrandTheme from '../../elements-experimental/core/styles/off-brand-theme.scss?inline';
import experimentalSafetyTheme from '../../elements-experimental/core/styles/safety-theme.scss?inline';
import experimentalStandardTheme from '../../elements-experimental/core/styles/standard-theme.scss?inline';

// We use the Inter font for off-brand themes
const interFontElement = document.createElement('link');
interFontElement.href =
  'https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap';
interFontElement.rel = 'stylesheet';

if (typeof Temporal !== 'object') {
  await import('temporal-polyfill/global');
}

const themeMap = {
  standard: standardTheme.concat(experimentalStandardTheme),
  'off-brand': offBrandTheme.concat(experimentalOffBrandTheme),
  safety: safetyTheme.concat(experimentalSafetyTheme),
  lean: leanTheme.concat(experimentalLeanTheme),
  'lean-off-brand': leanOffBrandTheme.concat(experimentalLeanOffBrandTheme),
  'lean-safety': leanSafetyTheme.concat(experimentalLeanSafetyTheme),
};

// We need a created stylesheet to manipulate it.
// We initialize it with the standard theme.
const themeStyleSheet = new CSSStyleSheet();
themeStyleSheet.replaceSync(themeMap['standard']);
document.adoptedStyleSheets.push(themeStyleSheet);

const breakpoints = Object.entries({
  zero: { width: SbbBreakpointZeroMin, height: '640px' },
  small: { width: SbbBreakpointSmallMin, height: '800px' },
  large: { width: SbbBreakpointLargeMin, height: '768px' },
  ultra: { width: SbbBreakpointUltraMin, height: '900px' },
})
  .map(([key, value]) => ({
    key: key,
    value: { width: parseFloat(value.width) * 16, height: value.height },
  }))
  .sort((a, b) => a.value.width - b.value.width);

const breakpointNames: Record<string, number> = breakpoints.reduce(
  (current, next) => Object.assign(current, { [next.key]: next.value }),
  {} as Record<string, number>,
);
const storybookViewports = breakpoints.reduce(
  (current, next) =>
    Object.assign(current, {
      [next.key]: {
        name: `Breakpoint ${next.key}`,
        styles: {
          width: `${next.value.width || 360}px`,
          height: next.value.height,
        },
      },
    }),
  {} as Record<string, number>,
);

const parameters: Parameters = {
  breakpoints: {
    breakpointNames,
    debounceTimeout: 10,
  },
  tags: ['autodocs'],
  docs: {
    toc: {
      ignoreSelector: '.docs-story h2',
      headingSelector: 'h2',
    },
    source: { format: 'html' },
  },
  viewport: { options: storybookViewports },
  backgrounds: { disable: true },
};

const forwardedEvents = new WeakSet<Event>();

const openCloseEventsForwarder = (event: Event): void => {
  const root = document && document.getElementById('storybook-root');

  if (root && !forwardedEvents.has(event)) {
    const eventConstructor = Object.getPrototypeOf(event).constructor;
    const copiedEvent: Event = new eventConstructor(event.type, event);
    forwardedEvents.add(copiedEvent);
    root.dispatchEvent(copiedEvent);
  }
};

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonLinks()],
  decorators: [
    (story, context) => {
      mergeConfig({
        language: 'de',
      });
      const backgroundColor = context.parameters.backgroundColor as
        ((context: StoryContext) => string) | undefined;

      const rootElement = (context.canvasElement as HTMLElement).closest<HTMLElement>(
        '.docs-story, .sb-show-main',
      )!;

      // If no background function is set, remove background color.
      if (!backgroundColor) {
        rootElement.style.removeProperty('background-color');
      } else {
        rootElement.style.backgroundColor = backgroundColor(context);
      }

      return story();
    },
    (story, context) => {
      const selectedMode = context.globals.mode as 'light' | 'dark' | 'auto';

      document.documentElement.classList.remove('sbb-dark', 'sbb-light');

      if (selectedMode === 'light') {
        document.documentElement.classList.add('sbb-light');
      } else if (selectedMode === 'dark') {
        document.documentElement.classList.add('sbb-dark');
      }

      return story();
    },
    (story, context) => {
      const selectedTheme = context.globals.theme as
        'standard' | 'off-brand' | 'safety' | 'lean' | 'lean-off-brand' | 'lean-safety';

      themeStyleSheet.replaceSync(themeMap[selectedTheme]);

      if (selectedTheme.includes('off-brand')) {
        document.head.appendChild(interFontElement);
      } else {
        interFontElement.remove();
      }

      return story();
    },
    (story) => {
      const root = document && document.getElementById('storybook-root');

      if (!root) {
        return story();
      }

      for (const eventName of [
        'beforeopen',
        'open',
        'beforeclose',
        'close',
        'beforestick',
        'stick',
        'beforeunstick',
        'unstick',
      ]) {
        root.removeEventListener(eventName, openCloseEventsForwarder, { capture: true });
        root.addEventListener(eventName, openCloseEventsForwarder, { capture: true });
      }

      return story();
    },
  ],
  globalTypes: {
    mode: {
      description: 'Light or dark mode',
      toolbar: {
        // The label to show for this toolbar item
        title: 'Mode',
        // Array of plain string values or MenuItem shape (see below)
        items: [
          { value: 'auto', title: 'light dark mode', icon: 'mirror' },
          { value: 'light', title: 'light mode', icon: 'sun' },
          { value: 'dark', title: 'dark mode', icon: 'moon' },
        ],
        // Change title based on selected value
        dynamicTitle: true,
      },
    },
    theme: {
      description: 'Themes',
      toolbar: {
        // The label to show for this toolbar item
        title: 'Theme',
        // Array of plain string values or MenuItem shape (see below)
        items: [
          { value: 'standard', title: 'standard', icon: 'photo' },
          { value: 'off-brand', title: 'off-brand', icon: 'paintbrush' },
          { value: 'safety', title: 'safety', icon: 'alert' },
          { value: 'lean', title: 'lean', icon: 'grow' },
          { value: 'lean-off-brand', title: 'lean-off-brand', icon: 'paintbrush' },
          { value: 'lean-safety', title: 'lean-safety', icon: 'alert' },
        ],
        // Change title based on selected value
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    mode: 'auto',
    theme: 'standard',
  },
  parameters,
  tags: ['autodocs'],
});
