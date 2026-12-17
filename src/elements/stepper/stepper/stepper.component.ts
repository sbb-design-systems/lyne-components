import { IntersectionController } from '@lit-labs/observers/intersection-controller.js';
import {
  type CSSResultGroup,
  html,
  type PropertyValues,
  type TemplateResult,
  unsafeCSS,
} from 'lit';
import { property } from 'lit/decorators.js';

import {
  customElementRegistryOf,
  forceType,
  getNextElementIndex,
  isArrowKeyPressed,
  NumberOrNull,
  SbbElement,
  type SbbHorizontalFrom,
  SbbHostStylesController,
  SbbMediaMatcherController,
  SbbMediaQueryBreakpointLargeAndAbove,
  SbbMediaQueryBreakpointSmallAndAbove,
  SbbMediaQueryBreakpointUltraAndAbove,
  SbbMediaQueryBreakpointZeroAndAbove,
} from '../../core.ts';
import type { SbbStepElement, SbbStepValidateEventDetails } from '../step/step.component.ts';

import style from './stepper.scss?inline';

const DEBOUNCE_TIME = 150;

const breakpointMap: Record<string, string> = {
  zero: SbbMediaQueryBreakpointZeroAndAbove,
  small: SbbMediaQueryBreakpointSmallAndAbove,
  large: SbbMediaQueryBreakpointLargeAndAbove,
  ultra: SbbMediaQueryBreakpointUltraAndAbove,
};

export class SbbStepChangeEvent extends Event {
  private readonly _selectedIndex: number | null;
  private readonly _previousIndex: number | null;
  private readonly _selectedStep: SbbStepElement | null;
  private readonly _previousStep: SbbStepElement | null;

  /** The index of the newly selected step. */
  public get selectedIndex(): number | null {
    return this._selectedIndex;
  }

  /** The index of the previously selected step. */
  public get previousIndex(): number | null {
    return this._previousIndex;
  }

  /** The newly selected step element. */
  public get selectedStep(): SbbStepElement | null {
    return this._selectedStep;
  }

  /** The previously selected step element. */
  public get previousStep(): SbbStepElement | null {
    return this._previousStep;
  }

  public constructor({
    selectedIndex,
    previousIndex,
    selectedStep,
    previousStep,
  }: Omit<SbbStepChangeEvent, keyof Event>) {
    super('stepchange', { bubbles: true, composed: true });
    this._selectedIndex = selectedIndex;
    this._previousIndex = previousIndex;
    this._selectedStep = selectedStep;
    this._previousStep = previousStep;
  }
}
/**
 * Provides a structured, step-by-step workflow for user interactions.
 * @slot - Provide a `sbb-expansion-panel-header` and a `sbb-expansion-panel-content` to the stepper.
 * @slot step-label - Use this slot to provide an `sbb-step-label`.
 * @slot step - Use this slot to provide an `sbb-step`.
 * @event {SbbStepChangeEvent} stepchange - Emits whenever a step was changed.
 */
export class SbbStepperElement extends SbbElement {
  public static override readonly elementName: string = 'sbb-stepper';
  public static override styles: CSSResultGroup = [unsafeCSS(style)];
  public static readonly events = {
    stepchange: 'stepchange',
  } as const;

  private _hostStyles = new SbbHostStylesController(this);

  /**
   * If the sbb-stepper is used in a sbb-dialog, the marker on the selected element will not appear,
   * because the calculations are done when the dialog is closed, so the marker has a width of 0;
   * the same happens for the stepper height.
   * We need to recalculate it when the element becomes visible.
   */
  private _observer = new IntersectionController(this, {
    target: null,
    callback: (entries) => {
      entries.forEach((e) => {
        if (e.intersectionRatio > 0) {
          this._setStepperHeight(this.selected);
          this._setMarkerSize();
        }
      });
    },
  });

  /** If set to true, only the current and previous labels can be clicked and selected. */
  @forceType()
  @property({ type: Boolean })
  public accessor linear: boolean = false;

  /** Overrides the behavior of `orientation` property. */
  @property({ attribute: 'horizontal-from', reflect: true })
  public set horizontalFrom(value: SbbHorizontalFrom | null) {
    this._horizontalFrom = value && breakpointMap[value] ? value : null;
    if (this._horizontalFrom && this._loaded) {
      this._checkOrientation();
    }
  }
  public get horizontalFrom(): SbbHorizontalFrom | null {
    return this._horizontalFrom;
  }
  private _horizontalFrom: SbbHorizontalFrom | null = null;

  /** Steps orientation, either horizontal or vertical. */
  @property({ reflect: true })
  public accessor orientation: 'horizontal' | 'vertical' = 'horizontal';

  /**
   * Size variant, either s (lean theme default) or m (standard theme default).
   */
  @property({ reflect: true }) public accessor size: 's' | 'm' | null = null;

  /** The currently selected step. */
  @property({ attribute: false })
  public set selected(step: SbbStepElement | null) {
    if (this._loaded) {
      this._select(step);
    }
    this._requestedSelected = step;
  }
  public get selected(): SbbStepElement | null {
    return this.querySelector?.<SbbStepElement>('sbb-step:state(selected)') ?? null;
  }
  private _requestedSelected: SbbStepElement | null = null;

  /** The currently selected step index. */
  @forceType(NumberOrNull)
  @property({ attribute: 'selected-index', type: Number })
  public set selectedIndex(index: number | null) {
    if (this._loaded && index !== null) {
      this._select(this.steps[index]);
    }
    this._requestedSelectedIndex = index;
  }
  public get selectedIndex(): number | null {
    return this.selected ? this.steps.indexOf(this.selected) : null;
  }
  private _requestedSelectedIndex: number | null = null;

  /** The steps of the stepper. */
  public get steps(): SbbStepElement[] {
    const steps: SbbStepElement[] = [];
    this.querySelectorAll?.('sbb-step').forEach((step) => {
      customElementRegistryOf(step).upgrade(step);
      steps.push(step);
    });
    return steps;
  }

  private get _enabledSteps(): SbbStepElement[] {
    return this.steps.filter((s) => {
      if (s.label) {
        customElementRegistryOf(s.label).upgrade(s.label);
        return !s.label.disabled;
      }
      return false;
    });
  }

  private _loaded: boolean = false;
  private _resizeObserverTimeout: ReturnType<typeof setTimeout> | null = null;
  private _mediaMatcher = new SbbMediaMatcherController(this, {});

  public constructor() {
    super();
    this.addEventListener?.('keydown', (e) => this._handleKeyDown(e));
    this.addEventListener?.('resizechange', (e: Event) => this._onSelectedStepResize(e));
  }

  /** Selects the next enabled step. If no available step is found, it simply exits. */
  public next(): void {
    if (this.selectedIndex !== null) {
      for (let i = this.selectedIndex + 1; i < this.steps.length; i++) {
        const step = this.steps[i];
        if (this._isSelectable(step)) {
          this._select(step);
          return;
        }
      }
    }
  }

  /** Selects the previous enabled step. If no available step is found, it simply exits. */
  public previous(): void {
    if (this.selectedIndex !== null) {
      for (let i = this.selectedIndex - 1; i >= 0; i--) {
        const step = this.steps[i];
        if (this._isSelectable(step)) {
          this._select(step);
          return;
        }
      }
    }
  }

  /** Resets the form in which the stepper is nested or every form of each step, if any. */
  public reset(): void {
    const closestForm = this.closest('form');
    if (closestForm) {
      closestForm.reset();
    } else {
      this.querySelectorAll('form').forEach((form) => form.reset());
    }
    this.selectedIndex = 0;
    // In case the focus is currently inside the stepper, we reset the focus to the first/selected step label.
    if (document.activeElement?.closest('sbb-stepper') === this) {
      this.selected?.label?.focus();
    }
  }

  private _isSelectable(step: SbbStepElement | null): step is SbbStepElement {
    if (step) {
      customElementRegistryOf(step).upgrade(step);
      if (step.label) {
        customElementRegistryOf(step.label).upgrade(step.label);
        if (!this.linear && step.label.disabled) {
          return false;
        }
      }
      return true;
    } else {
      return false;
    }
  }

  private _select(step: SbbStepElement | null): void {
    if (!step || step === this.selected) {
      return;
    }
    const currentIndex = this.selectedIndex;
    const currentStep = this.selected;
    const stepIndex = this.steps.indexOf(step);
    const validatePayload: SbbStepValidateEventDetails = {
      currentIndex,
      currentStep,
      nextIndex: stepIndex >= 0 ? stepIndex : null,
      nextStep: step,
    };

    if (this.selected && !this.selected['validate'](validatePayload)) {
      return;
    }

    currentStep?.['deselect']();
    step['select']();

    /** @internal only to provide double entry in docs. It is a public event! */
    this.dispatchEvent(
      new SbbStepChangeEvent({
        selectedIndex: this.selectedIndex,
        previousIndex: currentIndex,
        selectedStep: this.selected,
        previousStep: currentStep,
      }),
    );

    this._setMarkerSize();
    this._setStepperHeight(step);
    // Disabling the previously selected label can cause the browser to drop focus.
    const focusInsideStepper = document.activeElement?.closest('sbb-stepper') === this;
    this._configureLinearMode();
    if (focusInsideStepper) {
      this.selected?.label?.focus();
    }
  }

  private _setMarkerSize(): void {
    if (
      !this._loaded ||
      !this.selected ||
      this.selectedIndex === undefined ||
      !this.selected.label
    ) {
      return;
    }
    const offset =
      this.orientation === 'horizontal'
        ? this.selected.label.offsetLeft + this.selected.label.offsetWidth
        : this._calculateLabelOffsetTop();

    this._hostStyles.set('--sbb-stepper-marker-size', `${offset}px`);
  }

  /**
   * Sets the stepper height based on the height of the provided step.
   */
  private _setStepperHeight(step: SbbStepElement | null): void {
    if (step && step.shadowRoot) {
      const innerElement: SbbStepElement | null = step.shadowRoot.querySelector('.sbb-step');
      if (innerElement) {
        this._hostStyles.set('--sbb-stepper-content-height', `${innerElement.offsetHeight}px`);
      }
    }
  }

  private _calculateLabelOffsetTop(): number | undefined {
    if (this.selectedIndex === null) {
      return;
    }
    let offset = 0;
    for (const step of this.steps) {
      if (step === this.selected) {
        break;
      }
      offset = step.label!.offsetHeight + offset;
    }
    return (
      offset +
      this.selected!.label!.offsetHeight! +
      parseFloat(getComputedStyle(this).getPropertyValue('--sbb-spacing-fixed-6x')) *
        16 *
        this.selectedIndex
    );
  }

  private _onSelectedStepResize(e: Event): void {
    this._setStepperHeight(e.target as SbbStepElement);
  }

  private _configure(): void {
    this.steps.forEach((step, i, array) => {
      step['configure'](this._loaded);
      step.label?.configure(i + 1, array.length, this._loaded);
    });
    this._select(this.selected || this._enabledSteps[0]);
  }

  private _updateLabels(): void {
    this.steps.forEach((step) => {
      step.slot = this.orientation === 'horizontal' ? 'step' : 'step-label';
    });
  }

  private _checkOrientation(): void {
    if (this.horizontalFrom) {
      this.orientation = this._mediaMatcher.matches(breakpointMap[this.horizontalFrom])
        ? 'horizontal'
        : 'vertical';
      this._updateLabels();
    }
    // The timeout is needed to make sure that the marker takes the correct step-label size.
    setTimeout(() => this._setMarkerSize(), 0);
  }

  private _onStepperResize = (): void => {
    this._checkOrientation();
    this._setStepperHeight(this.selected);
    clearTimeout(this._resizeObserverTimeout!);
    this.internals.states.add('disable-animation');

    // Disable the animation when resizing to avoid strange transition effects.
    this._resizeObserverTimeout = setTimeout(
      () => this.internals.states.delete('disable-animation'),
      DEBOUNCE_TIME,
    );
  };

  private _configureLinearMode(): void {
    this.steps.forEach((step, index) => {
      if (!step.label) {
        return;
      }
      customElementRegistryOf(step.label).upgrade(step.label);

      step.label.disable(
        (this.linear && index > this.selectedIndex!) ||
          (!this.linear && step.label.matches(':state(user-disabled)')),
      );
    });
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener('resize', this._onStepperResize, {
      passive: true,
    });
    this.toggleState('disable-animation', !this._loaded);
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('resize', this._onStepperResize);
  }

  protected override firstUpdated(changedProperties: PropertyValues<this>): void {
    super.firstUpdated(changedProperties);
    this.updateComplete.then(() => {
      this._loaded = true;
      this._configure();

      if (this._requestedSelected && this.steps.indexOf(this._requestedSelected) !== -1) {
        this.selectedIndex = this.steps.indexOf(this._requestedSelected);
      } else if (this._requestedSelectedIndex) {
        this.selectedIndex = this._requestedSelectedIndex;
      } else {
        this.selectedIndex = 0;
      }

      this._observer.observe(this);
      this._checkOrientation();
      // Remove disable-animation state after component init
      setTimeout(() => this.internals.states.delete('disable-animation'), DEBOUNCE_TIME);
    });
  }

  protected override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);
    if (changedProperties.has('orientation') && !this.horizontalFrom) {
      this._updateLabels();
      this._setMarkerSize();
    }
    if (changedProperties.has('linear') && this._loaded) {
      this._configureLinearMode();
    }

    if (changedProperties.has('size')) {
      this._setMarkerSize();
    }
  }

  private _handleKeyDown(evt: KeyboardEvent): void {
    const enabledSteps: SbbStepElement[] = this._enabledSteps;

    if (
      !enabledSteps ||
      // don't trap nested handling
      ((evt.target as HTMLElement) !== this && (evt.target as HTMLElement).parentElement !== this)
    ) {
      return;
    }

    if (isArrowKeyPressed(evt)) {
      const current: number = enabledSteps.indexOf(this.selected!);
      const nextIndex: number = getNextElementIndex(evt, current, enabledSteps.length);
      this._select(enabledSteps[nextIndex]);
      evt.preventDefault();
    }
  }

  protected override render(): TemplateResult {
    return html`
      <div class="sbb-stepper__labels" role="tablist">
        <slot name="step-label" @slotchange=${this._configure}></slot>
      </div>
      <div class="sbb-stepper__steps">
        <slot name="step" @slotchange=${this._configure}></slot>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'sbb-stepper': SbbStepperElement;
  }
}
