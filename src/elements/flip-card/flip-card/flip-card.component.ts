import { ResizeController } from '@lit-labs/observers/resize-controller.js';
import { type CSSResultGroup, html, isServer, nothing, type TemplateResult, unsafeCSS } from 'lit';
import { property, state } from 'lit/decorators.js';
import { until } from 'lit/directives/until.js';

import { SbbSecondaryButtonStaticElement } from '../../button.pure.ts';
import {
  buttonResetStyles,
  forceType,
  i18nFlipCard,
  i18nReverseCard,
  IS_FOCUSABLE_QUERY,
  SbbElement,
  type SbbElementType,
  SbbHostStylesController,
  SbbLanguageController,
  SbbPropertyWatcherController,
  screenReaderOnlyStyles,
  ɵstateController,
} from '../../core.ts';
import type { SbbFlipCardDetailsElement } from '../flip-card-details/flip-card-details.component.ts';
import type { SbbFlipCardSummaryElement } from '../flip-card-summary/flip-card-summary.component.ts';

import style from './flip-card.scss?inline';

/**
 * Displays an informative card that reveals more information upon being clicked.
 *
 * @slot - Use the unnamed slot to add a `sbb-flip-card-summary` and a `sbb-flip-card-details` element.
 *
 */
export class SbbFlipCardElement extends SbbElement {
  public static override readonly elementName: string = 'sbb-flip-card';
  public static override elementDependencies: SbbElementType[] = [SbbSecondaryButtonStaticElement];
  public static override styles: CSSResultGroup = [
    buttonResetStyles,
    screenReaderOnlyStyles,
    unsafeCSS(style),
  ];
  public static readonly events = {
    flip: 'flip',
  } as const;

  /**
   * This will be forwarded as aria-label to the action in the non flipped state.
   * If not set, the textContent of the `sbb-flip-card-summary` is taken.
   */
  @forceType()
  @property({ attribute: 'accessibility-label' })
  public accessor accessibilityLabel: string = '';

  /** Returns the slotted sbb-flip-card-summary. */
  public get summary(): SbbFlipCardSummaryElement | null {
    return this.querySelector?.('sbb-flip-card-summary');
  }

  /** Returns the slotted sbb-flip-card-details. */
  public get details(): SbbFlipCardDetailsElement | null {
    return this.querySelector?.('sbb-flip-card-details');
  }

  /** Returns the card details content element wrapper. */
  private get _detailsContentElement(): HTMLElement | null {
    return this.details?.shadowRoot?.querySelector('.sbb-flip-card-details') ?? null;
  }

  /** Whether the flip card is flipped. */
  public get isFlipped(): boolean {
    return this._flipped;
  }

  /** Whether the card is flipped or not. */
  @state() private accessor _flipped = false;

  private _language = new SbbLanguageController(this);
  private _hostStyles = new SbbHostStylesController(this);
  private _cardDetailsResizeObserver = new ResizeController(this, {
    target: null,
    skipInitial: true,
    callback: () => this._setCardDetailsHeight(),
  });
  private _previousImageAlignment?: string;

  public constructor() {
    super();
    this.addEventListener?.('click', (event: Event) => {
      if (event.target === this || !(event.target as HTMLElement)?.matches?.(IS_FOCUSABLE_QUERY)) {
        this.toggle();
      }
    });
    this.addController(
      new SbbPropertyWatcherController(this, () => this.summary, {
        imageAlignment: (s) => {
          if (this._previousImageAlignment) {
            this.internals.states.delete(`image-alignment-${this._previousImageAlignment}`);
          }
          this._previousImageAlignment = s.imageAlignment;
          if (this._previousImageAlignment) {
            this.internals.states.add(`image-alignment-${this._previousImageAlignment}`);
          }
        },
      }),
    );
  }

  /** Toggles the state of the sbb-flip-card. */
  public toggle(): void {
    this._flipped = !this._flipped;
    const detailsContentElement = this._detailsContentElement;
    if (this._flipped && detailsContentElement) {
      this._setCardDetailsHeight();
      this._cardDetailsResizeObserver.observe(detailsContentElement);
    } else if (detailsContentElement) {
      this._cardDetailsResizeObserver.unobserve(detailsContentElement);
    }
    this.toggleState('flipped', this._flipped);
    ɵstateController(this.details)?.toggle('flipped', this._flipped);
    this.summary!.inert = this._flipped;
    this.details!.inert = !this._flipped;
    /** Emits whenever the component is flipped. */
    this.dispatchEvent(new Event('flip', { bubbles: true, composed: true }));
  }

  private _setCardDetailsHeight(): any {
    const contentHeight = Math.floor(this._detailsContentElement!.offsetHeight);
    this._hostStyles.set(`--sbb-flip-card-details-height`, `${contentHeight}px`);
  }

  private async _accessibilityLabel(): Promise<string> {
    if (isServer) {
      return '';
    }
    await this.hydrationComplete;

    return !this._flipped
      ? `${(this.accessibilityLabel ? this.accessibilityLabel : this.summary?.textContent?.trim()) ?? ''}, ${i18nFlipCard[this._language.current]}`
      : i18nReverseCard[this._language.current];
  }

  /** @internal */
  public override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector<HTMLButtonElement>('.sbb-flip-card-button')?.focus(options);
  }

  protected override render(): TemplateResult {
    return html`
      <div class="sbb-flip-card">
        <button
          class="sbb-flip-card-button"
          aria-expanded=${this._flipped.toString()}
          type="button"
        >
          <span class="sbb-screen-reader-only">${until(this._accessibilityLabel(), nothing)}</span>
        </button>
        <slot name="summary" @slotchange=${() => (this.summary!.inert = this._flipped)}></slot>
        <slot name="details" @slotchange=${() => (this.details!.inert = !this._flipped)}></slot>
        <sbb-secondary-button-static class="sbb-flip-card--toggle-button" size="s">
          <sbb-icon
            class="sbb-flip-card--toggle-button-icon"
            slot="icon"
            name="plus-small"
          ></sbb-icon>
        </sbb-secondary-button-static>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-flip-card': SbbFlipCardElement;
  }
}
