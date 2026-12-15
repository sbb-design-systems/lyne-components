import { aTimeout, expect } from '@open-wc/testing';
import { html, LitElement, nothing } from 'lit';
import { customElement } from 'lit/decorators.js';

import { readConfig } from '../config/config.ts';
import { fixture, ssrHydratedFixture } from '../testing/private.ts';
import { waitForLitRender } from '../testing/wait-for-render.ts';

import {
  resolveSbbLanguage,
  type SbbLanguage,
  type SbbLanguageChangeEvent,
  SbbLanguageMixin,
} from './language-mixin.ts';

/**
 * Test-only element used to exercise `SbbLanguageMixin` specs.
 * @internal
 */
// eslint-disable-next-line lyne/class-decorator-position-rule
@customElement('sbb-language-mixin-test')
export class SbbLanguageMixinTestElement extends SbbLanguageMixin(LitElement) {
  public changes: [SbbLanguage | undefined, SbbLanguage][] = [];
  public renderCount = 0;

  public constructor() {
    super();
    this.addEventListener('languagechange', (e: SbbLanguageChangeEvent) => {
      this.changes.push([e.previousLanguage, this.lang]);
    });
  }

  protected override render(): unknown {
    this.renderCount++;
    return html`${this.lang}`;
  }
}

/**
 * Test-only element which derives its rendered content in `languageChanged`.
 * @internal
 */
// eslint-disable-next-line lyne/class-decorator-position-rule
@customElement('sbb-language-mixin-hook-test')
export class SbbLanguageMixinHookTestElement extends SbbLanguageMixin(LitElement) {
  public hookCalls: [SbbLanguage | undefined, SbbLanguage][] = [];
  private _label = `initial-${this.lang}`;

  protected override languageChanged(previousLanguage: SbbLanguage | undefined): void {
    this.hookCalls.push([previousLanguage, this.lang]);
    this._label = `label-${this.lang}`;
  }

  protected override render(): unknown {
    return html`${this._label}`;
  }
}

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

    expect(element.lang).to.equal('fr');
  });

  it('uses document language when no other language is set', async () => {
    document.documentElement.setAttribute('lang', 'de');
    const element = await createElement();

    expect(element.lang).to.equal('de');
  });

  it('uses the lang property before config and document language', async () => {
    document.documentElement.setAttribute('lang', 'de');
    readConfig().language = 'fr';
    const element = await createElement();
    element.lang = 'it';

    expect(element.lang).to.equal('it');
    expect(element.lang).to.equal('it');
  });

  it('uses English when no language is set', async () => {
    document.documentElement.removeAttribute('lang');
    const element = await createElement();

    expect(element.lang).to.equal('en');
    expect(resolveSbbLanguage()).to.equal('en');
  });

  it('uses English for an unsupported language', async () => {
    readConfig().language = 'unsupported';
    const element = await createElement();

    expect(element.lang).to.equal('en');
  });

  it('uses the base language of a regional tag', async () => {
    const element = await createElement('it-CH');

    expect(element.lang).to.equal('it');
  });

  it('uses the base language of a regional config language', async () => {
    readConfig().language = 'fr-CH';
    const element = await createElement();

    expect(element.lang).to.equal('fr');
  });

  it('uses the base language of a regional document language', async () => {
    document.documentElement.setAttribute('lang', 'de-CH');
    const element = await createElement();

    expect(element.lang).to.equal('de');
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

  it('restores an explicit language after releasing an inherited language', async () => {
    const element = await createElement('it-CH');
    element.setInheritedLanguage('fr');
    await waitForLitRender(element);

    expect(element.lang).to.equal('fr');
    expect(element.langOverride).to.equal('it');
    expect(element.getAttribute('lang')).to.equal('it-CH');

    element.setInheritedLanguage(undefined);
    await waitForLitRender(element);
    expect(element.lang).to.equal('it');
    expect(element.getAttribute('lang')).to.equal('it-CH');
    expect(element.changes).to.deep.equal([
      [undefined, 'it'],
      ['it', 'fr'],
      ['fr', 'it'],
    ]);
  });

  it('returns to document language after releasing an inherited language', async () => {
    const element = await createElement();
    element.setInheritedLanguage('fr');
    await waitForLitRender(element);
    document.documentElement.setAttribute('lang', 'de');
    await aTimeout(0);
    expect(element.lang).to.equal('fr');

    element.setInheritedLanguage(undefined);
    await waitForLitRender(element);
    expect(element.lang).to.equal('de');
    expect(element.hasAttribute('lang')).to.be.false;
    document.documentElement.setAttribute('lang', 'it');
    await aTimeout(0);
    expect(element.lang).to.equal('it');
  });

  it('keeps the inherited language until released when the own language changes', async () => {
    const element = await createElement('it');
    element.setInheritedLanguage('fr');
    await waitForLitRender(element);
    element.lang = 'de';
    await waitForLitRender(element);
    expect(element.lang).to.equal('fr');
    expect(element.langOverride).to.equal('de');

    element.setInheritedLanguage('it');
    await waitForLitRender(element);
    expect(element.lang).to.equal('it');

    element.setInheritedLanguage(undefined);
    await waitForLitRender(element);
    expect(element.lang).to.equal('de');
  });

  it('does not take the inherited language over when the own attribute is rewritten', async () => {
    const element = await createElement('it');
    element.setInheritedLanguage('fr');
    await waitForLitRender(element);
    element.setAttribute('lang', element.getAttribute('lang')!);
    element.setInheritedLanguage(undefined);
    await waitForLitRender(element);
    expect(element.lang).to.equal('it');
  });

  it('keeps an explicit language even when it matches the fallback', async () => {
    const element = await createElement('en');
    document.documentElement.setAttribute('lang', 'de');
    await aTimeout(0);
    expect(element.lang).to.equal('en');
    expect(element.changes).to.deep.equal([[undefined, 'en']]);
  });

  it('re-renders when lang is explicitly set to the already resolved value', async () => {
    const element = await createElement();
    expect(element.lang).to.equal('en');
    expect(element.langOverride).to.be.undefined;
    const renderCount = element.renderCount;

    // The override transitions from `undefined` to `'en'`, but the resolved `lang`
    // stays `'en'` both before and after; the update must still be scheduled.
    element.lang = 'en';
    await waitForLitRender(element);

    expect(element.renderCount).to.be.greaterThan(renderCount);
    expect(element.langOverride).to.equal('en');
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

  it('calls languageChanged initially and on every language change', async () => {
    const element = await fixture<SbbLanguageMixinHookTestElement>(
      html`<sbb-language-mixin-hook-test lang="fr"></sbb-language-mixin-hook-test>`,
    );
    expect(element.shadowRoot!.textContent).to.equal('label-fr');

    element.lang = 'it';
    await waitForLitRender(element);
    document.documentElement.setAttribute('lang', 'de');
    element.removeAttribute('lang');
    await waitForLitRender(element);

    expect(element.shadowRoot!.textContent).to.equal('label-de');
    expect(element.hookCalls).to.deep.equal([
      [undefined, 'fr'],
      ['fr', 'it'],
      ['it', 'de'],
    ]);
  });

  describe('ssr', () => {
    it('falls back to English on the server when no language is set', async () => {
      const root = await ssrHydratedFixture<SbbLanguageMixinTestElement>(
        html`<sbb-language-mixin-test></sbb-language-mixin-test>`,
      );

      expect(root.lang).to.equal('en');
      expect(root.shadowRoot!.textContent).to.equal('en');
    });

    it('keeps an explicit lang attribute set before hydration', async () => {
      const root = await ssrHydratedFixture<SbbLanguageMixinTestElement>(
        html`<sbb-language-mixin-test lang="fr"></sbb-language-mixin-test>`,
      );

      expect(root.lang).to.equal('fr');
      expect(root.shadowRoot!.textContent).to.equal('fr');
    });
  });
});

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-language-mixin-test': SbbLanguageMixinTestElement;
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-language-mixin-hook-test': SbbLanguageMixinHookTestElement;
  }
}
