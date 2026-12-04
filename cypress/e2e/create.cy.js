describe('Tehtävän luonti', () => {
  beforeEach(() => {
    cy.visit('http://localhost:5173');
    cy.clearLocalStorage();
    cy.reload();
  });
  it('Uusi tehtävä', () => {
    cy.get('#topic').type('Testaillaan');
    cy.get('#description').type('Perus e2e testi');
    cy.get('#priority').select('medium');
    cy.get('#status').select('In progress');
    cy.get('#save-btn').click();
  });
});
