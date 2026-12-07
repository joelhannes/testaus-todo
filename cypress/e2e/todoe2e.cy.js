describe('Tehtävän luonti', () => {
  beforeEach(() => {
    cy.visit('http://localhost:5173');
    cy.clearLocalStorage();
    /*tyhjennellään localstorage ja rakennetaan koko höskä yhen itin sisälle, 
    niin aikaisempi sivulle jäänyt sälä ei sotkeudu testien kanssa*/
    cy.reload();
  });
  const luoTehtava = (topic, description, priority, status) => {
    cy.get('#topic').type(topic);
    cy.get('#description').type(description);
    cy.get('#priority').select(priority);
    cy.get('#status').select(status);
    cy.get('#save-btn').click();
  };

  const tehtava = (topic) => cy.contains('.task', topic);

  it('luonti, päivitys, lajittelu, valmiiksi merkintä, poisto ja reload', () => {
    // 1. Luo kaksi tehtävää ja varmista näkyminen
    luoTehtava('Testaillaan', 'Perus e2e testi', 'medium', 'In progress');
    luoTehtava('Toinen tehtävä', 'Päivitetään tämä', 'low', 'To do');

    cy.get('.task').should('have.length', 2);
    cy.get('.task').eq(0).should('contain', 'Testaillaan');
    cy.get('.task').eq(1).should('contain', 'Toinen tehtävä');

    tehtava('Päivitellään toista tehtävää').contains('button', 'Edit').click();
    cy.get('#topic').clear().type('Päivitetty tehtävä');
    cy.get('#description').clear().type('Uusi kuvaus');
    cy.get('#priority').select('high');
    cy.get('#status').select('Blocked');
    cy.get('#save-btn').should('contain', 'Update Task').click();

    cy.get('.task').should('have.length', 2);
    cy.contains('Toinen tehtävä').should('not.exist');
    tehtava('Päivitetty tehtävä')
      .should('contain', 'Uusi kuvaus')
      .and('contain', 'High')
      .and('contain', 'Blocked');

    // 3. Lajittelu: high nousee ensimmäiseksi
    cy.get('.task').eq(0).should('contain', 'Päivitetty tehtävä');
    cy.get('.task').eq(1).should('contain', 'Testaillaan');

    // 4. Merkitse tehdyksi: valmis tippuu alimmaiseksi
    tehtava('Päivitetty tehtävä').contains('button', 'Complete').click();
    tehtava('Päivitetty tehtävä')
      .should('have.class', 'done')
      .and('contain', 'Done')
      .and('contain', 'Undo');
    cy.get('.task').eq(1).should('contain', 'Päivitetty tehtävä');

    // 5. Poista valmis tehtävä
    cy.on('window:confirm', () => true);
    tehtava('Päivitetty tehtävä').contains('button', 'Delete').click();
    cy.contains('Päivitetty tehtävä').should('not.exist');
    cy.get('.task').should('have.length', 1);

    // 6. Päivitä selain: jäljelle jäänyt tehtävä säilyy
    cy.reload();
    cy.get('.task').should('have.length', 1);
    tehtava('Testaillaan')
      .should('contain', 'Perus e2e testi')
      .and('contain', 'Medium')
      .and('contain', 'In progress');
    cy.contains('Päivitetty tehtävä').should('not.exist');
  });
});
