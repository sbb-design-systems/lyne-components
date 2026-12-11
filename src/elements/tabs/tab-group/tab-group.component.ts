import { ResizeController } from '@lit-labs/observers/resize-controller.js';
import {
  type CSSResultGroup,
  html,
  type PropertyValues,
  type TemplateResult,
  unsafeCSS,
} from 'lit';
import { property } from 'lit/decorators.js';
import { ref } from 'lit/directives/ref.js';

import {
  customElementRegistryOf,
  forceType,
  getNextElementIndex,
  isArrowKeyPressed,
  SbbElement,
  SbbHostStylesController,
  ɵstateController,
} from '../../core.ts';
import { tabGroupCommonStyles } from '../common/styles.ts';
import type { SbbTabElement } from '../tab/tab.component.ts';
import type { SbbTabLabelElement } from '../tab-label/tab-label.component.ts';

import style from './tab-group.scss?inline';

export class SbbTabChangeEvent extends Event {
  private readonly _activeIndex: number;
  private readonly _activeTabLabel: SbbTabLabelElement;
  private readonly _activeTab: SbbTabElement;
  private readonly _previousIndex: number;
  private readonly _previousTabLabel: SbbTabLabelElement | undefined;
  private readonly _previousTab: SbbTabElement | undefined;

  public get activeIndex(): number {
    return this._activeIndex;
  }

  public get activeTabLabel(): SbbTabLabelElement {
    return this._activeTabLabel;
  }

  public get activeTab(): SbbTabElement {
    return this._activeTab;
  }

  public get previousIndex(): number {
    return this._previousIndex;
  }

  public get previousTabLabel(): SbbTabLabelElement | undefined {
    return this._previousTabLabel;
  }

  public get previousTab(): SbbTabElement | undefined {
    return this._previousTab;
  }

  public constructor({
    activeIndex,
    activeTabLabel,
    activeTab,
    previousIndex,
    previousTabLabel,
    previousTab,
  }: Omit<SbbTabChangeEvent, keyof Event>) {
    super('tabchange', { bubbles: true, composed: true });
    this._activeIndex = activeIndex;
    this._activeTabLabel = activeTabLabel;
    this._activeTab = activeTab;
    this._previousIndex = previousIndex;
    this._previousTabLabel = previousTabLabel;
    this._previousTab = previousTab;
  }
}

/**
 * It displays one or more tabs, each one with a label and some content.
 *
 * @slot - Use the unnamed slot to add content to the `sbb-tab-group` via `sbb-tab-label` and `sbb-tab` instances.
 * @event {SbbTabChangeEvent} tabchange - The tabchange event is dispatched when a tab is selected.
 */
export class SbbTabGroupElement extends SbbElement {
  public static override readonly elementName: string = 'sbb-tab-group';
  public static override styles: CSSResultGroup = [tabGroupCommonStyles, unsafeCSS(style)];
  public static readonly events = {
    tabchange: 'tabchange',
  } as const;

  private _tabGroupElement!: HTMLElement;
  private _hostStyles = new SbbHostStylesController(this);
  private _tabGroupResizeObserver = new ResizeController(this, {
    target: null,
    skipInitial: true,
    callback: () => this._onTabGroupElementResize(),
  });
  private _contentSlotChangeDebounceId?: ReturnType<typeof setTimeout>;

  /**
   * Size variant, either s (lean theme default), l (standard theme default) or xl.
   */
  @property({ reflect: true })
  public accessor size: 's' | 'l' | 'xl' | null = null;

  /**
   * Sets the initial tab. If it matches a disabled tab or exceeds the length of
   * the tab group, the first enabled tab will be selected.
   */
  @forceType()
  @property({ attribute: 'initial-selected-index', type: Number })
  public accessor initialSelectedIndex: number = 0;

  /**
   * If set to true, the `sbb-tab` elements take 100% height of the `sbb-tab-group`.
   * It enables controlling the height on the `sbb-tab-group` element.
   * The content becomes scrollable on overflow.
   */
  @forceType()
  @property({ attribute: 'fixed-height', type: Boolean, reflect: true })
  public accessor fixedHeight: boolean = false;

  /** Gets the slotted `sbb-tab-label`s. */
  public get labels(): SbbTabLabelElement[] {
    /**
     * The querySelector API is not used because when nested tabs are used,
     * the returned array contains the inner tabs too, and this breaks the keyboard navigation.
     */
    return Array.from(this.children ?? []).filter((child) =>
      /^sbb-tab-label$/u.test(child.localName),
    ) as SbbTabLabelElement[];
  }

  /** Gets the slotted `sbb-tab`s. */
  public get tabs(): SbbTabElement[] {
    /**
     * The querySelector API is not used because when nested tabs are used,
     * the returned array contains the inner tabs too, and this breaks the keyboard navigation.
     */
    return Array.from(this.children ?? []).filter((child) =>
      /^sbb-tab$/u.test(child.localName),
    ) as SbbTabElement[];
  }

  public constructor() {
    super();
    this.addEventListener?.('keydown', (e) => this._handleKeyDown(e));
  }

  protected override firstUpdated(changedProperties: PropertyValues<this>): void {
    super.firstUpdated(changedProperties);

    this.labels.forEach((tabLabel) => tabLabel['linkToTab']());
    this._initSelection();

    // To avoid animations on initialization, we have to mark the component as initialized and wait a tick.
    Promise.resolve().then(() => this.internals.states.add('initialized'));
    this._tabGroupResizeObserver.observe(this._tabGroupElement);
  }

  /**
   * Disables a tab by index.
   * @param index The index of the tab you want to disable.
   */
  public disableTab(index: number): void {
    if (this.labels[index]) {
      this.labels[index].disabled = true;
    }
  }

  /**
   * Enables a tab by index.
   * @param index The index of the tab you want to enable.
   */
  public enableTab(index: number): void {
    if (this.labels[index]) {
      this.labels[index].disabled = false;
    }
  }

  /**
   * Activates a tab by index.
   * @param index The index of the tab you want to activate.
   */
  public activateTab(index: number): void {
    this.labels[index]?.activate();
  }

  private _enabledTabs(): SbbTabLabelElement[] {
    return this.labels.filter((t) => {
      customElementRegistryOf(t).upgrade(t);
      return !t.disabled;
    });
  }

  private _onContentSlotChange(): void {
    if (this._contentSlotChangeDebounceId) {
      clearTimeout(this._contentSlotChangeDebounceId);
    }
    this._contentSlotChangeDebounceId = setTimeout(() => {
      this.labels.forEach((tabLabel) => tabLabel['linkToTab']());
      this.labels.find((tabLabel) => tabLabel.active)?.activate();
    }, 150);
  }

  private _onLabelSlotChange(): void {
    this.labels.forEach((tabLabel) => tabLabel['linkToTab']());
    this._ensureActiveTab();
  }

  private _ensureActiveTab(): void {
    if (this.matches?.(':state(initialized)') && !this.labels.some((tabLabel) => tabLabel.active)) {
      this._initSelection();
    }
  }

  private _initSelection(): void {
    const selectedTabLabel = this.labels[this.initialSelectedIndex];
    if (selectedTabLabel) {
      customElementRegistryOf(selectedTabLabel).upgrade(selectedTabLabel);
      if (
        this.initialSelectedIndex >= 0 &&
        this.initialSelectedIndex < this.labels.length &&
        !selectedTabLabel.disabled
      ) {
        selectedTabLabel.activate();
        return;
      }
    }
    this._enabledTabs()[0]?.activate();
  }

  private _onTabGroupElementResize(): void {
    const tabLabels = this.labels;
    tabLabels.forEach((tabLabel) => {
      ɵstateController(tabLabel)?.toggle(
        'has-divider',
        tabLabel === tabLabels[0] || tabLabel.offsetLeft === tabLabels[0].offsetLeft,
      );
    });

    this._hostStyles.set('--sbb-tab-group-width', `${this._tabGroupElement.clientWidth}px`);
  }

  private _handleKeyDown(evt: KeyboardEvent): void {
    const enabledTabs: SbbTabLabelElement[] = this._enabledTabs();

    if (
      !enabledTabs ||
      // don't trap nested handling
      ((evt.target as HTMLElement) !== this && (evt.target as HTMLElement).parentElement !== this)
    ) {
      return;
    }

    if (isArrowKeyPressed(evt)) {
      const current: number = enabledTabs.findIndex((t) => t.active);
      const nextIndex: number = getNextElementIndex(evt, current, enabledTabs.length);
      enabledTabs[nextIndex]?.activate();
      enabledTabs[nextIndex]?.focus();
      evt.preventDefault();
    }
  }

  /**
   * @internal
   */
  protected setTabContentHeight(contentHeight: number): void {
    this._hostStyles.set('--sbb-tab-content-height', `${contentHeight}px`);
  }

  protected override render(): TemplateResult {
    return html`
      <div
        class="sbb-tab-group"
        role="tablist"
        ${ref((el?: Element) => (this._tabGroupElement = el as HTMLElement))}
      >
        <slot name="tab-bar" @slotchange=${this._onLabelSlotChange}></slot>
      </div>
      ${
        !this.fixedHeight
          ? html`
              <div class="sbb-tab-group-content">
                <slot @slotchange=${this._onContentSlotChange}></slot>
              </div>
            `
          : html`<slot @slotchange=${this._onContentSlotChange}></slot>`
      }
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-tab-group': SbbTabGroupElement;
  }
}
