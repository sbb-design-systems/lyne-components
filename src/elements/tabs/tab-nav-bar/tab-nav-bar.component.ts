import { ResizeController } from '@lit-labs/observers/resize-controller.js';
import { type CSSResultGroup, type PropertyValues, type TemplateResult, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';

import { SbbElement, SbbHostStylesController, SbbNamedSlotListMixin } from '../../core.ts';
import { tabGroupCommonStyles, tabLabelCommonStyles } from '../common/styles.ts';

import style from './tab-nav-bar.scss?inline';

/**
 * It displays one or more tab-label-like elements, each one is an anchor element.
 *
 * @slot - Use the unnamed slot to add anchors.
 */
export class SbbTabNavBarElement extends SbbNamedSlotListMixin(SbbElement) {
  public static override readonly elementName: string = 'sbb-tab-nav-bar';
  public static override styles: CSSResultGroup = [
    tabLabelCommonStyles,
    tabGroupCommonStyles,
    unsafeCSS(style),
  ];
  public static override readonly role = 'navigation';

  protected override listChildLocalNames = ['a'];

  /**
   * Size variant, either s (lean theme default), l (standard theme default) or xl.
   */
  @property({ reflect: true })
  public accessor size: 's' | 'l' | 'xl' | null = null;

  private _hostStyles = new SbbHostStylesController(this);
  private _resizeController = new ResizeController(this, {
    target: null,
    callback: () => this._onTabGroupElementResize(),
  });

  private _listElement: Element | null = null;

  private _onTabGroupElementResize(): void {
    this.listChildren.forEach((anchor) => {
      anchor.assignedSlot?.parentElement?.toggleAttribute(
        'data-has-divider',
        anchor === this.listChildren[0] || anchor.offsetLeft === this.listChildren[0].offsetLeft,
      );
    });

    this._hostStyles.set('--sbb-tab-group-width', `${this._listElement?.clientWidth}px`);
  }

  protected override firstUpdated(changedProperties: PropertyValues<this>): void {
    super.firstUpdated(changedProperties);

    this._updateWidthObserver();

    // Whenever slotted element change, the target to observe might change as well
    // (change from single to multiple elements or vice versa).
    this.shadowRoot?.addEventListener('slotchange', () => this._updateWidthObserver());
  }

  private _updateWidthObserver(): void {
    const target = this.shadowRoot?.querySelector(`.${this.localName}`);

    if (target && this._listElement !== target) {
      if (this._listElement) {
        this._resizeController.unobserve(this._listElement);
      }
      this._listElement = target;
      this._resizeController.observe(target);
    } else if (!target && this._listElement) {
      this._resizeController.unobserve(this._listElement);
      this._listElement = null;
    }
  }

  protected override render(): TemplateResult {
    return this.renderList();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-tab-nav-bar': SbbTabNavBarElement;
  }
}
