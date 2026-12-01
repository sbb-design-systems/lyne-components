import { expect } from '@open-wc/testing';
import { css, LitElement, type TemplateResult } from 'lit';
import { customElement } from 'lit/decorators.js';
import { html } from 'lit/static-html.js';

import { fixture } from '../testing/private.ts';

import { SbbDynamicStylesheetMixin } from './dynamic-styleheet-mixin.ts';

/** Dummy docs */
@customElement('sbb-dynamic-stylesheet-test')
class SbbDynamicStylesheetTestElement extends SbbDynamicStylesheetMixin(LitElement) {
  public static override styles = css`
    :host {
      --test-color: red;
    }
  `;

  protected override render(): TemplateResult {
    return html`<slot></slot>`;
  }
}

class LightDomElement extends LitElement {
  protected override createRenderRoot(): HTMLElement {
    return this;
  }
}

/** Dummy docs */
@customElement('sbb-dynamic-stylesheet-light-dom-test')
class SbbDynamicStylesheetLightDomTestElement extends SbbDynamicStylesheetMixin(LightDomElement) {}

describe('SbbDynamicStylesheetMixin', () => {
  let element: SbbDynamicStylesheetTestElement;

  const computedValue = (el: Element, property: string): string =>
    getComputedStyle(el).getPropertyValue(property);

  const hostRules = (el: SbbDynamicStylesheetTestElement): CSSStyleRule[] =>
    Array.from(el['dynamicStyleSheet']!.cssRules) as CSSStyleRule[];

  /** Connects an element which has been created without a fixture and waits for its first render. */
  async function connect(el: LitElement): Promise<void> {
    const container = await fixture<HTMLDivElement>(html`<div></div>`);
    container.append(el);
    await el.updateComplete;
  }

  describe('dynamicStyleSheet', () => {
    it('should be null until the render root is created', async () => {
      element = document.createElement('sbb-dynamic-stylesheet-test');

      expect(element['dynamicStyleSheet']).to.be.null;

      await connect(element);

      expect(element['dynamicStyleSheet']).to.be.instanceOf(CSSStyleSheet);
    });

    it('should adopt the stylesheet after the static styles', async () => {
      element = await fixture(html`<sbb-dynamic-stylesheet-test></sbb-dynamic-stylesheet-test>`);

      const adopted = element.shadowRoot!.adoptedStyleSheets;
      expect(adopted).to.have.length(2);
      expect(adopted[0]).to.equal(SbbDynamicStylesheetTestElement.styles.styleSheet);
      expect(adopted[1]).to.equal(element['dynamicStyleSheet']);
    });

    it('should keep the same adopted stylesheet when reconnected', async () => {
      element = await fixture(html`<sbb-dynamic-stylesheet-test></sbb-dynamic-stylesheet-test>`);
      const stylesheet = element['dynamicStyleSheet'];
      const container = element.parentElement!;

      element.remove();
      container.append(element);
      await element.updateComplete;

      expect(element['dynamicStyleSheet']).to.equal(stylesheet);
      expect(element.shadowRoot!.adoptedStyleSheets.filter((s) => s === stylesheet)).to.have.length(
        1,
      );
    });
  });

  describe('dynamicHostStyles', () => {
    beforeEach(async () => {
      element = await fixture(html`<sbb-dynamic-stylesheet-test></sbb-dynamic-stylesheet-test>`);
    });

    it('should create an own map for each instance', async () => {
      const other = await fixture<SbbDynamicStylesheetTestElement>(
        html`<sbb-dynamic-stylesheet-test></sbb-dynamic-stylesheet-test>`,
      );

      element['dynamicHostStyles'].set('--test-color', 'blue');

      expect(other['dynamicHostStyles'].size).to.equal(0);
      expect(computedValue(element, '--test-color')).to.equal('blue');
      expect(computedValue(other, '--test-color')).to.equal('red');
    });

    it('should not create a rule while empty', () => {
      expect(element['dynamicHostStyles'].size).to.equal(0);
      expect(hostRules(element)).to.have.length(0);
    });

    it('should write all entries into a single :host rule', () => {
      element['dynamicHostStyles'].set('--test-size', '12px');
      element['dynamicHostStyles'].set('--test-transform', 'rotateZ(45deg)');

      const rules = hostRules(element);
      expect(rules).to.have.length(1);
      expect(rules[0].selectorText).to.equal(':host');
      expect(rules[0].style.getPropertyValue('--test-size')).to.equal('12px');
      expect(rules[0].style.getPropertyValue('--test-transform')).to.equal('rotateZ(45deg)');
    });

    it('should take precedence over the static styles and restore them on delete', () => {
      element['dynamicHostStyles'].set('--test-color', 'blue');
      expect(computedValue(element, '--test-color')).to.equal('blue');

      element['dynamicHostStyles'].delete('--test-color');
      expect(computedValue(element, '--test-color')).to.equal('red');
    });

    it('should only remove the deleted entry', () => {
      element['dynamicHostStyles'].set('--test-size', '12px');
      element['dynamicHostStyles'].set('--test-color', 'blue');

      expect(element['dynamicHostStyles'].delete('--test-size')).to.be.true;

      expect(computedValue(element, '--test-size')).to.equal('');
      expect(computedValue(element, '--test-color')).to.equal('blue');
      expect(hostRules(element)).to.have.length(1);
    });

    it('should remove all entries on clear', () => {
      element['dynamicHostStyles'].set('--test-size', '12px');
      element['dynamicHostStyles'].set('--test-color', 'blue');

      element['dynamicHostStyles'].clear();

      expect(element['dynamicHostStyles'].size).to.equal(0);
      expect(hostRules(element)).to.have.length(0);
      expect(computedValue(element, '--test-size')).to.equal('');
      expect(computedValue(element, '--test-color')).to.equal('red');
    });
  });

  describe('dynamicHostStyles before the render root exists', () => {
    beforeEach(() => {
      element = document.createElement('sbb-dynamic-stylesheet-test');
    });

    it('should apply the entries once the render root is created', async () => {
      element['dynamicHostStyles'].set('--test-color', 'blue');
      element['dynamicHostStyles'].set('--test-size', '12px');
      element['dynamicHostStyles'].set('--test-removed', 'value');
      element['dynamicHostStyles'].delete('--test-removed');

      await connect(element);

      expect(hostRules(element)).to.have.length(1);
      expect(computedValue(element, '--test-color')).to.equal('blue');
      expect(computedValue(element, '--test-size')).to.equal('12px');
      expect(computedValue(element, '--test-removed')).to.equal('');
    });
  });

  describe('render root without adoptedStyleSheets', () => {
    let lightDomElement: SbbDynamicStylesheetLightDomTestElement;

    beforeEach(async () => {
      lightDomElement = document.createElement('sbb-dynamic-stylesheet-light-dom-test');
      lightDomElement['dynamicHostStyles'].set('--test-size', '12px');
      await connect(lightDomElement);
    });

    it('should still create the stylesheet without adopting it', () => {
      expect(lightDomElement.shadowRoot).to.be.null;
      expect(lightDomElement['dynamicStyleSheet']).to.be.instanceOf(CSSStyleSheet);
      expect(document.adoptedStyleSheets).not.to.include(lightDomElement['dynamicStyleSheet']);
    });
  });
});

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-dynamic-stylesheet-test': SbbDynamicStylesheetTestElement;
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-dynamic-stylesheet-light-dom-test': SbbDynamicStylesheetLightDomTestElement;
  }
}
