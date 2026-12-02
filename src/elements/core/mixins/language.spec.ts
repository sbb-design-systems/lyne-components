import { aTimeout, expect } from '@open-wc/testing';
import { html, nothing } from 'lit';

import { readConfig } from '../config/config.ts';
import { fixture } from '../testing/private.ts';
import { waitForLitRender } from '../testing/wait-for-render.ts';

import { SbbLanguageMixinTestElement } from './language-mixin-test-element.ts';
import { getSbbLanguage, SbbLanguageMixin } from './language.ts';

describe('SbbLanguageMixin', () => {
  let documentLanguage: string | null;
  let configuredLanguage: string | undefined;

  beforeEach(() => {
    documentLanguage = document.documentElement.getAttribute('lang');
    configuredLanguage = readConfig().language;
    delete readConfig().language;
    document.documentElement.setAttribute('lang', 'en');
  });

  afterEach(() => {
    if (documentLanguage === null) {
      document.documentElement.removeAttribute('lang');
    } else {
      document.documentElement.setAttribute('lang', documentLanguage);
    }
    if (configuredLanguage === undefined) {
      delete readConfig().language;
    } else {
      readConfig().language = configuredLanguage;
    }
  });

  const createElement = (lang?: string): Promise<SbbLanguageMixinTestElement> =>
    fixture(html`<sbb-language-mixin-test lang=${lang ?? nothing}></sbb-language-mixin-test>`);

  it('does not apply the mixin twice', () => {
    expect(SbbLanguageMixin(SbbLanguageMixinTestElement)).to.equal(SbbLanguageMixinTestElement);
  });

  it('uses the lang attribute', async () => {
    const element = await createElement('it');

    expect(element.lang).to.equal('it');
    expect(element.changes).to.deep.equal([[undefined, 'it']]);
    expect(element.shadowRoot!.textContent).to.equal('it');
  });

  it('uses config language before document language', async () => {
    document.documentElement.setAttribute('lang', 'de');
    readConfig().language = 'fr';
    const element = await createElement();

    expect(element.currentLanguage).to.equal('fr');
  });

  it('uses document language when no other language is set', async () => {
    document.documentElement.setAttribute('lang', 'de');
    const element = await createElement();

    expect(element.currentLanguage).to.equal('de');
  });

  it('uses the lang property before config and document language', async () => {
    document.documentElement.setAttribute('lang', 'de');
    readConfig().language = 'fr';
    const element = await createElement();
    element.lang = 'it';

    expect(element.lang).to.equal('it');
    expect(element.currentLanguage).to.equal('it');
  });

  it('uses English when no language is set', async () => {
    document.documentElement.removeAttribute('lang');
    const element = await createElement();

    expect(element.currentLanguage).to.equal('en');
    expect(getSbbLanguage()).to.equal('en');
  });

  it('uses English for an unsupported language', async () => {
    readConfig().language = 'unsupported';
    const element = await createElement();

    expect(element.currentLanguage).to.equal('en');
  });

  it('uses the base language of a regional tag', async () => {
    const element = await createElement('it-CH');

    expect(element.currentLanguage).to.equal('it');
  });

  it('uses the base language of a regional config language', async () => {
    readConfig().language = 'fr-CH';
    const element = await createElement();

    expect(element.currentLanguage).to.equal('fr');
  });

  it('uses the base language of a regional document language', async () => {
    document.documentElement.setAttribute('lang', 'de-CH');
    const element = await createElement();

    expect(element.currentLanguage).to.equal('de');
  });

  it('updates when the lang property changes', async () => {
    const element = await createElement();
    element.lang = 'de';
    await waitForLitRender(element);

    expect(element.changes).to.deep.equal([
      [undefined, 'en'],
      ['en', 'de'],
    ]);
    expect(element.shadowRoot!.textContent).to.equal('de');
  });

  it('updates when the lang attribute changes', async () => {
    const element = await createElement();
    expect(element.lang).to.equal('en');
    element.setAttribute('lang', 'fr-CH');
    await waitForLitRender(element);

    expect(element.lang).to.equal('fr');
    expect(element.changes.at(-1)).to.deep.equal(['en', 'fr']);
    expect(element.shadowRoot!.textContent).to.equal('fr');
  });

  it('uses the fallback when the lang attribute is removed', async () => {
    const element = await createElement('fr');
    element.removeAttribute('lang');
    await waitForLitRender(element);

    expect(element.lang).to.equal('en');
    expect(element.changes.at(-1)).to.deep.equal(['fr', 'en']);
    expect(element.shadowRoot!.textContent).to.equal('en');
  });

  it('keeps an explicit language even when it matches the fallback', async () => {
    const element = await createElement('en');
    document.documentElement.setAttribute('lang', 'de');
    await aTimeout(0);
    expect(element.lang).to.equal('en');
    expect(element.changes).to.deep.equal([[undefined, 'en']]);
  });

  it('uses the fallback when the lang attribute is empty', async () => {
    document.documentElement.setAttribute('lang', 'de');
    const element = await createElement('it');
    element.setAttribute('lang', '');
    await waitForLitRender(element);
    expect(element.lang).to.equal('de');
    expect(element.changes.at(-1)).to.deep.equal(['it', 'de']);
  });

  it('updates when the document language changes', async () => {
    const element = await createElement();
    document.documentElement.setAttribute('lang', 'de');
    await aTimeout(0);
    await waitForLitRender(element);
    expect(element.changes).to.deep.equal([
      [undefined, 'en'],
      ['en', 'de'],
    ]);
    expect(element.shadowRoot!.textContent).to.equal('de');
  });

  it('does not update when an explicit language overrides document changes', async () => {
    const element = await createElement('it');
    const renderCount = element.renderCount;
    document.documentElement.setAttribute('lang', 'fr');
    await aTimeout(0);
    expect(element.renderCount).to.equal(renderCount);
    expect(element.changes).to.deep.equal([[undefined, 'it']]);
  });

  it('does not notify changes while disconnected', async () => {
    const element = await createElement();
    element.remove();
    document.documentElement.setAttribute('lang', 'de');
    await aTimeout(0);
    expect(element.changes).to.deep.equal([[undefined, 'en']]);
  });

  it('detects changes on reconnection and resumes observing', async () => {
    const element = await createElement();
    const parent = element.parentElement!;
    element.remove();
    document.documentElement.setAttribute('lang', 'de');
    await aTimeout(0);
    parent.append(element);
    await waitForLitRender(element);
    document.documentElement.setAttribute('lang', 'fr');
    await aTimeout(0);
    await waitForLitRender(element);
    expect(element.changes).to.deep.equal([
      [undefined, 'en'],
      ['en', 'de'],
      ['de', 'fr'],
    ]);
  });
});
