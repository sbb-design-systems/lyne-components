import { expect } from '@open-wc/testing';
import { css, LitElement, type TemplateResult } from 'lit';
import { customElement } from 'lit/decorators.js';
import { html } from 'lit/static-html.js';

import { fixture } from '../testing/private.ts';

import { SbbHostStylesController } from './host-styles-controller.ts';

/** Dummy docs */
@customElement('sbb-host-styles-test')
class SbbHostStylesTestElement extends LitElement {
  public static override styles = css`
    :host {
      --test-color: red;
    }
  `;

  private _hostStyles = new SbbHostStylesController(this);

  protected override render(): TemplateResult {
    return html`<slot></slot>`;
  }
}

/** Dummy docs */
@customElement('sbb-host-styles-light-dom-test')
class SbbHostStylesLightDomTestElement extends LitElement {
  private _hostStyles = new SbbHostStylesController(this);

  protected override createRenderRoot(): HTMLElement {
    return this;
  }
}

describe('SbbHostStylesController', () => {
  let element: SbbHostStylesTestElement;

  const computedValue = (el: Element, property: string): string =>
    getComputedStyle(el).getPropertyValue(property);

  const hostRules = (el: SbbHostStylesTestElement): CSSStyleRule[] =>
    el
      .shadowRoot!.adoptedStyleSheets.slice(1)
      .flatMap((sheet) => Array.from(sheet.cssRules) as CSSStyleRule[]);

  /** Connects an element which has been created without a fixture and waits for its first render. */
  async function connect(el: LitElement): Promise<void> {
    const container = await fixture<HTMLDivElement>(html`<div></div>`);
    container.append(el);
    await el.updateComplete;
  }

  it('should create the stylesheet only when styles are set', async () => {
    element = await fixture(html`<sbb-host-styles-test></sbb-host-styles-test>`);

    expect(element.shadowRoot!.adoptedStyleSheets).to.have.length(1);

    element['_hostStyles'].set('--test-color', 'blue');

    expect(element.shadowRoot!.adoptedStyleSheets).to.have.length(2);
  });

  it('should adopt the stylesheet after the static styles', async () => {
    element = await fixture(html`<sbb-host-styles-test></sbb-host-styles-test>`);
    element['_hostStyles'].set('--test-color', 'blue');

    const adopted = element.shadowRoot!.adoptedStyleSheets;
    expect(adopted).to.have.length(2);
    expect(adopted[0]).to.equal(SbbHostStylesTestElement.styles.styleSheet);
    expect(computedValue(element, '--test-color')).to.equal('blue');
  });

  it('should keep the same adopted stylesheet when reconnected', async () => {
    element = await fixture(html`<sbb-host-styles-test></sbb-host-styles-test>`);
    element['_hostStyles'].set('--test-color', 'blue');
    const stylesheet = element.shadowRoot!.adoptedStyleSheets[1];
    const container = element.parentElement!;

    element.remove();
    container.append(element);
    await element.updateComplete;

    expect(element.shadowRoot!.adoptedStyleSheets[1]).to.equal(stylesheet);
    expect(element.shadowRoot!.adoptedStyleSheets.filter((s) => s === stylesheet)).to.have.length(
      1,
    );
    expect(computedValue(element, '--test-color')).to.equal('blue');
  });

  describe('host styles', () => {
    beforeEach(async () => {
      element = await fixture(html`<sbb-host-styles-test></sbb-host-styles-test>`);
    });

    it('should create an own map for each instance', async () => {
      const other = await fixture<SbbHostStylesTestElement>(
        html`<sbb-host-styles-test></sbb-host-styles-test>`,
      );

      element['_hostStyles'].set('--test-color', 'blue');

      expect(other['_hostStyles'].size).to.equal(0);
      expect(computedValue(element, '--test-color')).to.equal('blue');
      expect(computedValue(other, '--test-color')).to.equal('red');
    });

    it('should not create a rule while empty', () => {
      expect(element['_hostStyles'].size).to.equal(0);
      expect(hostRules(element)).to.have.length(0);
    });

    it('should write all entries into a single :host rule', () => {
      element['_hostStyles'].set('--test-size', '12px').set('--test-transform', 'rotateZ(45deg)');

      const rules = hostRules(element);
      expect(rules).to.have.length(1);
      expect(rules[0].selectorText).to.equal(':host');
      expect(rules[0].style.getPropertyValue('--test-size')).to.equal('12px');
      expect(rules[0].style.getPropertyValue('--test-transform')).to.equal('rotateZ(45deg)');
    });

    it('should take precedence over the static styles and restore them on delete', () => {
      element['_hostStyles'].set('--test-color', 'blue');
      expect(computedValue(element, '--test-color')).to.equal('blue');

      element['_hostStyles'].delete('--test-color');
      expect(computedValue(element, '--test-color')).to.equal('red');
    });

    it('should only remove the deleted entry', () => {
      element['_hostStyles'].set('--test-size', '12px');
      element['_hostStyles'].set('--test-color', 'blue');

      expect(element['_hostStyles'].delete('--test-size')).to.be.true;

      expect(computedValue(element, '--test-size')).to.equal('');
      expect(computedValue(element, '--test-color')).to.equal('blue');
      expect(hostRules(element)).to.have.length(1);
    });

    it('should remove all entries on clear', () => {
      element['_hostStyles'].set('--test-size', '12px');
      element['_hostStyles'].set('--test-color', 'blue');

      element['_hostStyles'].clear();

      expect(element['_hostStyles'].size).to.equal(0);
      expect(hostRules(element)).to.have.length(0);
      expect(computedValue(element, '--test-size')).to.equal('');
      expect(computedValue(element, '--test-color')).to.equal('red');
    });
  });

  it('should apply entries set before the render root is created', async () => {
    element = document.createElement('sbb-host-styles-test');
    element['_hostStyles'].set('--test-color', 'blue');
    element['_hostStyles'].set('--test-size', '12px');
    element['_hostStyles'].set('--test-removed', 'value');
    element['_hostStyles'].delete('--test-removed');

    await connect(element);

    expect(element.shadowRoot!.adoptedStyleSheets).to.have.length(2);
    expect(hostRules(element)).to.have.length(1);
    expect(computedValue(element, '--test-color')).to.equal('blue');
    expect(computedValue(element, '--test-size')).to.equal('12px');
    expect(computedValue(element, '--test-removed')).to.equal('');
  });

  it('should support a render root without adoptedStyleSheets', async () => {
    const lightDomElement = document.createElement('sbb-host-styles-light-dom-test');
    const adopted = [...document.adoptedStyleSheets];
    lightDomElement['_hostStyles'].set('--test-size', '12px');

    await connect(lightDomElement);

    expect(lightDomElement.shadowRoot).to.be.null;
    expect(lightDomElement['_hostStyles'].get('--test-size')).to.equal('12px');
    expect(document.adoptedStyleSheets).to.deep.equal(adopted);
  });
});

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-host-styles-test': SbbHostStylesTestElement;
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-host-styles-light-dom-test': SbbHostStylesLightDomTestElement;
  }
}
