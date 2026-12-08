describe('Tehtävän luonti, e2e testit toimii!', () => {
  beforeEach(() => {
    cy.visit('http://localhost:5173');
    cy.clearLocalStorage();
    /*tyhjennellään localstorage ja rakennetaan koko höskä yhen itin sisälle, 
    niin aikaisempi sivulle jäänyt sälä ei sotkeudu testien kanssa*/
    cy.reload();
  });
  const luoTehtava = (topic, description, priority, status) => {
    //tiivis muuttuja, helppo käsitellä testeissä
    cy.get('#topic').type(topic);
    cy.get('#description').type(description);
    cy.get('#priority').select(priority);
    cy.get('#status').select(status);
    cy.get('#save-btn').click();
  };

  const tehtava = (topic) => cy.contains('.task', topic); //sama tämän muuttujan kanssa

  it('luodaan, päivitetään, lajitellaan, poistetaan ja ladataan sivu uudelleen, kaikki samassa paketissa', () => {
    //luodaan tehtävät ja varmistutaan näkyvyydestä
    luoTehtava('Testaillaan', 'Perus e2e testi', 'medium', 'In progress');
    luoTehtava('Toinen tehtävä', 'Päivitetään tämä', 'low', 'To do');

    cy.get('.task').should('have.length', 2);
    cy.get('.task').eq(0).should('contain', 'Testaillaan');
    cy.get('.task').eq(1).should('contain', 'Toinen tehtävä');
    cy.wait(4000);
    tehtava('Toinen tehtävä').contains('button', 'Edit').click();
    cy.get('#topic').clear().type('Päivitetty tehtävä');
    cy.get('#description').clear().type('Uusi kuvaus');
    cy.get('#priority').select('high');
    cy.get('#status').select('Blocked');
    cy.get('#save-btn').should('contain', 'Update Task').click();
    cy.wait(2000);
    cy.get('.task').should('have.length', 2);
    cy.contains('Toinen tehtävä').should('not.exist');
    tehtava('Päivitetty tehtävä')
      .should('contain', 'Uusi kuvaus')
      .and('contain', 'High')
      .and('contain', 'Blocked');

    // Tärkeempi nousee ensimmäiseksi
    cy.get('.task').eq(0).should('contain', 'Päivitetty tehtävä');
    cy.get('.task').eq(1).should('contain', 'Testaillaan');

    // Täällä puolestaan valmiiksi merkitty putoaa alas
    tehtava('Päivitetty tehtävä').contains('button', 'Complete').click();
    tehtava('Päivitetty tehtävä')
      .should('have.class', 'done')
      .and('contain', 'Done')
      .and('contain', 'Undo');
    cy.get('.task').eq(1).should('contain', 'Päivitetty tehtävä');
    cy.wait(5000);
    // Päivitetyn tehtävän poisto
    cy.on('window:confirm', () => true);
    tehtava('Päivitetty tehtävä').contains('button', 'Delete').click();
    cy.contains('Päivitetty tehtävä').should('not.exist');
    cy.get('.task').should('have.length', 1);

    // Päivityksenkin jälkeen eka taski näkyy edelleen
    cy.reload();
    cy.get('.task').should('have.length', 1);
    tehtava('Testaillaan')
      .should('contain', 'Perus e2e testi')
      .and('contain', 'Medium')
      .and('contain', 'In progress');
  });
});
