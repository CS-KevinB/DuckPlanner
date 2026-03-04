describe("Trips", () => {
  const testUser = {
    email: "test@example.com",
    password: "TestPassword123!",
    name: "Test User",
  };

  const testTrip = {
    name: "Summer Vacation 2025",
    notes: "A wonderful summer trip",
  };

  before(() => {
    cy.seedUser(testUser.email, testUser.password, testUser.name);
  });

  beforeEach(() => {
    cy.loginProgrammatic(testUser.email, testUser.password);
    cy.visit("/trips");
  });

  it("can create a trip without an image", () => {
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

    // Verify the trip appears
    cy.contains(testTrip.name).should("be.visible");
  });

  it("can create a trip with an image", () => {
    cy.get("[data-testid='create-trip-button']").click();

    cy.get("[data-testid='trip-name-input']").type(testTrip.name);

    cy.get("[data-testid='trip-date-picker']").click();
    cy.get(".rdp-day_button").contains("10").first().click();
    cy.get(".rdp-day_button").contains("20").first().click();
    cy.get("[data-testid='trip-name-input']").click();

    // selectFile works even on hidden inputs when using { force: true }
    cy.get("[data-testid='trip-image-input']").selectFile(
      "cypress/fixtures/test-image.jpg",
      { force: true },
    );

    cy.get("[data-testid='trip-submit-button']").click();

    cy.contains(testTrip.name).should("be.visible");
  });

  it("shows a validation error when name is missing", () => {
    cy.get("[data-testid='create-trip-button']").click();

    // Skip name, just submit
    cy.get("[data-testid='trip-submit-button']").click();

    // Your FormMessage for name should appear
    cy.contains("Trip Name")
      .parent()
      .find("[data-slot='form-message']")
      .should("be.visible");
  });
});
