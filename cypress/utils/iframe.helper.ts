/**
 * IframeHelper — enter same-origin iframe documents for Cypress commands.
 *
 * Cypress `.within()` scopes to the <iframe> element itself, not its
 * contentDocument. Use this helper before querying elements inside a frame.
 */
function wrapFrameBody(
  frameSelector: string
): Cypress.Chainable<JQuery<HTMLElement>> {
  return cy
    .get(frameSelector)
    .its('0.contentDocument.body')
    .should('not.be.empty')
    .then((body) => cy.wrap(body as unknown as JQuery<HTMLElement>));
}

export const IframeHelper = {
  /** Body of a same-origin iframe, ready for further Cypress queries. */
  body(frameSelector: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return wrapFrameBody(frameSelector);
  },

  /**
   * Body of a nested same-origin iframe (outer → child).
   * `childSelector` is resolved inside the outer frame's document.
   */
  nestedBody(
    outerFrameSelector: string,
    childFrameSelector: string
  ): Cypress.Chainable<JQuery<HTMLElement>> {
    return wrapFrameBody(outerFrameSelector)
      .find(childFrameSelector)
      .its('0.contentDocument.body')
      .should('not.be.empty')
      .then((body) => cy.wrap(body as unknown as JQuery<HTMLElement>));
  },
};

export default IframeHelper;
