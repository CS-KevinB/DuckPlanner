describe("Delete Trip", () => {
  const testUser = {
    email: "deletetest@example.com",
    password: "TestPassword123!",
    name: "Delete Test User",
  };

  const originalTrip = {
    name: "Trip to Delete",
    startDate: "2025-06-10",
    endDate: "2025-06-20",
    notes: "Original notes",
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

  it("can delete a trip", () => {
    cy.get("[data-testid='trip-menu-trigger']").first().click();
    cy.get("[data-testid='delete-trip-trigger']").click();

    cy.contains(originalTrip.name).should("not.exist");
  });
});
