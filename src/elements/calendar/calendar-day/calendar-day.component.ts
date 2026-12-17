import { type CSSResultGroup, html, type TemplateResult, unsafeCSS } from 'lit';
import { property, state } from 'lit/decorators.js';

import { SbbLanguageMixin, SbbPropertyWatcherController } from '../../core.ts';
import type { SbbCalendarElement } from '../calendar/calendar.component.ts';
import { SbbCalendarCellBaseElement } from '../common/calendar-cell-base-element.ts';

import style from './calendar-day.scss?inline';

/**
 * It displays a single day cell in the `sbb-calendar` component.
 *
 * @slot - Use the unnamed slot to add some custom content to the day.
 */
export class SbbCalendarDayElement<T = Date> extends SbbLanguageMixin(
  SbbCalendarCellBaseElement,
)<T> {
  public static override readonly elementName: string = 'sbb-calendar-day';
  public static override styles: CSSResultGroup = [unsafeCSS(style)];

  @property()
  public override set slot(value: string) {
    super.slot = value;
    this.value = this.dateAdapter.deserialize(value);
  }
  public override get slot(): string {
    return super.slot;
  }

  /** Value of the calendar-day element. */
  @state()
  public set value(value: T | null) {
    const date = this.dateAdapter.getValidDateOrNull(this.dateAdapter.deserialize(value));
    if (date) {
      this._value = date;
      const isToday = this.dateAdapter.sameDate(date, this.dateAdapter.today());
      this.toggleState('current', isToday);
      this.internals.ariaCurrent = isToday ? 'date' : null;
      const parent = this.getParent();
      this.internals.ariaLabel = this.dateAdapter.getAccessibilityFormatDate(
        date,
        parent?.langOverride ?? this.lang,
      );
      if (parent) {
        this.setDisabledFilteredState(parent);
        this.setSelectedState(parent);
      }
    }
  }
  public get value(): T | null {
    return this._value;
  }
  private _value: T | null = null;

  public constructor() {
    super();
    this.addController(
      new SbbPropertyWatcherController(this, () => this.getParent(), {
        langOverride: (parent) => {
          this.setInheritedLanguage(parent.langOverride);
          this._updateAriaLabel();
        },
      }),
    );
  }

  protected override languageChanged(): void {
    this._updateAriaLabel();
  }

  private _updateAriaLabel(): void {
    if (this.value) {
      this.internals.ariaLabel = this.dateAdapter.getAccessibilityFormatDate(this.value, this.lang);
    }
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    this.tabIndex = -1;
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    // Release the calendar language when moved out of the calendar.
    if (!this.getParent()) {
      this.setInheritedLanguage(undefined);
      this._updateAriaLabel();
    }
  }

  /**
   * The component is used as the default day cell within the `sbb-calendar`,
   * or, if extra content is needed, it can be slotted.
   */
  protected override getParent(): SbbCalendarElement<T> | null {
    return (
      this.closest?.<SbbCalendarElement<T>>('sbb-calendar') ??
      (this.getRootNode?.() as ShadowRoot)?.host?.closest<SbbCalendarElement<T>>('sbb-calendar')
    );
  }

  protected override setSelectedState(parent: SbbCalendarElement<T>): void {
    const selected =
      this.dateAdapter.isValid(this.value) &&
      (parent.multiple
        ? (parent.value as Date[]).some((selDay) => this.dateAdapter.sameDate(this.value, selDay))
        : !!parent.value && this.dateAdapter.compareDate(this.value, parent.value) === 0);
    this.toggleState('selected', selected);
    this.internals.ariaPressed = String(selected);
  }

  protected override setDisabledFilteredState(parent: SbbCalendarElement<T>): void {
    const isFilteredOut = !this._isActiveDate(parent.dateFilter);
    const isOutOfRange = !this._isDayInRange(parent.min, parent.max);
    this.disabled = isFilteredOut || isOutOfRange;
    this.internals.ariaDisabled = String(this.disabled);
    this.toggleState('crossed-out', isFilteredOut && !isOutOfRange);
  }

  private _isActiveDate(dateFilter: ((date: T) => boolean) | null): boolean {
    return dateFilter && this.dateAdapter.isValid(this.value) ? dateFilter(this.value!) : true;
  }

  private _isDayInRange(min: T | null, max: T | null): boolean {
    if (!this.dateAdapter.isValid(this.value) || (!min && !max)) {
      return true;
    }
    return this.dateAdapter.sameDate(this.value, this.dateAdapter.clampDate(this.value, min, max));
  }

  private _handleSlotchange(e: Event): void {
    this.internals.ariaDescribedByElements = (e.target as HTMLSlotElement).assignedElements();
  }

  protected override renderTemplate(): TemplateResult {
    return html` <span class="sbb-calendar-day__value" aria-hidden="true">
        ${this.value ? this.dateAdapter.getDate(this.value) : ''}
      </span>
      <span class="sbb-calendar-day__extra">
        <slot @slotchange=${(event: Event) => this._handleSlotchange(event)}></slot>
      </span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-calendar-day': SbbCalendarDayElement;
  }
}
