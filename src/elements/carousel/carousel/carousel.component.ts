import type { PropertyValues } from '@lit/reactive-element';
import { type CSSResultGroup, html, type TemplateResult, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';

import {
  forceType,
  i18nCarouselArrowsNavigationHint,
  i18nNextSlide,
  i18nPreviousSlide,
  i18nSlide,
  SbbElement,
  SbbLanguageMixin,
  screenReaderOnlyStyles,
} from '../../core.ts';
import type { SbbCompactPaginatorElement } from '../../paginator.pure.ts';
import type {
  SbbCarouselItemElement,
  SbbCarouselItemShowEvent,
} from '../carousel-item/carousel-item.component.ts';
import type { SbbCarouselListElement } from '../carousel-list/carousel-list.component.ts';

import style from './carousel.scss?inline';

type PaginatorLabel =
  'accessibilityNextPageLabel' | 'accessibilityPreviousPageLabel' | 'accessibilityPageLabel';

const generatedPaginatorLabels = new WeakMap<
  SbbCompactPaginatorElement,
  Partial<Record<PaginatorLabel, string>>
>();

/**
 * It displays a carousel component.
 *
 * @slot - Use the unnamed slot to add the `sbb-carousel-list` for content and a `sbb-paginator` for controls.
 */
export class SbbCarouselElement extends SbbLanguageMixin(SbbElement) {
  public static override readonly elementName: string = 'sbb-carousel';
  public static override styles: CSSResultGroup = [screenReaderOnlyStyles, unsafeCSS(style)];

  /**
   * Used to display a box-shadow around the component.
   */
  @forceType()
  @property({ reflect: true, type: Boolean })
  public accessor shadow: boolean = false;

  private _paginator: SbbCompactPaginatorElement | null = null;
  private _abortController: AbortController | null = null;
  private _requestedPageIndexByPaginator = -1;

  public constructor() {
    super();

    // If the list is scrolled using mouse/keyboard, it keeps the paginator updated.
    this.addEventListener?.('show', (e: SbbCarouselItemShowEvent) => {
      // We have to give priority to the paginator for the case,
      // if during an animation the next page is called from the paginator, the paginator is reset.
      if (
        this._requestedPageIndexByPaginator !== -1 &&
        this._requestedPageIndexByPaginator !== e.index
      ) {
        return;
      }
      if (this._paginator) {
        if (e.index !== this._paginator.pageIndex) {
          this._paginator.pageIndex = e.index;
        }
      }
      this._requestedPageIndexByPaginator = -1;
    });
  }

  public override connectedCallback(): void {
    super.connectedCallback();

    this.internals.role = 'region';
    this.internals.ariaLabel = 'carousel';

    this._setupPaginator();
  }

  public override firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);

    this.internals.ariaDescribedByElements = [
      this.shadowRoot!.querySelector('#sbb-carousel-arrows-navigation-hint')!,
    ];
  }

  protected override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    if (changedProperties.has('lang')) {
      this._syncPaginatorLang();
      this._updatePaginatorLabels();
    }
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._abortController?.abort();
  }

  private _handleSlotchange(): void {
    const paginator: SbbCompactPaginatorElement = Array.from(this.children).find(
      (el) => el.localName === 'sbb-compact-paginator',
    ) as SbbCompactPaginatorElement;
    const list: SbbCarouselListElement = Array.from(this.children).find(
      (el) => el.localName === 'sbb-carousel-list',
    ) as SbbCarouselListElement;
    if (!paginator || !list) {
      this._abortController?.abort();
      this._releasePaginator();
      this._paginator = null;
      return;
    }
    const items = list.querySelectorAll<SbbCarouselItemElement>('sbb-carousel-item');
    if (items && items.length > 0) {
      paginator.length = items.length;
      paginator.pageSize = 1;
    }
    if (paginator !== this._paginator) {
      this._releasePaginator();
      this._paginator = paginator;
      this._setupPaginator();
    }
    this._syncPaginatorLang();
    this._updatePaginatorLabels();
  }

  private _updatePaginatorLabels(): void {
    const paginator = this._paginator;
    if (!paginator) {
      return;
    }

    const generated = generatedPaginatorLabels.get(paginator) ?? {};
    const labels: [PaginatorLabel, string][] = [
      ['accessibilityNextPageLabel', i18nNextSlide[paginator.lang]],
      ['accessibilityPreviousPageLabel', i18nPreviousSlide[paginator.lang]],
      ['accessibilityPageLabel', i18nSlide[paginator.lang]],
    ];
    for (const [property, label] of labels) {
      if (!paginator[property] || paginator[property] === generated[property]) {
        paginator[property] = label;
        generated[property] = label;
      } else {
        delete generated[property];
      }
    }
    generatedPaginatorLabels.set(paginator, generated);
  }

  private _syncPaginatorLang(): void {
    const paginator = this._paginator;
    if (!paginator) {
      return;
    }
    // The carousel entry point does not define the paginator, so it may not be upgraded yet.
    if (typeof paginator.setInheritedLanguage !== 'function') {
      customElements.whenDefined(paginator.localName).then(() => {
        if (paginator === this._paginator) {
          paginator.setInheritedLanguage?.(this.langOverride);
        }
      });
      return;
    }
    paginator.setInheritedLanguage(this.langOverride);
  }

  /** Releases the carousel language of a paginator which is no longer slotted. */
  private _releasePaginator(): void {
    const paginator = this._paginator;
    // A paginator moved to another carousel gets its language from that carousel.
    if (paginator && paginator.parentElement?.localName !== 'sbb-carousel') {
      paginator.setInheritedLanguage?.(undefined);
    }
  }

  private _setupPaginator(): void {
    this._abortController?.abort();

    if (!this._paginator) {
      return;
    }
    this._abortController = new AbortController();

    // By listening to the click event on the paginator, we can ensure that the change was user triggered.
    // If we instead use the page event, we would also catch programmatic changes to the paginator
    // which can cause a loop and wrong timing as we also listen to the show event.
    this._paginator.addEventListener('click', () => this._scrollAtPaginatorChange(), {
      signal: this._abortController.signal,
    });
    this._paginator.addEventListener('languagechange', () => this._updatePaginatorLabels(), {
      signal: this._abortController.signal,
    });
    this._updatePaginatorLabels();
  }

  private _scrollAtPaginatorChange(): void {
    if (!this._paginator) {
      return;
    }
    this._requestedPageIndexByPaginator = this._paginator.pageIndex;

    const list = this.querySelector<SbbCarouselListElement>('sbb-carousel-list');

    if (list) {
      const items = list.querySelectorAll<SbbCarouselItemElement>('sbb-carousel-item');

      // As the offsetLeft is always rendered from the viewport boundaries, we need to subtract the offsetLeft
      // from the carousel to get the offset inside the scroll area.
      const offsetLeft = items[this._paginator.pageIndex].offsetLeft - this.offsetLeft;

      // Prevents redundant scrolling when the paginator updates after a scroll event
      // by checking the distance between the current and target scroll positions.
      // (show event is triggered slightly before fully scrolled).
      if (list.clientWidth <= 100 || Math.abs(list.scrollLeft - offsetLeft) > 50) {
        list.scrollTo({ left: offsetLeft });
      }
    }
  }

  protected override render(): TemplateResult {
    return html`
      <div class="sbb-carousel">
        <span class="sbb-screen-reader-only" id="sbb-carousel-arrows-navigation-hint"
          >${i18nCarouselArrowsNavigationHint[this.lang]}</span
        >
        <slot @slotchange=${this._handleSlotchange}></slot>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-carousel': SbbCarouselElement;
  }
}
