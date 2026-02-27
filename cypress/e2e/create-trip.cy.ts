describe("The Trip Page", () => {
  const testUser = {
    email: "test@example.com",
    password: "TestPassword123!",
    name: "Test User",
  };

  before(() => {
    cy.seedUser(testUser.email, testUser.password, testUser.name);
  });

  it("Successfully loads the trip page", () => {
    cy.loginProgrammatic(testUser.email, testUser.password);
    cy.visit("/trips");

    // verify we're authenticated
    cy.url().should("include", "/trips");
  });
});

describe("Create a Trip", () => {
  const testUser = {
    email: "test@example.com",
    password: "TestPassword123!",
    name: "Test User",
  };

  before(() => {
    cy.loginProgrammatic(testUser.email, testUser.password);
  });

  it("Successfully creates a trip", () => {
    const userId = cy.getUser().then((user) => user?.id);

    const trip = {
      userId: userId || "",
      name: "Test Trip",
      startDate: "2022-01-01",
      endDate: "2022-01-02",
      notes: "Test Notes",
      attendees: [],
    };
    cy.addTrip(
      trip.userId,
      trip.name,
      trip.startDate,
      trip.endDate,
      trip.notes,
      trip.attendees,
    );
    cy.get("div.trip-card").should("contain", trip.name);
  });
});
