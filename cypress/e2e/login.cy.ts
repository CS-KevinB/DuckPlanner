describe("The Login Page", () => {
  it("successfully loads", () => {
    cy.visit("/login");
  });
});

describe("Auth", () => {
  const testUser = {
    email: "test@example.com",
    password: "TestPassword123!",
    name: "Test User",
  };

  before(() => {
    cy.seedUser(testUser.email, testUser.password, testUser.name);
  });

  it("Can login with correct credentials", () => {
    cy.loginProgrammatic(testUser.email, testUser.password);

    // navigate to protected route
    cy.visit("/trips");

    // verify we're authenticated
    cy.url().should("include", "/trips");
  });
});
