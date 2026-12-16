# V38 — PWDS foundation and operational reporting

- Established `PWDS-STANDARD.md` as the project-wide standard for business discovery, design, development, quality assurance and handover.
- Added a source-level V37 audit that separates implemented functionality from unverified and unimplemented capabilities.
- Replaced the admin Reports placeholder with live calculations from saved event and quote records: enquiry pipeline, requested occasion counts, proposal decisions, response rate and sent/accepted proposal value.
- Clearly labels proposal value as quoted value, not collected revenue; explicitly discloses that visitor analytics, traffic sources, payments, expenses and profit are not measured by this release.
- Added responsive reporting layouts using the existing design direction.
- No database schema migration, destructive data operation, new external provider or payment claim was introduced.

## Verification status

- Source-level checks and server syntax checks are required for this release.
- A full Vite build and live browser/database/deployment tests remain outstanding because dependency installation did not complete in the preparation environment.
