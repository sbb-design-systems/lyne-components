The link components from Lyne provide the same functionality as a native `anchor (a)` element
enhanced with SBB Design, accepting its associated properties (`href`, `target`, `rel` and `download`).

```html
<sbb-link href="http://www.sbb.ch">Link text</sbb-link>
<sbb-block-link href="http://www.sbb.ch">Link text</sbb-block-link>
```

For every variant there is also a button version, equivalent to a native `button` element.

```html
<sbb-link-button>Link text</sbb-link-button>
<sbb-block-link-button>Link text</sbb-block-link-button>
```

Additionally, for every variant there is a static version that can be used inside another
interactive element (e.g. an `anchor (a)`).

```html
<sbb-link-static>Link text</sbb-link-static>
<sbb-block-link-static>Link text</sbb-block-link-static>
```

Block links can optionally display an icon, which can be provided via the `iconName` property
or via custom content using the `icon` slot.

```html
<sbb-block-link href="https://www.sbb.ch" icon-name="chevron-small-right-small">
  Help
</sbb-block-link>

<sbb-block-link
  href="https://www.sbb.ch"
  icon-name="chevron-small-left-small"
  icon-placement="start"
>
  Contact
</sbb-block-link>
```

## States

The component can be displayed in `disabled` state using the corresponding property.

```html
<sbb-link href="https://www.sbb.ch" disabled>Refunds</sbb-link>
```

## Style

Block links have three sizes (`xs`, `s` and `m`).

```html
<sbb-block-link href="https://www.sbb.ch" size="m">Refunds</sbb-block-link>
```

### Active state

To show a currently active link, the CSS class `sbb-active` can be placed on the `<sbb-block-link>`.
One possible use case would be to use it within the `<sbb-sidebar>`.

```html
<sbb-block-link class="sbb-active" accessibility-current="page">Refunds</sbb-block-link>
```

## CSS classes

As an alternative to the custom elements, the link design can be applied to a native
`<a>` or `<button>` element by using CSS classes. This can be useful whenever the
markup has to stay a native element.

The classes are part of the global styles, so they are available as soon as the theme
is imported.

```html
<p>Read our <a class="sbb-link" href="https://www.sbb.ch">terms and conditions</a>.</p>
<a class="sbb-block-link" href="https://www.sbb.ch">Link text</a>
<button class="sbb-block-link-m">Button text</button>
```

### Variants and sizes

The block link is available as a base class, which uses the size defined by the theme
(`s` in the standard theme, `xs` in the lean theme), and with an explicit size suffix.

| Variant     | Theme default    | Size `xs`           | Size `s`           | Size `m`           |
| ----------- | ---------------- | ------------------- | ------------------ | ------------------ |
| Inline link | `sbb-link`       | –                   | –                  | –                  |
| Block link  | `sbb-block-link` | `sbb-block-link-xs` | `sbb-block-link-s` | `sbb-block-link-m` |

### Modifiers

| Class                      | Equivalent property   | Description                                                                   |
| -------------------------- | --------------------- | ----------------------------------------------------------------------------- |
| `sbb-negative`             | `negative`            | Negative variant.                                                             |
| `sbb-active`               | –                     | Active state of a block link, see [Active state](#active-state).              |
| `sbb-disabled-interactive` | `disabledInteractive` | Disabled appearance, while the element stays focusable and dispatches events. |
| `sbb-hover`                | –                     | Forces the hover appearance, e.g. for documentation or testing purposes.      |

The disabled state is read from the native `disabled` attribute, so no extra class is needed.
As an alternative to the class, the `disabled-interactive` attribute can be used as well.

```html
<a class="sbb-block-link-m sbb-negative" href="https://www.sbb.ch">Link text</a>

<button class="sbb-link" disabled>Button text</button>

<a class="sbb-block-link sbb-active" href="https://www.sbb.ch" aria-current="page">Refunds</a>
```

Unlike the components, the icon of a block link is not resolved from a property. Place an
`<sbb-icon>` directly inside the element; its position is given by the DOM order and the
spacing between icon and text is applied automatically.

```html
<a class="sbb-block-link" href="https://www.sbb.ch">
  Help
  <sbb-icon name="chevron-small-right-small"></sbb-icon>
</a>
```

### Limitations

Compared to the components, the CSS classes only provide the styling. Keep the following
differences in mind:

- **Anchors cannot be disabled.** The `disabled` attribute only changes the appearance of an `<a>`,
  it remains clickable. Use a `<button>` or remove the `href` attribute instead.
- **Accessibility attributes are not managed.** `aria-disabled` has to be set manually for the
  disabled interactive state, as well as `aria-current` for the active state.
- **No icon property.** Icons have to be placed as child elements.

<!-- Auto Generated Below -->

## API Documentation

### class: `SbbBlockLinkButtonElement`, `sbb-block-link-button`

#### Properties

| Name                  | Attribute              | Privacy | Type                              | Default    | Description                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------- | ---------------------- | ------- | --------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `disabled`            | `disabled`             | public  | `boolean`                         | `false`    | Whether the component is disabled.                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `disabledInteractive` | `disabled-interactive` | public  | `boolean`                         | `false`    | Whether the button should be aria-disabled but stay interactive.                                                                                                                                                                                                                                                                                                                                                                                        |
| `form`                | `form`                 | public  | `HTMLFormElement \| null`         |            | The `<form>` element to associate the button with.                                                                                                                                                                                                                                                                                                                                                                                                      |
| `iconName`            | `icon-name`            | public  | `string`                          | `''`       | The icon name we want to use, choose from the small icon variants from the ui-icons category from here https://icons.app.sbb.ch.                                                                                                                                                                                                                                                                                                                        |
| `iconPlacement`       | `icon-placement`       | public  | `'start' \| 'end'`                | `'start'`  | Moves the icon to the end of the component if set to true.                                                                                                                                                                                                                                                                                                                                                                                              |
| `name`                | `name`                 | public  | `string`                          |            | Name of the form element. Will be read from name attribute.                                                                                                                                                                                                                                                                                                                                                                                             |
| `negative`            | `negative`             | public  | `boolean`                         | `false`    | Negative coloring variant flag.                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `size`                | `size`                 | public  | `'xs' \| 's' \| 'm' \| null`      | `null`     | Size variant, either xs (lean theme default), s (standard theme default) or m.                                                                                                                                                                                                                                                                                                                                                                          |
| `type`                | `type`                 | public  | `'button' \| 'reset' \| 'submit'` | `'button'` | The type attribute to use for the button.                                                                                                                                                                                                                                                                                                                                                                                                               |
| `validationMessage`   | -                      | public  | `string`                          |            | Returns the current error message, if available, which corresponds to the current validation state. Please note that only one message is returned at a time (e.g. if multiple validity states are invalid, only the chronologically first one is returned until it is fixed, at which point the next message might be returned, if it is still applicable). Also, a custom validity message (see below) has precedence over native validation messages. |
| `validity`            | -                      | public  | `ValidityState`                   |            | Returns the ValidityState object for this element.                                                                                                                                                                                                                                                                                                                                                                                                      |
| `value`               | `value`                | public  | `string`                          | `''`       | Value of the form element.                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `willValidate`        | -                      | public  | `boolean`                         |            | Returns true if this element will be validated when the form is submitted; false otherwise.                                                                                                                                                                                                                                                                                                                                                             |

#### Methods

| Name                | Privacy | Description                                                                                                                                                                                | Parameters        | Return    | Inherited From         |
| ------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------- | --------- | ---------------------- |
| `checkValidity`     | public  | Returns true if this element has no validity problems; false otherwise. Fires an invalid event at the element in the latter case.                                                          |                   | `boolean` | SbbFormAssociatedMixin |
| `reportValidity`    | public  | Returns true if this element has no validity problems; otherwise, returns false, fires an invalid event at the element, and (if the event isn't canceled) reports the problem to the user. |                   | `boolean` | SbbFormAssociatedMixin |
| `setCustomValidity` | public  | Sets the custom validity message for this element. Use the empty string to indicate that the element does not have a custom validity error.                                                | `message: string` | `void`    | SbbFormAssociatedMixin |

#### Events

| Name       | Type    | Description                                                                          | Inherited From         |
| ---------- | ------- | ------------------------------------------------------------------------------------ | ---------------------- |
| `validity` | `Event` | The validity event is dispatched whenever the validity state of the element changes. | SbbFormAssociatedMixin |

#### Slots

| Name   | Description                                                         |
| ------ | ------------------------------------------------------------------- |
|        | Use the unnamed slot to add content to the `sbb-block-link-button`. |
| `icon` | Slot used to display the icon, if one is set.                       |

### class: `SbbBlockLinkElement`, `sbb-block-link`

#### Properties

| Name                   | Attribute               | Privacy | Type                                                   | Default   | Description                                                                                                                      |
| ---------------------- | ----------------------- | ------- | ------------------------------------------------------ | --------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `accessibilityCurrent` | `accessibility-current` | public  | `string`                                               | `''`      | This will be forwarded as aria-current to the inner anchor element.                                                              |
| `accessibilityLabel`   | `accessibility-label`   | public  | `string`                                               | `''`      | This will be forwarded as aria-label to the inner anchor element.                                                                |
| `disabled`             | `disabled`              | public  | `boolean`                                              | `false`   | Whether the component is disabled.                                                                                               |
| `download`             | `download`              | public  | `boolean`                                              | `false`   | Whether the browser will show the download dialog on click.                                                                      |
| `href`                 | `href`                  | public  | `string`                                               | `''`      | The href value you want to link to.                                                                                              |
| `iconName`             | `icon-name`             | public  | `string`                                               | `''`      | The icon name we want to use, choose from the small icon variants from the ui-icons category from here https://icons.app.sbb.ch. |
| `iconPlacement`        | `icon-placement`        | public  | `'start' \| 'end'`                                     | `'start'` | Moves the icon to the end of the component if set to true.                                                                       |
| `negative`             | `negative`              | public  | `boolean`                                              | `false`   | Negative coloring variant flag.                                                                                                  |
| `rel`                  | `rel`                   | public  | `string`                                               | `''`      | The relationship of the linked URL as space-separated link types.                                                                |
| `size`                 | `size`                  | public  | `'xs' \| 's' \| 'm' \| null`                           | `null`    | Size variant, either xs (lean theme default), s (standard theme default) or m.                                                   |
| `target`               | `target`                | public  | `'_blank' \| '_self' \| '_parent' \| '_top' \| string` | `''`      | Where to display the linked URL.                                                                                                 |

#### Slots

| Name   | Description                                                  |
| ------ | ------------------------------------------------------------ |
|        | Use the unnamed slot to add content to the `sbb-block-link`. |
| `icon` | Slot used to display the icon, if one is set.                |

### class: `SbbBlockLinkStaticElement`, `sbb-block-link-static`

#### Properties

| Name            | Attribute        | Privacy | Type                         | Default   | Description                                                                                                                      |
| --------------- | ---------------- | ------- | ---------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `disabled`      | `disabled`       | public  | `boolean`                    | `false`   | Whether the component is disabled.                                                                                               |
| `iconName`      | `icon-name`      | public  | `string`                     | `''`      | The icon name we want to use, choose from the small icon variants from the ui-icons category from here https://icons.app.sbb.ch. |
| `iconPlacement` | `icon-placement` | public  | `'start' \| 'end'`           | `'start'` | Moves the icon to the end of the component if set to true.                                                                       |
| `negative`      | `negative`       | public  | `boolean`                    | `false`   | Negative coloring variant flag.                                                                                                  |
| `size`          | `size`           | public  | `'xs' \| 's' \| 'm' \| null` | `null`    | Size variant, either xs (lean theme default), s (standard theme default) or m.                                                   |

#### Slots

| Name   | Description                                                         |
| ------ | ------------------------------------------------------------------- |
|        | Use the unnamed slot to add content to the `sbb-block-link-static`. |
| `icon` | Slot used to display the icon, if one is set.                       |

### class: `SbbLinkButtonElement`, `sbb-link-button`

#### Properties

| Name                  | Attribute              | Privacy | Type                              | Default    | Description                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------- | ---------------------- | ------- | --------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `disabled`            | `disabled`             | public  | `boolean`                         | `false`    | Whether the component is disabled.                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `disabledInteractive` | `disabled-interactive` | public  | `boolean`                         | `false`    | Whether the button should be aria-disabled but stay interactive.                                                                                                                                                                                                                                                                                                                                                                                        |
| `form`                | `form`                 | public  | `HTMLFormElement \| null`         |            | The `<form>` element to associate the button with.                                                                                                                                                                                                                                                                                                                                                                                                      |
| `name`                | `name`                 | public  | `string`                          |            | Name of the form element. Will be read from name attribute.                                                                                                                                                                                                                                                                                                                                                                                             |
| `negative`            | `negative`             | public  | `boolean`                         | `false`    | Negative coloring variant flag.                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `type`                | `type`                 | public  | `'button' \| 'reset' \| 'submit'` | `'button'` | The type attribute to use for the button.                                                                                                                                                                                                                                                                                                                                                                                                               |
| `validationMessage`   | -                      | public  | `string`                          |            | Returns the current error message, if available, which corresponds to the current validation state. Please note that only one message is returned at a time (e.g. if multiple validity states are invalid, only the chronologically first one is returned until it is fixed, at which point the next message might be returned, if it is still applicable). Also, a custom validity message (see below) has precedence over native validation messages. |
| `validity`            | -                      | public  | `ValidityState`                   |            | Returns the ValidityState object for this element.                                                                                                                                                                                                                                                                                                                                                                                                      |
| `value`               | `value`                | public  | `string`                          | `''`       | Value of the form element.                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `willValidate`        | -                      | public  | `boolean`                         |            | Returns true if this element will be validated when the form is submitted; false otherwise.                                                                                                                                                                                                                                                                                                                                                             |

#### Methods

| Name                | Privacy | Description                                                                                                                                                                                | Parameters        | Return    | Inherited From         |
| ------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------- | --------- | ---------------------- |
| `checkValidity`     | public  | Returns true if this element has no validity problems; false otherwise. Fires an invalid event at the element in the latter case.                                                          |                   | `boolean` | SbbFormAssociatedMixin |
| `reportValidity`    | public  | Returns true if this element has no validity problems; otherwise, returns false, fires an invalid event at the element, and (if the event isn't canceled) reports the problem to the user. |                   | `boolean` | SbbFormAssociatedMixin |
| `setCustomValidity` | public  | Sets the custom validity message for this element. Use the empty string to indicate that the element does not have a custom validity error.                                                | `message: string` | `void`    | SbbFormAssociatedMixin |

#### Events

| Name       | Type    | Description                                                                          | Inherited From         |
| ---------- | ------- | ------------------------------------------------------------------------------------ | ---------------------- |
| `validity` | `Event` | The validity event is dispatched whenever the validity state of the element changes. | SbbFormAssociatedMixin |

#### Slots

| Name | Description                                                   |
| ---- | ------------------------------------------------------------- |
|      | Use the unnamed slot to add content to the `sbb-link-button`. |

### class: `SbbLinkElement`, `sbb-link`

#### Properties

| Name                   | Attribute               | Privacy | Type                                                   | Default | Description                                                         |
| ---------------------- | ----------------------- | ------- | ------------------------------------------------------ | ------- | ------------------------------------------------------------------- |
| `accessibilityCurrent` | `accessibility-current` | public  | `string`                                               | `''`    | This will be forwarded as aria-current to the inner anchor element. |
| `accessibilityLabel`   | `accessibility-label`   | public  | `string`                                               | `''`    | This will be forwarded as aria-label to the inner anchor element.   |
| `disabled`             | `disabled`              | public  | `boolean`                                              | `false` | Whether the component is disabled.                                  |
| `download`             | `download`              | public  | `boolean`                                              | `false` | Whether the browser will show the download dialog on click.         |
| `href`                 | `href`                  | public  | `string`                                               | `''`    | The href value you want to link to.                                 |
| `negative`             | `negative`              | public  | `boolean`                                              | `false` | Negative coloring variant flag.                                     |
| `rel`                  | `rel`                   | public  | `string`                                               | `''`    | The relationship of the linked URL as space-separated link types.   |
| `target`               | `target`                | public  | `'_blank' \| '_self' \| '_parent' \| '_top' \| string` | `''`    | Where to display the linked URL.                                    |

#### Slots

| Name | Description                                            |
| ---- | ------------------------------------------------------ |
|      | Use the unnamed slot to add content to the `sbb-link`. |

### class: `SbbLinkStaticElement`, `sbb-link-static`

#### Properties

| Name       | Attribute  | Privacy | Type      | Default | Description                        |
| ---------- | ---------- | ------- | --------- | ------- | ---------------------------------- |
| `disabled` | `disabled` | public  | `boolean` | `false` | Whether the component is disabled. |
| `negative` | `negative` | public  | `boolean` | `false` | Negative coloring variant flag.    |

#### Slots

| Name | Description                                                   |
| ---- | ------------------------------------------------------------- |
|      | Use the unnamed slot to add content to the `sbb-link-static`. |
