# V43 — Customer Attraction & Conversion

## Public identity and customer journey
- Repositioned the public Maison Événement homepage as a website design and development studio.
- Added a conversion-led homepage explaining business outcomes, responsive design and the project process.
- Added an interactive industry showcase for retail, hospitality, education, professional services and property/hospitality.
- Added a public project enquiry form with input validation and a success/error state.
- Updated document metadata and account-facing introductory copy to match the digital-services direction.

## Lead intake and owner workflow
- Added a separate `websiteEnquiries` collection to persistent application state; existing event records are not repurposed or deleted.
- Added public rate-limited project enquiry intake with server-side validation.
- Added permission-protected owner endpoints to list leads and update lead status.
- Added a Website Leads area in the existing business studio, including lead status tracking and email reply shortcut.

## Preservation
- Existing event planning screens, authentication, role permissions, catalogue, inventory, quotations, messages, payment-readiness and analytics code paths remain in place.
- No existing database records are migrated, overwritten or deleted by this release. The new collection is additive to the existing JSONB state document.

## Validation boundary
- Production build and source checks are recorded separately in TESTING-V43.md. Browser, live database, real email delivery and physical-device tests require staging credentials and deployment.


## Portfolio clarification and analytics correction
- Confirmed the public purpose: Maison Événement showcases website concepts and capabilities that can be created for customers; it is not presented as a SaaS product or business platform for sale.
- Expanded the industry showcase to six concept categories: retail, restaurants, education, hotels, professional services and events.
- Kept the private owner workspace demonstration as an illustrative example of the management area that can accompany a customer's website, not as a product offering.
- Enabled anonymous analytics events for opening an interactive website concept and submitting a website project enquiry. Added separate dashboard counts and conversion rate for website-project enquiries, distinct from legacy event enquiries.
