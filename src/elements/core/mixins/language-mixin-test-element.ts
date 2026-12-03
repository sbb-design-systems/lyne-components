import { html, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';

import { type SbbLanguage, SbbLanguageMixin } from './language.ts';

/**
 * Test-only element used to exercise `SbbLanguageMixin` in CSR, SSR and hydration specs.
 * @internal
 */
// eslint-disable-next-line lyne/class-decorator-position-rule,lyne/no-custom-element-decorator-rule
@customElement('sbb-language-mixin-test')
export class SbbLanguageMixinTestElement extends SbbLanguageMixin(LitElement) {
  public changes: [SbbLanguage | undefined, SbbLanguage][] = [];
  public renderCount = 0;

  public override languageChanged(previousLanguage: SbbLanguage | undefined): void {
    this.changes.push([previousLanguage, this.currentLanguage]);
  }

  protected override render(): unknown {
    this.renderCount++;
    return html`${this.currentLanguage}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-language-mixin-test': SbbLanguageMixinTestElement;
  }
}
