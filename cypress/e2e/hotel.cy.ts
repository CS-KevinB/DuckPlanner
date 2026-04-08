describe("Hotel Events", () => {
  const testUser = {
    email: "hoteltest@example.com",
    password: "TestPassword123!",
    name: "Hotel Test User",
  };

  const testTrip = {
    name: "Hotel Test Trip",
    startDate: "2025-06-10",
    endDate: "2025-06-20",
    notes: "Trip for hotel testing",
  };

  const hotelAddress = "123 Test Street, New York";
  const updatedAddress = "456 Updated Ave, Chicago";

  before(() => {
    cy.seedUser(testUser.email, testUser.password, testUser.name);
  });

  beforeEach(() => {
    cy.loginProgrammatic(testUser.email, testUser.password).then(() => {
      cy.visit("/trips");
    });
    cy.addTrip(testTrip);
    cy.contains(testTrip.name).first().click();
  });

  const addHotel = (address: string) => {
    cy.get("[data-testid='add-event-trigger']").first().click();
    cy.get("[data-testid='add-hotel-menu-item']").click();

    // Select check-in date (day 12) then click checkout trigger to close popover
    cy.get("[data-testid='hotel-checkin-trigger']").click();
    cy.get(".rdp-day_button").contains("12").first().click();
    cy.get("[data-testid='hotel-checkin-trigger']").click();

    // Clicking checkout trigger closes checkin popover and opens checkout popover
    cy.get("[data-testid='hotel-checkout-trigger']").click();
    cy.get(".rdp-day_button").contains("15").first().click();
    cy.get("[data-testid='hotel-checkout-trigger']").click();

    // Click address input to close the checkout popover
    cy.get("[data-testid='hotel-address-input']").click();
    cy.get("[data-testid='hotel-address-input']").type(address);

    cy.get("[data-testid='hotel-submit-button']").click();
  };

  it("can add a hotel", () => {
    addHotel(hotelAddress);
    cy.contains("Check-in").should("be.visible");
  });

  it("can edit a hotel", () => {
    cy.contains("Check-in").should("be.visible");

    cy.get("[data-testid='edit-hotel-trigger']").first().click();

    cy.get("[data-testid='hotel-address-input']").clear().type(updatedAddress);
    cy.get("[data-testid='hotel-submit-button']").click();
    cy.get("[data-testid='event-card-trigger']").first().click();

    cy.contains(updatedAddress).should("be.visible");
  });

  it("can delete a hotel", () => {
    cy.contains("Check-in").should("be.visible");

    cy.get("[data-testid='delete-hotel-trigger']").first().click();

    cy.contains("Check-in").should("not.exist");
  });
});
