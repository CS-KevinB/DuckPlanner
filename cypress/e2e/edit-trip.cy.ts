describe("Edit Trip", () => {
  const testUser = {
    email: "edittest@example.com",
    password: "TestPassword123!",
    name: "Edit Test User",
  };

  const originalTrip = {
    name: "Trip to Edit",
    startDate: "2025-06-10",
    endDate: "2025-06-20",
    notes: "Original notes",
  };

  const editedTrip = {
    name: "Trip to Edit",
    startDate: "2025-06-15",
    endDate: "2025-06-25",
    notes: "Edited notes",
  };

  before(() => {
    cy.seedUser(testUser.email, testUser.password, testUser.name);
  });

  beforeEach(() => {
    cy.loginProgrammatic(testUser.email, testUser.password).then((res) => {
      cy.visit("/trips");
    });
  });

  beforeEach(() => {
    cy.addTrip(originalTrip);
  });

  it("can edit a trip's name", () => {
    cy.get("[data-testid='edit-trip-trigger']").first().click();

    cy.get("[data-testid='trip-name-input']").clear().type(editedTrip.name);

    cy.get("[data-testid='trip-submit-button']").click();

    cy.contains(editedTrip.name).should("be.visible");
  });
});
