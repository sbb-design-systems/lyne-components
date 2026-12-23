import { assert, expect } from '@open-wc/testing';
import { html } from 'lit';

import { ssrHydratedFixture } from '../../core/testing/private.ts';
import { waitForLitRender } from '../../core/testing.ts';

import { SbbTrainElement } from './train.component.ts';

import '../../train.ts';

describe(`sbb-train ssr`, () => {
  let root: SbbTrainElement;

  beforeEach(async () => {
    root = await ssrHydratedFixture(html`<sbb-train></sbb-train>`, {
      modules: ['../../train.ts'],
    });
  });

  it('renders', () => {
    assert.instanceOf(root, SbbTrainElement);
  });

  it('renders the document language after hydration', async () => {
    const documentLanguage = document.documentElement.getAttribute('lang');
    document.documentElement.setAttribute('lang', 'de');
    try {
      root = await ssrHydratedFixture(
        html`<sbb-train direction-label="Richtung" station="Bern"></sbb-train>`,
        { modules: ['../../train.ts'] },
      );
      await waitForLitRender(root);

      expect(root.lang).to.equal('de');
      expect(root.shadowRoot!.textContent).to.contain('Zug, Richtung Bern.');
    } finally {
      document.documentElement.setAttribute('lang', documentLanguage ?? 'en');
    }
  });
});
