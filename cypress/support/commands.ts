/// <reference types="cypress" />
// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
//
// declare global {
//   namespace Cypress {
//     interface Chainable {
//       login(email: string, password: string): Chainable<void>
//       drag(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       dismiss(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       visit(originalFn: CommandOriginalFn, url: string, options: Partial<VisitOptions>): Chainable<Element>
//     }
//   }
// }

// cypress/support/commands.ts
import { User } from "better-auth";
import { createAuthClient } from "better-auth/react";

interface Trip {
  name: string;
  notes: string;
  startDate: string;
  endDate: string;
}

const authClient = createAuthClient({
  basePath: "/api/auth",
  trustedOrigins: ["http://localhost:3000", "http://localhost:3000/trips"],
});

declare global {
  namespace Cypress {
    interface Chainable {
      seedUser(email: string, password: string, name: string): Chainable<void>;
      loginProgrammatic(email: string, password: string): Chainable<void>;
      addTrip(testTrip: Trip): Chainable<void>;
    }
  }
}

Cypress.Commands.add("seedUser", (email, password, name) => {
  cy.request({
    method: "POST",
    url: "http://localhost:3000/api/auth/sign-up/email",
    body: { email, password, name },
    failOnStatusCode: false,
  });
});

Cypress.Commands.add("loginProgrammatic", (email, password) => {
  cy.visit("/login");
  cy.request({
    method: "POST",
    url: "http://localhost:3000/api/auth/sign-in/email",
    body: { email, password },
  }).then((response) => {
    // BetterAuth sets cookies automatically
    // You might need to manually set cookies depending on your setup
    if (response.body.session) {
      cy.setCookie("better-auth.session_token", response.body.session.token);
    }
  });
});

Cypress.Commands.add("addTrip", (testTrip: Trip) => {
  cy.get("[data-testid='create-trip-button']").click();

  // Fill trip name
  cy.get("[data-testid='trip-name-input']").type(testTrip.name);

  // Open the calendar popover
  cy.get("[data-testid='trip-date-picker']").click();

  // Select a start date and end date by clicking day cells
  // The calendar renders day buttons with the date as their text content
  // Click two separate days to form a range
  cy.get(".rdp-day_button").contains("10").first().click();
  cy.get(".rdp-day_button").contains("20").first().click();

  // Close the popover by clicking outside or pressing Escape
  cy.get("[data-testid='trip-name-input']").click();

  // Fill notes
  cy.get("[data-testid='trip-notes-input']").type(testTrip.notes);

  // Submit
  cy.get("[data-testid='trip-submit-button']").click();
});

export {};
