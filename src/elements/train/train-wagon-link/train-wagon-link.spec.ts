import { assert, expect } from '@open-wc/testing';
import { html } from 'lit/static-html.js';

import { fixture } from '../../core/testing/private.ts';
import { waitForLitRender } from '../../core/testing.ts';

import { SbbTrainWagonLinkElement } from './train-wagon-link.component.ts';

import '../../train.ts';

describe(`sbb-train-wagon-link`, () => {
  let element: SbbTrainWagonLinkElement;

  it('renders', async () => {
    element = await fixture(html`<sbb-train-wagon-link href="#"></sbb-train-wagon-link>`);
    assert.instanceOf(element, SbbTrainWagonLinkElement);
  });

  describe('lang propagation', () => {
    it('parent set, wagon unset', async () => {
      const root = await fixture(html`
        <sbb-train-formation lang="fr">
          <sbb-train-wagon>
            <sbb-train-wagon-link href="#"></sbb-train-wagon-link>
          </sbb-train-wagon>
        </sbb-train-formation>
      `);
      const wagon = root.querySelector<SbbTrainWagonLinkElement>('sbb-train-wagon-link')!;
      expect(wagon.lang).to.equal('fr');
    });

    it('parent unset, wagon set', async () => {
      const root = await fixture(html`
        <sbb-train-formation>
          <sbb-train-wagon>
            <sbb-train-wagon-link href="#" lang="it"></sbb-train-wagon-link>
          </sbb-train-wagon>
        </sbb-train-formation>
      `);
      const wagon = root.querySelector<SbbTrainWagonLinkElement>('sbb-train-wagon-link')!;
      await waitForLitRender(root);
      expect(wagon.lang).to.equal('it');
    });

    it('parent set, wagon set', async () => {
      const root = await fixture(html`
        <sbb-train-formation lang="de">
          <sbb-train-wagon>
            <sbb-train-wagon-link href="#" lang="it"></sbb-train-wagon-link>
          </sbb-train-wagon>
        </sbb-train-formation>
      `);
      const wagon = root.querySelector<SbbTrainWagonLinkElement>('sbb-train-wagon-link')!;
      expect(wagon.lang).to.equal('de');
    });
  });
});
