/**
 * Site configuration — the ONE place to connect the website to your real business details.
 *
 * Rule of this site: nothing fake is shown to visitors. Any value left as an empty string ('')
 * is simply hidden (e.g. no phone number row, no WhatsApp button, no social icons).
 *
 * After editing, reload the page — no build step is needed.
 */
window.SITE_CONFIG = {
  // Short brand (page titles) and registered company name (copyright, consent text, structured data).
  brandName: 'Spectrum VLSI',
  legalName: 'Spectrum VLSI Pvt Ltd',

  // ---- Contact details (shown in the contact section + footer). Leave '' to hide. ----
  contactEmail: '',      // e.g. 'admissions@example.com'
  phone: '',             // e.g. '+91 00000 00000' — displayed exactly as written
  whatsappNumber: '',    // digits only, with country code, e.g. '910000000000' — enables WhatsApp buttons
  address: '',           // optional, e.g. 'City, State, India'

  // ---- Enquiry form delivery ----
  // Option A: set formEndpoint to a URL that accepts an HTTP POST of form data
  //           (a form-backend service such as Formspree/Getform/Web3Forms, or your own API).
  //           Success is only shown if that server responds with a 2xx status.
  // Option B: leave formEndpoint '' and set contactEmail — the form then opens the visitor's
  //           email app with the enquiry pre-filled, addressed to contactEmail.
  // If neither is set, the form tells the visitor it is not connected yet (it never pretends to send).
  formEndpoint: '',

  // ---- Social profiles. Leave '' to hide. ----
  social: {
    linkedin: '',
    youtube: '',
    instagram: ''
  }
};
