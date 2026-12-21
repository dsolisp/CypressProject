import BasePage from '../BasePage';
import { IframesLocators } from '../../locators/practice/iframes.locators';
import IframeHelper from '../../utils/iframe.helper';

/**
 * IframesPage — Gold Standard POM for /iframes.html (ADV-E3, ADV-E4).
 * Extends BasePage (1 level, Law 4). Zero assertions inside (Law 2).
 * All selectors live in IframesLocators (Law 1).
 */
export class IframesPage extends BasePage {
  constructor() {
    super();
    this.baseUrl = Cypress.env('practiceBaseUrl') as string;
  }

  // ── Navigation ──────────────────────────────────────────────────────
  openIframesPage() {
    return this.open('/iframes.html');
  }

  // ── ADV-E3: Simple iframe (contenteditable editor) ─────────────────

  getParentFrame() {
    return cy.get(IframesLocators.parentFrame);
  }

  /** Type text into the rich-text editor inside the parent frame. */
  typeInEditor(text: string) {
    IframeHelper.body(IframesLocators.parentFrame)
      .find(IframesLocators.editor)
      .click()
      .type(text);
    return this;
  }

  getEditor() {
    return IframeHelper.body(IframesLocators.parentFrame).find(
      IframesLocators.editor
    );
  }

  // ── ADV-E4: Nested iframes ──────────────────────────────────────────

  getOuterFrame() {
    return cy.get(IframesLocators.outerFrame);
  }

  /** Submit the inner form inside the nested iframes. */
  submitInnerForm(name: string, email: string) {
    IframeHelper.nestedBody(
      IframesLocators.outerFrame,
      IframesLocators.childFrame
    ).within(() => {
      // Cypress rejects cy.type('') — skip name when intentionally empty.
      if (name.length > 0) {
        cy.get(IframesLocators.innerName).type(name);
      }
      cy.get(IframesLocators.innerEmail).type(email);
      cy.get(IframesLocators.innerSubmit).click();
    });
    return this;
  }

  getInnerResult() {
    return IframeHelper.nestedBody(
      IframesLocators.outerFrame,
      IframesLocators.childFrame
    ).find(IframesLocators.innerResult);
  }
}

export default new IframesPage();
