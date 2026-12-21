import {
  type CSSResultGroup,
  html,
  nothing,
  type PropertyValues,
  type TemplateResult,
  unsafeCSS,
} from 'lit';
import { property } from 'lit/decorators.js';

import { SbbTransparentButtonElement } from '../../button.pure.ts';
import {
  i18nCloseAlert,
  isZeroAnimationDuration,
  SbbDarkModeController,
  type SbbElementType,
  SbbLanguageController,
  SbbOpenCloseBaseElement,
  SbbReadonlyMixin,
} from '../../core.ts';
import { SbbDividerElement } from '../../divider.pure.ts';
import { SbbIconNameMixin } from '../../icon.pure.ts';
import type { SbbLinkElement } from '../../link.pure.ts';
import type { SbbTitleElement } from '../../title.pure.ts';

import style from './alert.scss?inline';

/**
 * It displays messages which require user's attention.
 *
 * @slot - Use the unnamed slot to add content to the `sbb-alert`. At a minimum a heading element (`h1-h6`) or `sbb-title` element and a descriptive text should be used.
 * @slot icon - Should be a `sbb-icon` which is displayed next to the title. Styling is optimized for icons of type HIM-CUS.
 * @slot title - Slot for the title. For the heading elements (`h1-h6`) and the `sbb-title` element, the slot is automatically assigned when slotted in the unnamed slot.
 */
export class SbbAlertElement extends SbbIconNameMixin(SbbReadonlyMixin(SbbOpenCloseBaseElement)) {
  public static override readonly elementName: string = 'sbb-alert';
  public static override elementDependencies: SbbElementType[] = [
    SbbTransparentButtonElement,
    SbbDividerElement,
  ];
  public static override styles: CSSResultGroup = [unsafeCSS(style)];
  public static override readonly events = {
    beforeopen: 'beforeopen',
    open: 'open',
    beforeclose: 'beforeclose',
    close: 'close',
  } as const;

  /**
   * Size variant, either `s` (lean theme default), `m` (standard theme default) or `l`.
   */
  @property({ reflect: true }) public accessor size: 's' | 'm' | 'l' | null = null;

  /** The enabled animations. */
  @property({ reflect: true }) public accessor animation: 'open' | 'close' | 'all' | 'none' = 'all';

  private _language = new SbbLanguageController(this);
  private _darkModeController = new SbbDarkModeController(this, () => {
    this._syncLinks();
    this._configureTitle();
    this.requestUpdate();
  });

  public constructor() {
    super();
    this.addEventListener('animationend', (e: AnimationEvent) => this._onAnimationEnd(e));
  }

  /** Open the alert. */
  public open(): void {
    this.state = 'opening';

    if (!this.dispatchBeforeOpenEvent()) {
      return;
    }

    // If the animation duration is zero, the animationend event is not always fired reliably.
    // In this case we directly set the `opened` state.
    if (this._isZeroAnimationDuration()) {
      this._handleOpening();
    }
  }

  /** Close the alert. */
  public close(): void {
    if (this.state === 'opened' && this.dispatchBeforeCloseEvent()) {
      this.state = 'closing';

      // If the animation duration is zero, the animationend event is not always fired reliably.
      // In this case we directly set the `closed` state.
      if (this._isZeroAnimationDuration()) {
        this._handleClosing();
      }
    }
  }

  protected override firstUpdated(changedProperties: PropertyValues<this>): void {
    super.firstUpdated(changedProperties);

    this.open();
  }

  protected override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);

    if (changedProperties.has('size')) {
      this._configureTitle();
    }
  }

  private _isZeroAnimationDuration(): boolean {
    return isZeroAnimationDuration(this, '--sbb-alert-animation-duration');
  }

  private _onAnimationEnd(event: AnimationEvent): void {
    if (this.state === 'opening' && event.animationName === 'open-opacity') {
      this._handleOpening();
    } else if (this.state === 'closing' && event.animationName === 'close') {
      this._handleClosing();
    }
  }

  private _handleOpening(): void {
    this.state = 'opened';
    this.dispatchOpenEvent();
  }

  private _handleClosing(): void {
    this.state = 'closed';
    this.dispatchCloseEvent();
    setTimeout(() => this.remove());
  }

  private _handleSlotchange(): void {
    this._syncLinks();

    const title = Array.from(this.children).find((el) =>
      ['sbb-title', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(el.localName),
    );
    if (title) {
      title.slot = 'title';
    }
  }

  private _syncLinks(): void {
    Array.from(this.querySelectorAll?.<SbbLinkElement>('sbb-link') ?? []).forEach((link) => {
      customElements.upgrade(link);
      link.negative = this._isLightMode();
    });
  }

  private _configureTitle(): void {
    const title = this.querySelector?.<SbbTitleElement>('sbb-title');
    if (title) {
      customElements.upgrade(title);
      title.negative = this._isLightMode();
      title.visualLevel = this.size === 'l' ? '3' : '5';
    }
  }

  private _isLightMode(): boolean {
    return !this._darkModeController.matches();
  }

  protected override renderIconName(): string {
    return super.renderIconName() || 'info';
  }

  protected override render(): TemplateResult {
    // The transition wrapper is needed to support the fade-in animation.
    return html`
      <div class="sbb-alert__transition-wrapper">
        <div class="sbb-alert">
          <span class="sbb-alert__icon"> ${this.renderIconSlot()} </span>
          <span class="sbb-alert__content">
            <slot name="title" @slotchange=${this._configureTitle}></slot>
            <p class="sbb-alert__content-slot">
              <slot @slotchange=${this._handleSlotchange}></slot>
            </p>
          </span>
          ${
            !this.readOnly
              ? html`<span class="sbb-alert__close-button-wrapper">
                  <sbb-divider
                    orientation="vertical"
                    ?negative=${this._isLightMode()}
                    class="sbb-alert__close-button-divider"
                  ></sbb-divider>
                  <sbb-transparent-button
                    ?negative=${this._isLightMode()}
                    size=${this.size === 'l' ? 'm' : this.size || nothing}
                    icon-name="cross-small"
                    @click=${() => this.close()}
                    aria-label=${i18nCloseAlert[this._language.current]}
                    class="sbb-alert__close-button"
                  ></sbb-transparent-button>
                </span>`
              : nothing
          }
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-alert': SbbAlertElement;
  }
}
