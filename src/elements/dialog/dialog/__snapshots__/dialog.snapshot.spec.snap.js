/* @web/test-runner snapshot v1 */
export const snapshots = {};

snapshots["sbb-dialog renders an open dialog DOM"] = 
`<sbb-dialog
  backdrop="opaque"
  popover="manual"
>
  <sbb-dialog-title
    level="2"
    visual-level="4"
  >
    Title
  </sbb-dialog-title>
  <sbb-dialog-content class="sbb-scrollbar">
    Content
  </sbb-dialog-content>
</sbb-dialog>
`;
/* end snapshot sbb-dialog renders an open dialog DOM */

snapshots["sbb-dialog renders an open dialog Shadow DOM"] = 
`<slot>
</slot>
`;
/* end snapshot sbb-dialog renders an open dialog Shadow DOM */

snapshots["sbb-dialog renders an open dialog with close button negative DOM"] = 
`<sbb-dialog
  backdrop="opaque"
  negative=""
  popover="manual"
>
  <sbb-dialog-title
    level="2"
    negative=""
    visual-level="4"
  >
    Title
  </sbb-dialog-title>
  <sbb-dialog-close-button
    negative=""
    size="s"
    tabindex="0"
  >
  </sbb-dialog-close-button>
  <sbb-dialog-content class="sbb-scrollbar-negative">
    Content
  </sbb-dialog-content>
</sbb-dialog>
`;
/* end snapshot sbb-dialog renders an open dialog with close button negative DOM */

snapshots["sbb-dialog renders an open dialog with close button negative Shadow DOM"] = 
`<slot>
</slot>
`;
/* end snapshot sbb-dialog renders an open dialog with close button negative Shadow DOM */

snapshots["sbb-dialog renders an open dialog A11y tree Chrome"] = 
`<p>
  {
  "role": "generic",
  "name": "Fixture Container",
  "children": [
    {
      "role": "dialog",
      "name": "",
      "modal": false
    }
  ]
}
</p>
`;
/* end snapshot sbb-dialog renders an open dialog A11y tree Chrome */

snapshots["sbb-dialog renders an open dialog with close button negative A11y tree Chrome"] = 
`<p>
  {
  "role": "generic",
  "name": "Fixture Container",
  "children": [
    {
      "role": "dialog",
      "name": "",
      "modal": false
    }
  ]
}
</p>
`;
/* end snapshot sbb-dialog renders an open dialog with close button negative A11y tree Chrome */

