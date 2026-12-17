/* Public Offer and Privacy Policy.
   Used in the app (/app#/offer, /app#/privacy) and on the public page /legal —
   the registration form links to it, so the documents are available without signing in. */
(function () {
"use strict";
const C = window.CONFIG || {};
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const contactLine = () => [C.phone && "phone / WhatsApp " + esc(C.phone), C.telegram && "Telegram @" + esc(C.telegram), C.email && "e-mail " + esc(C.email)].filter(Boolean).join(", ");
const executor = () => C.legal ? esc(C.legal) : "the team of the BolashaqMaman student project (individuals)";

window.LEGAL = {
  offer: {
    title: "Public Offer",
    updated: "9 December 2026",
    body: () => `
  <h3>1. General Provisions</h3>
  <p>1.1. This document is a public proposal (offer) by ${executor()} (hereinafter, the "Provider") to conclude an agreement for the provision of career guidance information and consulting services on the terms set out below.</p>
  <p>1.2. Submitting a request on the website and/or paying for a service constitutes acceptance of this offer. The agreement is deemed concluded from the moment of acceptance.</p>
  <p>1.3. If the Customer is under 18, the request is submitted or confirmed by their parent (legal representative), who is the party to the agreement.</p>
  <h3>2. Subject Matter</h3>
  <p>2.1. The Provider renders services according to the plan selected on the <a href="/app#/pricing">"Pricing"</a> page: Career Pack, a consultation with a mentor, or support with applying to universities abroad.</p>
  <p>2.2. The tests, the catalogue of professions and the information about universities on the website are provided free of charge and are for informational purposes only.</p>
  <h3>3. Price and Payment</h3>
  <p>3.1. The price of the services is shown on the "Pricing" page in tenge and applies as of the date of the request.</p>
  <p>3.2. Payment is made by transfer via Kaspi using the details the Provider sends after confirming the request.${C.kaspiPhone ? " Number for the transfer: " + esc(C.kaspiPhone) + "." : ""}</p>
  <h3>4. Service Delivery</h3>
  <p>4.1. After payment, the Provider agrees the date and time of the online consultation with the Customer within 3 business days.</p>
  <p>4.2. The personal report (for Career Pack) is sent via messenger within 3 business days after the consultation.</p>
  <h3>5. Refunds</h3>
  <p>5.1. The Customer may cancel the service before the consultation begins and receive a full refund.</p>
  <p>5.2. If the consultation did not meet the Customer's expectations, the Customer may request a refund within 7 days, and the Provider will refund the payment by the same method.</p>
  <h3>6. Liability</h3>
  <p>6.1. The Provider's recommendations are advisory in nature. The decision on choosing a profession and a university is made by the Customer. The Provider does not guarantee admission and is not a psychologist or a medical professional.</p>
  <p>6.2. Information on salaries, UNT scores and admission requirements is a guide based on open sources; current requirements are published by universities and the competent authorities.</p>
  <h3>7. Contacts</h3>
  <p>${contactLine() || "Contact details are listed in the website footer."}</p>`
  },
  privacy: {
    title: "Privacy Policy",
    updated: "17 December 2026",
    body: () => `
  <p>This Policy has been prepared in accordance with the Law of the Republic of Kazakhstan "On Personal Data and Their Protection" and describes what data the BolashaqMaman website collects and how it is used.</p>
  <h3>1. What data we collect</h3>
  <ul class="list"><li>At registration: name and e-mail. Your password is not stored in plain text — only its cryptographic hash, from which the password cannot be recovered.</li>
  <li>Account service data: date of registration and of last sign-in.</li>
  <li>Activity in the service: which sections and professions you open, which professions you compare and what you search for in the catalogue. This helps us understand which professions interest school students and improve the website.</li>
  <li>From the request form: name, phone number, grade or status, comment and interest code based on the test results (if the test has been completed).</li></ul>
  <h3>2. Test results and favourites</h3>
  <p>Your answers to the personality test and the career test, your interest code and your favourite professions are saved in your account, so they are available on any device and in "My profile". You can delete your results with the "Retake tests" button and remove professions from your favourites.</p>
  <h3>3. Cookies</h3>
  <p>The website uses one technical cookie — to keep you signed in for 7 days. There are no advertising cookies. The Contacts page includes a Google map: when it is shown, Google may use its own cookies under its own policy.</p>
  <h3>4. Why</h3>
  <p>To give you access to the service, contact you about your request, agree and provide the service, and improve the website based on statistics. We do not sell or transfer data to third parties for advertising.</p>
  <h3>5. Where and how long data is stored</h3>
  <p>Data is stored in a secure database on Cloudflare infrastructure, and only the project team has access to it. For analytics, a copy of this data (name, e-mail, activity in the service, requests) is sent to the project team's Google Sheet (a Google LLC service), which only the team can access. Your account is kept for as long as you use it or until you ask us to delete it; requests are kept for up to 12 months from the date of the request or until consent is withdrawn.</p>
  <h3>6. Minors</h3>
  <p>If you are under 18, registration and requests are confirmed by your parent (legal representative), who gives consent to the processing of data.</p>
  <h3>7. Your rights</h3>
  <p>You (or your parent) may at any time ask what data about you is stored, correct it, delete your account or withdraw consent — write to us: ${contactLine() || "contact details in the website footer"}. Requests are fulfilled within 10 business days.</p>`
  }
};
})();
