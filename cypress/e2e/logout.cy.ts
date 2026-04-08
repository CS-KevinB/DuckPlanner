describe("logout", () => {
  const testUser = {
    email: "test@example.com",
    password: "TestPassword123!",
    name: "Test User",
  };

  before(() => {
    cy.seedUser(testUser.email, testUser.password, testUser.name);
  });

  it("can log out", () => {
    cy.loginProgrammatic(testUser.email, testUser.password).then(() => {
      cy.visit("/trips");
    });
    cy.contains("Log Out").click();
    cy.url().should("include", "/");

    cy.go("back");
    cy.url().should("include", "/?redirect=%2Ftrips");
  });
});
