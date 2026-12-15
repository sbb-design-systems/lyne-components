/* @web/test-runner snapshot v1 */
export const snapshots = {};

snapshots["sbb-select renders DOM"] = 
`<sbb-select>
  <sbb-option
    tabindex="-1"
    value="1"
  >
    Option 1
  </sbb-option>
  <sbb-option
    tabindex="-1"
    value="2"
  >
    Option 2
  </sbb-option>
  <sbb-option
    tabindex="-1"
    value="3"
  >
    Option 3
  </sbb-option>
</sbb-select>
`;
/* end snapshot sbb-select renders DOM */

snapshots["sbb-select renders Shadow DOM"] = 
`<div
  aria-hidden="true"
  class="sbb-select__trigger"
>
</div>
<div
  class="sbb-option-panel__overlay-container sbb-popover-reset"
  part="overlay"
  popover="manual"
>
  <div
    class="sbb-option-panel__overlay sbb-scrollbar"
    role="listbox"
    tabindex="-1"
  >
    <slot>
    </slot>
  </div>
</div>
`;
/* end snapshot sbb-select renders Shadow DOM */

snapshots["sbb-select renders A11y tree Chrome"] = 
`<p>
  {
  "role": "generic",
  "name": "Fixture Container",
  "children": [
    {
      "role": "combobox",
      "name": "",
      "focusable": true,
      "hasPopup": "listbox",
      "required": false,
      "expanded": false
    },
    {
      "role": "generic",
      "name": "",
      "invalid": false
    }
  ]
}
</p>
`;
/* end snapshot sbb-select renders A11y tree Chrome */

snapshots["sbb-select renders multiple DOM"] = 
`<sbb-select multiple="">
  <sbb-option
    tabindex="-1"
    value="1"
  >
    Option 1
  </sbb-option>
  <sbb-option
    tabindex="-1"
    value="2"
  >
    Option 2
  </sbb-option>
  <sbb-option
    tabindex="-1"
    value="3"
  >
    Option 3
  </sbb-option>
</sbb-select>
`;
/* end snapshot sbb-select renders multiple DOM */

snapshots["sbb-select renders multiple Shadow DOM"] = 
`<div
  aria-hidden="true"
  class="sbb-select__trigger"
>
</div>
<div
  class="sbb-option-panel__overlay-container sbb-popover-reset"
  part="overlay"
  popover="manual"
>
  <div
    aria-multiselectable="true"
    class="sbb-option-panel__overlay sbb-scrollbar"
    role="listbox"
    tabindex="-1"
  >
    <slot>
    </slot>
  </div>
</div>
`;
/* end snapshot sbb-select renders multiple Shadow DOM */

snapshots["sbb-select renders multiple A11y tree Chrome"] = 
`<p>
  {
  "role": "generic",
  "name": "Fixture Container",
  "children": [
    {
      "role": "combobox",
      "name": "",
      "value": "Multiple selection possible",
      "focusable": true,
      "hasPopup": "listbox",
      "required": false,
      "expanded": false
    },
    {
      "role": "generic",
      "name": "",
      "invalid": false
    }
  ]
}
</p>
`;
/* end snapshot sbb-select renders multiple A11y tree Chrome */

