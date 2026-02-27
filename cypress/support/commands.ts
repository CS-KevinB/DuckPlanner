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

const authClient = createAuthClient({
  basePath: "/api/auth",
  trustedOrigins: ["http://localhost:3000", "http://localhost:3000/trips"],
});

declare global {
  namespace Cypress {
    interface Chainable {
      seedUser(email: string, password: string, name: string): Chainable<void>;
      loginProgrammatic(email: string, password: string): Chainable<void>;
      getUser(): Chainable<User | undefined>;
      addTrip(
        userId: string,
        name: string,
        startDate: string,
        endDate: string,
        notes: string,
        attendees: string[],
      ): Chainable<void>;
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

Cypress.Commands.add("getUser", () => {
  return authClient.useSession().data?.user;
});

Cypress.Commands.add(
  "addTrip",
  (userId, name, startDate, endDate, attendees, notes) => {
    cy.request({
      method: "POST",
      url: "http://localhost:3000/api/trips",
      body: {
        userId,
        name,
        startDate,
        endDate,
        notes,
        attendees,
      },
    });
  },
);

export {};
