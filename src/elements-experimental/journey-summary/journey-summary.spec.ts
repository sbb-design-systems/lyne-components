import { assert, expect } from '@open-wc/testing';
import { fixture } from '@sbb-esta/lyne-elements/core/testing/private.js';
import { waitForLitRender } from '@sbb-esta/lyne-elements/core/testing.js';
import { html } from 'lit/static-html.js';

import type { SbbPearlChainTimeElement } from '../pearl-chain-time/pearl-chain-time.component.ts';

import { SbbJourneySummaryElement } from './journey-summary.component.ts';

import '../journey-summary.ts';

describe(`sbb-journey-summary`, () => {
  it('renders', async () => {
    const element = await fixture(html`<sbb-journey-summary></sbb-journey-summary>`);
    assert.instanceOf(element, SbbJourneySummaryElement);
  });

  describe('lang propagation', () => {
    let element: SbbJourneySummaryElement, pearlChainTime: SbbPearlChainTimeElement;

    beforeEach(async () => {
      element = await fixture(html`<sbb-journey-summary></sbb-journey-summary>`);
      pearlChainTime = element.shadowRoot!.querySelector('sbb-pearl-chain-time')!;
    });

    it('propagates lang to the shadow-rendered pearl-chain-time', async () => {
      expect(pearlChainTime.lang).not.to.equal('fr');

      element.lang = 'fr';
      await waitForLitRender(element);
      expect(pearlChainTime.lang).to.equal('fr');
    });
  });
});
