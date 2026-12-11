import { assert, expect } from '@open-wc/testing';
import { html } from 'lit/static-html.js';

import { fixture } from '../core/testing/private.ts';
import { waitForLitRender } from '../core/testing.ts';

import { SbbTimetableOccupancyElement } from './timetable-occupancy.component.ts';

import '../timetable-occupancy.ts';

describe(`sbb-timetable-occupancy`, () => {
  let element: SbbTimetableOccupancyElement;

  beforeEach(async () => {
    element = await fixture(html`
      <sbb-timetable-occupancy first-class-occupancy="high"></sbb-timetable-occupancy>
    `);
  });

  it('renders', async () => {
    assert.instanceOf(element, SbbTimetableOccupancyElement);
  });

  describe('lang propagation', () => {
    it('propagates lang to the shadow-rendered occupancy icon', async () => {
      const icon = element.shadowRoot!.querySelector('sbb-timetable-occupancy-icon')!;
      expect(icon.lang).not.to.equal('fr');

      element.lang = 'fr';
      await waitForLitRender(element);
      expect(icon.lang).to.equal('fr');
    });
  });
});
