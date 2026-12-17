import { assert, expect } from '@open-wc/testing';
import { html } from 'lit/static-html.js';

import { ssrHydratedFixture, ssrNonHydratedFixture } from '../../core/testing/private.ts';

import { SbbCalendarMonthElement } from './calendar-month.component.ts';

import '../../calendar.ts';

describe(`sbb-calendar-month ssr`, () => {
  let root: SbbCalendarMonthElement;

  beforeEach(async () => {
    root = await ssrHydratedFixture(
      html`<sbb-calendar-month .value=${'2025-01'}></sbb-calendar-month>`,
      {
        modules: ['../../calendar.ts'],
      },
    );
  });

  it('renders', () => {
    assert.instanceOf(root, SbbCalendarMonthElement);
  });

  it('renders localized month names on the server before hydration', async () => {
    const element = await ssrNonHydratedFixture(
      html`<sbb-calendar-month lang="fr" .value=${'2025-01'}></sbb-calendar-month>`,
      {
        modules: ['../../calendar.ts'],
      },
    );

    expect(element.shadowRoot!.textContent).to.contain('janv.');
  });
});
