import type { SbbElement } from '../base-elements/element.ts';

import { getElementPosition } from './position.ts';

/**
 * Places the overlay in the correct position.
 * @param dialog The reference to the dialog element.
 * @param originElement The reference to the element the dialog is attached to.
 * @param optionContainer The reference to the option panel.
 * @param container The element that has the position:fixed applied.
 * @param element The reference to the component.
 * @param position The allowed position of the overlay relative to the origin.
 * @deprecated The option panels are positioned with CSS anchor positioning by using
 * the `SbbOverlayPositionController`. Will be removed with the next major version.
 */
export function setOverlayPosition(
  dialog: HTMLElement,
  originElement: HTMLElement,
  optionContainer: HTMLElement,
  container: HTMLElement,
  element: SbbElement,
  position: 'auto' | 'above' | 'below' = 'auto',
): void {
  if (!dialog || !originElement) {
    return;
  }

  const originRect = originElement.getBoundingClientRect();

  // Set the width to match the trigger element
  element.style.setProperty('--sbb-options-panel-width', `${originElement.offsetWidth}px`);

  // Set the origin height and position
  element.style.setProperty('--sbb-options-panel-origin-height', `${originElement.offsetHeight}px`);
  element.style.setProperty('--sbb-options-panel-origin-position-x', `${originRect.left}px`);
  element.style.setProperty('--sbb-options-panel-origin-position-y', `${originRect.top}px`);

  // Calculate and set the position
  const panelPosition = getElementPosition(optionContainer, originElement, container, {
    forceBelow: position === 'below',
    forceAbove: position === 'above',
  });

  element.style.setProperty('--sbb-options-panel-position-x', `${panelPosition.left}px`);
  element.style.setProperty('--sbb-options-panel-position-y', `${panelPosition.top}px`);
  element.style.setProperty('--sbb-options-panel-max-height-calculated', panelPosition.maxHeight);
  const above = panelPosition.alignment.vertical === 'above';
  element['toggleState']?.('options-panel-position-above', above);
  element['toggleState']?.('options-panel-position-below', !above);
  originElement.setAttribute('data-options-panel-position', panelPosition.alignment.vertical);
}

/**
 * Syncs the option panel position states and the `data-options-panel-position` attribute
 * of the origin with the given overlay position.
 * @param element The reference to the component.
 * @param originElement The reference to the element the panel is attached to.
 * @param position The position of the overlay (e.g. `block-end`, `block-start`).
 * @internal
 */
export function syncOptionPanelPosition(
  element: SbbElement,
  originElement: HTMLElement | null | undefined,
  position: string,
): void {
  const above = /(^|\s)(block-start|top)\b/.test(position);
  element['toggleState']?.('options-panel-position-above', above);
  element['toggleState']?.('options-panel-position-below', !above);
  originElement?.setAttribute('data-options-panel-position', above ? 'above' : 'below');
}

/**
 * Returns the element to be used as CSS anchor for the given origin element.
 * As an ancestor of the overlay can't be used as anchor (e.g. the wrapper of the
 * `sbb-form-field` for the `sbb-select`), a dedicated anchor element is used if present.
 * @internal
 */
export function getOptionPanelAnchor(originElement: HTMLElement): HTMLElement {
  return (
    originElement.querySelector?.<HTMLElement>(":scope > [part~='overlay-anchor']") ?? originElement
  );
}
