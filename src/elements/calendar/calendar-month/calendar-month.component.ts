import { html, type PropertyValues, type TemplateResult } from 'lit';
import { state } from 'lit/decorators.js';

import { SbbLanguageMixin } from '../../core.ts';
import type { SbbCalendarElement } from '../calendar/calendar.component.ts';
import { SbbCalendarCellBaseElement } from '../common/calendar-cell-base-element.ts';

/**
 * It displays a single month cell in the `sbb-calendar` months view.
 */
export class SbbCalendarMonthElement<T = Date> extends SbbLanguageMixin(
  SbbCalendarCellBaseElement,
)<T> {
  public static override readonly elementName: string = 'sbb-calendar-month';

  private static readonly _monthFormatRegex = /^\d{4}-(0[1-9]|1[0-2])$/;
  private _monthNamesLanguage = this.lang;
  private _monthShortNames: string[] = this.dateAdapter.getMonthNames('short', this.lang);
  private _monthLongNames: string[] = this.dateAdapter.getMonthNames('long', this.lang);
  private _monthValue: number | null = null;
  private _yearValue: number | null = null;

  /**
   * Value of the calendar-month element in ISO format (YYYY-MM).
   */
  @state()
  public set value(value: string | null) {
    if (!value || !SbbCalendarMonthElement._monthFormatRegex.test(value)) {
      return;
    }

    this._value = value;
    const splitDate = value.split('-');
    this._yearValue = Number(splitDate[0]);
    this._monthValue = Number(splitDate[1]);
    const isToday =
      this._yearValue === this.dateAdapter.getYear(this.dateAdapter.today()) &&
      this._monthValue === this.dateAdapter.getMonth(this.dateAdapter.today());
    this.toggleState('current', isToday);
    this._updateAriaLabel();
    const parent = this.getParent();
    if (parent) {
      this.setDisabledFilteredState(parent);
      this.setSelectedState(parent);
    }
  }
  public get value(): string | null {
    return this._value;
  }
  private _value: string | null = null;

  public constructor() {
    super();
    this.addEventListener('languagechange', () => this._updateMonthNames());
  }

  protected override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);
    this._updateMonthNames();
  }

  private _updateMonthNames(): void {
    if (this._monthNamesLanguage === this.lang) {
      return;
    }
    this._monthNamesLanguage = this.lang;
    this._monthShortNames = this.dateAdapter.getMonthNames('short', this.lang);
    this._monthLongNames = this.dateAdapter.getMonthNames('long', this.lang);
    this._updateAriaLabel();
  }

  private _updateAriaLabel(): void {
    if (this._monthValue !== null && this._yearValue !== null) {
      this.internals.ariaLabel = `${this._monthLongNames[this._monthValue - 1]} ${this._yearValue}`;
    }
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    this.tabIndex = -1;
  }

  protected override setSelectedState(parent: SbbCalendarElement<T>): void {
    const selected =
      !!this.value &&
      (parent.multiple
        ? ((parent.value as Date[])?.some(
            (date: Date) =>
              this._yearValue === this.dateAdapter.getYear(date) &&
              this._monthValue === this.dateAdapter.getMonth(date),
          ) ?? false)
        : !!parent.value &&
          this.dateAdapter.getYear(parent.value) === this._yearValue &&
          this.dateAdapter.getMonth(parent.value) === this._monthValue);
    this.toggleState('selected', selected);
    this.internals.ariaPressed = String(selected);
  }

  protected override setDisabledFilteredState(parent: SbbCalendarElement<T>): void {
    const isFilteredOut = !this._isActiveMonth(parent);
    const isOutOfRange = !this._isMonthInRange(parent.min, parent.max);
    this.disabled = isFilteredOut || isOutOfRange;
    this.internals.ariaDisabled = String(this.disabled);
    this.toggleState('crossed-out', isFilteredOut && !isOutOfRange);
  }

  // Implementation adapted from https://github.com/angular/components/blob/main/src/material/datepicker/year-view.ts#L366
  private _isActiveMonth(parent: SbbCalendarElement<T>): boolean {
    if (!parent.dateFilter || !this._yearValue || !this._monthValue) {
      return true;
    }

    const firstOfMonth = this.dateAdapter.createDate(this._yearValue, this._monthValue, 1)!;
    for (
      let date: T = firstOfMonth;
      this.dateAdapter.getMonth(date) == this._monthValue;
      date = this.dateAdapter.addCalendarDays(date, 1)
    ) {
      if (parent.dateFilter(date)) {
        return true;
      }
    }

    return false;
  }

  private _isMonthInRange(min: T | null, max: T | null): boolean {
    if ((!min && !max) || !this._yearValue || !this._monthValue) {
      return true;
    }

    const isBeforeMin: boolean =
      this.dateAdapter.isValid(min) &&
      (this._yearValue < this.dateAdapter.getYear(min!) ||
        (this._yearValue === this.dateAdapter.getYear(min!) &&
          this._monthValue < this.dateAdapter.getMonth(min!)));

    const isAfterMax: boolean =
      this.dateAdapter.isValid(max) &&
      (this._yearValue > this.dateAdapter.getYear(max!) ||
        (this._yearValue === this.dateAdapter.getYear(max!) &&
          this._monthValue > this.dateAdapter.getMonth(max!)));

    return !(isBeforeMin || isAfterMax);
  }

  protected override renderTemplate(): TemplateResult {
    return html`${this._monthShortNames[this._monthValue! - 1]}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-calendar-month': SbbCalendarMonthElement;
  }
}
