/* @web/test-runner snapshot v1 */
export const snapshots = {};

snapshots["sbb-seat-reservation-navigation-coach renders a navigation coach DOM"] = 
`<sbb-seat-reservation-navigation-coach>
</sbb-seat-reservation-navigation-coach>
`;
/* end snapshot sbb-seat-reservation-navigation-coach renders a navigation coach DOM */

snapshots["sbb-seat-reservation-navigation-coach renders a navigation coach Shadow DOM"] = 
`<div class="sbb-sr-navigation__item-coach">
  <button
    aria-describedby="nav-coach-service-descriptions-0"
    class="sbb-sr-navigation__ctrl-button"
    type="button"
  >
    <span class="sbb-sr-navigation--first-class">
    </span>
    <div class="sbb-sr-navigation__additional-information">
      <div
        aria-hidden="true"
        class="sbb-sr-navigation__item-coach-number"
      >
        85
      </div>
      <div
        aria-hidden="true"
        class="sbb-sr-navigation__item-coach-travelclass"
      >
        1
      </div>
    </div>
    <span
      class="sbb-screen-reader-only"
      id="nav-coach-service-descriptions-0"
    >
      <div>
        Navigate to coach 85 with First class compartment. 0 seats available. 0 available bicycle spaces.
      </div>
      <div>
        Available services: Bike area,Quiet zone.
      </div>
    </span>
  </button>
  <sbb-seat-reservation-navigation-services lang="en">
  </sbb-seat-reservation-navigation-services>
</div>
`;
/* end snapshot sbb-seat-reservation-navigation-coach renders a navigation coach Shadow DOM */

snapshots["sbb-seat-reservation-navigation-coach renders a navigation coach A11y tree Chrome"] = 
`<p>
  {
  "role": "generic",
  "name": "Fixture Container",
  "children": [
    {
      "ignored": true,
      "role": "none",
      "children": [
        {
          "role": "button",
          "name": "Navigate to coach 85 with First class compartment. 0 seats available. 0 available bicycle spaces. Available services: Bike area,Quiet zone.",
          "description": "Navigate to coach 85 with First class compartment. 0 seats available. 0 available bicycle spaces. Available services: Bike area,Quiet zone.",
          "invalid": false,
          "focusable": true,
          "describedby": "nav-coach-service-descriptions-0"
        },
        {
          "ignored": true,
          "role": "none",
          "children": [
            {
              "ignored": true,
              "role": "none",
              "children": [
                {
                  "ignored": true,
                  "role": "none",
                  "children": [
                    {
                      "role": "StaticText",
                      "name": "Available services:Bike area, Quiet zone"
                    }
                  ]
                },
                {
                  "ignored": true,
                  "role": "none",
                  "children": [
                    {
                      "ignored": true,
                      "role": "none",
                      "children": [
                        {
                          "ignored": true,
                          "role": "none"
                        }
                      ]
                    }
                  ]
                },
                {
                  "ignored": true,
                  "role": "none",
                  "children": [
                    {
                      "ignored": true,
                      "role": "none",
                      "children": [
                        {
                          "ignored": true,
                          "role": "none"
                        }
                      ]
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}
</p>
`;
/* end snapshot sbb-seat-reservation-navigation-coach renders a navigation coach A11y tree Chrome */

