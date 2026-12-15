import { assert, expect } from '@open-wc/testing';
import { html } from 'lit';

import { ssrHydratedFixture } from '../../core/testing/private.ts';
import { waitForLitRender } from '../../core/testing.ts';

import { SbbTrainFormationElement } from './train-formation.component.ts';

import '../../train.ts';

describe(`sbb-train-formation ssr`, () => {
  let root: SbbTrainFormationElement;

  beforeEach(async () => {
    root = await ssrHydratedFixture(html`<sbb-train-formation></sbb-train-formation>`, {
      modules: ['../../train.ts'],
    });
  });

  it('renders', () => {
    assert.instanceOf(root, SbbTrainFormationElement);
  });

  it('restores a train language after hydration when the formation override is removed', async () => {
    const formation = await ssrHydratedFixture<SbbTrainFormationElement>(
      html`<sbb-train-formation lang="fr"><sbb-train lang="it"></sbb-train></sbb-train-formation>`,
      { modules: ['../../train.ts'] },
    );
    const train = formation.querySelector('sbb-train')!;
    expect(train.lang).to.equal('fr');
    formation.removeAttribute('lang');
    await waitForLitRender(formation);
    expect(train.lang).to.equal('it');
    expect(train.getAttribute('lang')).to.equal('it');
  });

  it('renders the inherited language after hydration', async () => {
    const formation = await ssrHydratedFixture<SbbTrainFormationElement>(
      html`<sbb-train-formation lang="de">
        <sbb-train direction-label="Richtung" station="Bern"></sbb-train>
      </sbb-train-formation>`,
      { modules: ['../../train.ts'] },
    );
    const train = formation.querySelector('sbb-train')!;
    await waitForLitRender(train);

    expect(train.shadowRoot!.textContent).to.contain('Zug, Richtung Bern.');
  });
});
