import { expect, nextFrame } from '@open-wc/testing';
import { setViewport } from '@web/test-runner-commands';
import { css, html, type TemplateResult } from 'lit';
import { customElement } from 'lit/decorators.js';

import { SbbElement } from '../base-elements/element.ts';
import { fixture } from '../testing/private.ts';

import { SbbOverlayPositionController } from './overlay-position-controller.ts';

@customElement('sbb-overlay-position-test')
class SbbOverlayPositionTestElement extends SbbElement {
  public static override styles = css`
    :host {
      display: block;
      position: fixed;
      inset: 0;
      width: 120px;
      height: 80px;
      --sbb-overlay-position-area: block-start;
      --sbb-overlay-position-try-fallbacks: block-end;
      position-area: var(--sbb-overlay-position-area);
      position-try-fallbacks: var(--sbb-overlay-position-try-fallbacks);
    }

    :host(.minimum-height-on-top:state(position-top)) {
      min-height: 48px;
    }

    :host(.author-size-limit) {
      max-width: 15%;
    }
  `;

  public readonly positionController = new SbbOverlayPositionController(this, true);

  protected override render(): TemplateResult {
    return html`<slot></slot>`;
  }
}

describe('SbbOverlayPositionController polyfill', () => {
  let anchor: HTMLSpanElement;
  let overlay: SbbOverlayPositionTestElement;

  before(async () => {
    await setViewport({ width: 400, height: 300 });
  });

  beforeEach(async () => {
    const root = await fixture(html`
      <div>
        <span style="position: fixed; left: 160px; top: 24px; width: 40px; height: 20px;"></span>
        <sbb-overlay-position-test></sbb-overlay-position-test>
      </div>
    `);
    anchor = root.querySelector('span')!;
    overlay = root.querySelector<SbbOverlayPositionTestElement>('sbb-overlay-position-test')!;
  });

  afterEach(() => overlay.positionController.disconnect());

  it('should constrain the size to keep the primary position and preserve fractional geometry', () => {
    overlay.style.width = '119.5px';

    overlay.positionController.connect(anchor);

    expect(overlay.positionController.currentPosition).to.equal('block-start');
    expect(overlay.getBoundingClientRect()).to.include({
      left: 120.25,
      top: 0,
      width: 119.5,
      height: 24,
    });
  });

  it('should cap author-defined limits without retaining the previous cap', async () => {
    overlay.classList.add('author-size-limit');
    overlay.style.setProperty('max-height', '50px', 'important');
    overlay.style.setProperty('--sbb-overlay-position-area', 'inline-start span-block-end');
    anchor.style.top = '240px';

    overlay.positionController.connect(anchor);
    expect(overlay.getBoundingClientRect()).to.include({ width: 60, height: 50 });

    anchor.style.left = '35px';
    anchor.style.top = '270px';
    window.dispatchEvent(new Event('resize'));
    await nextFrame();
    expect(overlay.getBoundingClientRect()).to.include({ width: 35, height: 30 });

    anchor.style.left = '160px';
    anchor.style.top = '240px';
    window.dispatchEvent(new Event('resize'));
    await nextFrame();
    expect(overlay.getBoundingClientRect()).to.include({ width: 60, height: 50 });

    overlay.positionController.disconnect();
    expect(overlay.style.maxWidth).to.equal('');
    expect(overlay.style.maxHeight).to.equal('50px');
    expect(overlay.style.getPropertyPriority('max-height')).to.equal('important');
  });

  it('should cap an intrinsic max-width only when the overlay does not fit', async () => {
    const content = document.createElement('div');
    content.style.width = '70px';
    overlay.append(content);
    overlay.style.maxWidth = 'max-content';
    overlay.style.setProperty('--sbb-overlay-position-area', 'inline-start');

    overlay.positionController.connect(anchor);
    expect(overlay.getBoundingClientRect().width).to.equal(70);
    expect(overlay.style.maxWidth).to.equal('max-content');

    anchor.style.left = '35px';
    window.dispatchEvent(new Event('resize'));
    await nextFrame();
    expect(overlay.getBoundingClientRect().width).to.equal(35);

    overlay.positionController.disconnect();
    expect(overlay.style.maxWidth).to.equal('max-content');
  });

  for (const [transform, boxSizing, width, height] of [
    ['scale(0.5)', 'content-box', '107.5px', '28.5px'],
    ['rotate(90deg)', 'border-box', '119.5px', '40.5px'],
  ] as const) {
    it(`should use fractional ${boxSizing} layout dimensions with ${transform}`, () => {
      Object.assign(overlay.style, {
        boxSizing,
        width,
        height,
        minHeight: height,
        padding: '5px',
        border: '1px solid',
        overflow: 'scroll',
        transform,
      });

      overlay.positionController.connect(anchor);

      expect(overlay.positionController.currentPosition).to.equal('block-end');
      overlay.style.removeProperty('transform');
      expect(overlay.getBoundingClientRect()).to.include({
        left: 120.25,
        top: 44,
        width: 119.5,
        height: 40.5,
      });
    });
  }

  it('should use the first fallback that fits after applying each candidate side state', () => {
    overlay.classList.add('minimum-height-on-top');
    overlay.style.setProperty('--sbb-overlay-position-try-fallbacks', 'inline-start, block-end');

    overlay.positionController.connect(anchor);

    expect(overlay.positionController.currentPosition).to.equal('inline-start');
    expect(overlay).to.match(':state(position-left)');
    expect(overlay).not.to.match(':state(position-top)');
    expect(overlay.getBoundingClientRect()).to.include({ right: 160, top: 0, height: 80 });
  });

  it('should return to the primary position and shift into the viewport when no candidate fits', () => {
    overlay.style.minHeight = '280px';

    overlay.positionController.connect(anchor);

    expect(overlay.positionController.currentPosition).to.equal('block-start');
    expect(overlay).to.match(':state(position-top)');
    expect(overlay).not.to.match(':state(position-bottom)');
    expect(overlay.getBoundingClientRect()).to.include({ top: 0, height: 280 });
  });

  it('should constrain and shift a centered overlay at the viewport edge with no fallbacks', () => {
    anchor.style.left = '10px';
    overlay.style.width = '500px';
    overlay.style.setProperty('--sbb-overlay-position-area', 'block-end');
    overlay.style.setProperty('--sbb-overlay-position-try-fallbacks', 'none');

    overlay.positionController.connect(anchor);

    expect(overlay.positionController.currentPosition).to.equal('block-end');
    expect(overlay.getBoundingClientRect()).to.include({ left: 0, top: 44, right: 400 });
  });

  it('should keep long content reachable by scrolling within the viewport', () => {
    anchor.style.top = '200px';
    overlay.style.height = 'fit-content';
    overlay.style.overflow = 'auto';
    overlay.style.setProperty('--sbb-overlay-position-area', 'block-end');
    for (let i = 1; i <= 30; i++) {
      const line = document.createElement('div');
      line.textContent = `Line ${i}`;
      overlay.append(line);
    }

    overlay.positionController.connect(anchor);

    const lastLine = overlay.lastElementChild!;
    const { top, bottom } = overlay.getBoundingClientRect();
    expect(top).to.equal(anchor.getBoundingClientRect().bottom);
    expect(bottom).to.be.at.most(document.documentElement.clientHeight);
    expect(lastLine.getBoundingClientRect().bottom).to.be.greaterThan(bottom);

    overlay.scrollTop = overlay.scrollHeight;

    const lastLineRect = lastLine.getBoundingClientRect();
    expect(lastLineRect.top).to.be.at.least(top);
    expect(lastLineRect.bottom).to.be.at.most(bottom);
  });

  for (const [position, direction, left, top, side] of [
    ['block-end span-inline-start', 'ltr', 80, 44, 'bottom'],
    ['block-end span-inline-start', 'rtl', 160, 44, 'bottom'],
    ['bottom span-left', 'rtl', 80, 44, 'bottom'],
    ['inline-start span-block-end', 'rtl', 200, 24, 'right'],
  ] as const) {
    it(`should place ${position} on the ${side} in ${direction}`, () => {
      overlay.dir = direction;
      overlay.style.setProperty('--sbb-overlay-position-area', position);

      overlay.positionController.connect(anchor);

      expect(overlay.positionController.currentPosition).to.equal(position);
      expect(overlay).to.match(`:state(position-${side})`);
      expect(overlay.getBoundingClientRect()).to.include({ left, top });
    });
  }

  it('should extend the position area to the edge of a partially offscreen anchor', () => {
    anchor.style.left = '380px';
    overlay.dir = 'rtl';
    overlay.style.setProperty('--sbb-overlay-position-area', 'block-end');

    overlay.positionController.connect(anchor);

    expect(overlay.getBoundingClientRect()).to.include({ left: 300, top: 44, right: 420 });
  });
});

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-overlay-position-test': SbbOverlayPositionTestElement;
  }
}
