import {
  type CSSResultGroup,
  html,
  isServer,
  nothing,
  type PropertyDeclaration,
  type PropertyValues,
  type TemplateResult,
  unsafeCSS,
} from 'lit';
import { property } from 'lit/decorators.js';

import { SbbTransparentButtonElement } from '../../button.pure.ts';
import {
  forceType,
  i18nGoBack,
  idReference,
  IS_FOCUSABLE_QUERY,
  isZeroAnimationDuration,
  omitEmptyConverter,
  removeAriaOverlayTriggerProperties,
  type SbbElementType,
  SbbFocusTrapController,
  sbbInputModalityDetector,
  SbbLanguageMixin,
  SbbMediaMatcherController,
  SbbMediaQueryBreakpointSmallAndBelow,
  SbbOpenCloseBaseElement,
  type SbbOpenedClosedState,
  SbbPropertyWatcherController,
  SbbUpdateSchedulerMixin,
  scrollbarStyles,
  setAriaOverlayTriggerProperties,
  ɵstateController,
} from '../../core.ts';
import type { SbbNavigationElement } from '../navigation/navigation.component.ts';
import type { SbbNavigationButtonElement } from '../navigation-button/navigation-button.component.ts';
import type { SbbNavigationLinkElement } from '../navigation-link/navigation-link.component.ts';

import style from './navigation-section.scss?inline';

/**
 * It can be used as a container for `sbb-navigation-list` within a `sbb-navigation`.
 *
 * @slot - Use the unnamed slot to add content into the `sbb-navigation-section`.
 */
export class SbbNavigationSectionElement extends SbbLanguageMixin(
  SbbUpdateSchedulerMixin(SbbOpenCloseBaseElement),
) {
  public static override readonly elementName: string = 'sbb-navigation-section';
  public static override elementDependencies: SbbElementType[] = [SbbTransparentButtonElement];
  public static override styles: CSSResultGroup = [scrollbarStyles, unsafeCSS(style)];

  /**
   * The label to be shown before the action list.
   */
  @forceType()
  @property({ attribute: 'title-content', reflect: true, converter: omitEmptyConverter })
  public accessor titleContent: string = '';

  /**
   * The element that will trigger the navigation section.
   *
   * For attribute usage, provide an id reference.
   */
  @idReference()
  @property()
  public accessor trigger: HTMLElement | null = null;

  /**
   * This will be forwarded as aria-label to the nav element and is read as a title of the navigation-section.
   */
  @forceType()
  @property({ attribute: 'accessibility-label' })
  public accessor accessibilityLabel: string = '';

  /**
   * This will be forwarded as aria-label to the back button element.
   */
  @forceType()
  @property({ attribute: 'accessibility-back-label' })
  public accessor accessibilityBackLabel: string = '';

  /** The state of the component. */
  protected override set state(state: SbbOpenedClosedState) {
    super.state = state;
    this.internals.ariaHidden = this.state !== 'opened' ? 'true' : null;
  }
  protected override get state(): SbbOpenedClosedState {
    return super.state;
  }

  private _firstLevelNavigation?: SbbNavigationElement | null = null;
  private _triggerElement: HTMLElement | null = null;
  private _triggerAbortController!: AbortController;
  private _windowEventsController!: AbortController;
  private _focusTrapController = new SbbFocusTrapController(this);
  private _lastKeydownEvent: KeyboardEvent | null = null;
  private _mediaMatcherController = new SbbMediaMatcherController(this, {
    [SbbMediaQueryBreakpointSmallAndBelow]: (matches) => {
      if (this.state !== 'closed') {
        this._setNavigationInert(matches);
      }
    },
  });

  public constructor() {
    super();
    this.addController(
      new SbbPropertyWatcherController(
        this,
        () => this.closest<SbbNavigationElement>('sbb-navigation'),
        {
          langOverride: (parent) => {
            this.setInheritedLanguage(parent.langOverride);
          },
        },
      ),
    );

    this.addEventListener?.('keydown', (e) => {
      this._lastKeydownEvent = e;
    });

    this.addEventListener?.('focusout', (e) => {
      if (
        e.relatedTarget instanceof HTMLElement &&
        !this.contains(e.relatedTarget) &&
        sbbInputModalityDetector.mostRecentModality === 'keyboard' &&
        this._lastKeydownEvent?.key === 'Tab' &&
        this._triggerElement
      ) {
        const navigationElement = this.closest<SbbNavigationElement>('sbb-navigation');
        const focusableElements = Array.from(
          navigationElement?.querySelectorAll<HTMLElement>(IS_FOCUSABLE_QUERY) ?? [],
        ).filter((e) => !this.contains(e));

        if (this._lastKeydownEvent.shiftKey || !focusableElements.length) {
          this._triggerElement?.focus();
        } else {
          const triggerIndex = focusableElements.indexOf(this._triggerElement);
          (focusableElements[triggerIndex + 1] ?? navigationElement!.closeButton)?.focus();
        }
      }
    });
  }

  /**
   * Opens the navigation section on trigger click.
   */
  public open(): void {
    if (this.state !== 'closed' || !this.hasUpdated || !this.dispatchBeforeOpenEvent()) {
      return;
    }

    if (this._isNavigationButton(this._triggerElement)) {
      this._triggerElement?.marker?.select(this._triggerElement);
    }

    this._closePreviousNavigationSection();
    this.state = 'opening';
    /** @internal */
    this.dispatchEvent(new Event('ɵnavigationsectionopening'));
    this.startUpdate();
    this.inert = true;
    if (this._triggerElement) {
      this._triggerElement.ariaExpanded = 'true';
    }

    // If the animation duration is zero, the animationend event is not always fired reliably.
    // In this case we directly set the `opened` state.
    if (this._isZeroAnimationDuration()) {
      this._handleOpening();
    }
  }

  private _isZeroAnimationDuration(): boolean {
    return isZeroAnimationDuration(this, '--sbb-navigation-section-animation-duration');
  }

  private _handleOpening(): void {
    this.state = 'opened';
    this.inert = false;
    this._attachWindowEvents();
    this._setNavigationInert();
    this._focusTrapController.focusInitialElement();
    this._checkActiveAction();
    this.completeUpdate();
    this.dispatchOpenEvent();
  }

  private _handleClosing(): void {
    this.state = 'closed';
    this.shadowRoot?.querySelector('.sbb-navigation-section__container')?.scrollTo(0, 0);
    this._windowEventsController?.abort();
    this._resetLists();
    this._setNavigationInert();
    if (this._isBelowLarge() && this._triggerElement) {
      this._triggerElement.focus();
    }
    this.completeUpdate();
    this.dispatchCloseEvent();
  }

  private _closePreviousNavigationSection(): void {
    this._firstLevelNavigation?.activeNavigationSection?.close();
  }

  /**
   * Closes the navigation section.
   */
  public close(): void {
    if (this.state !== 'opened' || !this.dispatchBeforeCloseEvent()) {
      return;
    }

    /** @internal */
    this.dispatchEvent(new Event('ɵnavigationsectionclosing'));
    this.state = 'closing';
    this.startUpdate();
    this.inert = true;
    if (this._triggerElement) {
      this._triggerElement.ariaExpanded = 'false';
    }

    // If the animation duration is zero, the animationend event is not always fired reliably.
    // In this case we directly set the `closed` state.
    if (this._isZeroAnimationDuration()) {
      this._handleClosing();
    }
  }

  // Check if the trigger is valid and attach click event listeners.
  private _configureTrigger(): void {
    if (this.trigger === this._triggerElement) {
      return;
    }

    this._triggerAbortController?.abort();
    removeAriaOverlayTriggerProperties(this._triggerElement);
    this._triggerElement = this.trigger;

    if (!this._triggerElement) {
      return;
    }

    setAriaOverlayTriggerProperties(this, this._triggerElement, 'menu', this.state);
    this._triggerAbortController = new AbortController();
    if (this._isNavigationButton(this._triggerElement)) {
      this._triggerElement.connectedSection = this;
    }
    this._triggerElement.addEventListener('click', () => this.open(), {
      signal: this._triggerAbortController.signal,
    });
    this._firstLevelNavigation = this._triggerElement?.closest?.('sbb-navigation');
  }

  private _isNavigationButton(trigger: HTMLElement | null): trigger is SbbNavigationButtonElement {
    return trigger?.localName === 'sbb-navigation-button';
  }

  private _setNavigationInert(isBelowLarge: boolean = this._isBelowLarge()): void {
    const navigationContent = this._firstLevelNavigation?.navigationContent;
    if (navigationContent) {
      navigationContent.inert = isBelowLarge && this.state !== 'closed';
    }
  }

  // In rare cases it can be that the animationEnd event is triggered twice.
  // To avoid entering a corrupt state, exit when state is not expected.
  private _onAnimationEnd(event: AnimationEvent): void {
    if (event.animationName === 'open' && this.state === 'opening') {
      this._handleOpening();
    } else if (event.animationName === 'close' && this.state === 'closing') {
      this._handleClosing();
    }
  }

  private _resetLists(): void {
    Array.from(
      this.querySelectorAll<SbbNavigationButtonElement | SbbNavigationLinkElement>(
        ':state(section-action):state(action-active)',
      ) ?? [],
    ).forEach((action) => ɵstateController(action).delete('action-active'));
  }

  private _attachWindowEvents(): void {
    this._windowEventsController = new AbortController();
    window.addEventListener('keydown', (event: KeyboardEvent) => this._onKeydownEvent(event), {
      signal: this._windowEventsController.signal,
    });

    // Close navigation section on action click or sbb-navigation-section-close click
    window.addEventListener('click', this._handleNavigationSectionClose, {
      signal: this._windowEventsController.signal,
    });
  }

  // Check if the click was triggered on an element that should close the section.
  private _handleNavigationSectionClose = (event: Event): void => {
    if (
      event
        .composedPath()
        .some(
          (el, i, a) =>
            el instanceof HTMLElement &&
            i < a.indexOf(this) &&
            (el.nodeName === 'A' ||
              (!el.hasAttribute('disabled') &&
                (el.hasAttribute('sbb-navigation-close') ||
                  el.hasAttribute('sbb-navigation-section-close')))),
        )
    ) {
      this.close();
    }
  };

  private _isBelowLarge(): boolean {
    return this._mediaMatcherController.matches(SbbMediaQueryBreakpointSmallAndBelow) ?? false;
  }

  // Closes the navigation on "Esc" key pressed.
  private _onKeydownEvent(event: KeyboardEvent): void {
    if (this.state === 'opened' && event.key === 'Escape') {
      this.close();
    }
  }

  private _checkActiveAction(): void {
    const element = this.querySelector<SbbNavigationButtonElement | SbbNavigationLinkElement>(
      ':is(sbb-navigation-button, sbb-navigation-link).sbb-active',
    );
    ɵstateController(element)?.toggle('action-active', true);
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    this.slot ||= 'navigation-section';
    if (this.hasUpdated) {
      this._configureTrigger();
    }
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._triggerElement = null;
    this._triggerAbortController?.abort();
    this._windowEventsController?.abort();
    // Release the navigation language when moved out of the navigation.
    if (!this.closest('sbb-navigation')) {
      this.setInheritedLanguage(undefined);
    }
  }

  public override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
  ): void {
    super.requestUpdate(name, oldValue, options);

    if (!isServer && (!name || name === 'trigger') && this.hasUpdated) {
      this._configureTrigger();
    }
  }

  protected override firstUpdated(changedProperties: PropertyValues<this>): void {
    super.firstUpdated(changedProperties);
    this._configureTrigger();
  }

  protected override render(): TemplateResult {
    return html`
      <div class="sbb-navigation-section__container">
        <nav
          @animationend=${this._onAnimationEnd}
          class="sbb-navigation-section"
          aria-labelledby=${!this.accessibilityLabel ? 'title' : nothing}
          aria-label=${this.accessibilityLabel ? this.accessibilityLabel : nothing}
        >
          <div class="sbb-navigation-section__wrapper sbb-scrollbar-negative">
            <div class="sbb-navigation-section__content">
              <div class="sbb-navigation-section__header">
                <!-- Back button -->
                <sbb-transparent-button
                  id="sbb-navigation-section-back-button"
                  class="sbb-navigation-section__back"
                  aria-label=${this.accessibilityBackLabel || i18nGoBack[this.lang]}
                  negative
                  size="m"
                  icon-name="chevron-small-left-small"
                  sbb-navigation-section-close
                ></sbb-transparent-button>

                <span class="sbb-navigation-section__title" id="title">
                  <slot name="title">${this.titleContent}</slot>
                </span>
              </div>
              <slot></slot>
            </div>
          </div>
        </nav>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-navigation-section': SbbNavigationSectionElement;
  }
}
