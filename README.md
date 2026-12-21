# Nocturne — software demos and offline tools

**Public repository:** [AUV300/nocturne-developer-portfolio](https://github.com/AUV300/nocturne-developer-portfolio). Published as a portfolio of self-directed demos; it does not include the main Nocturne bot, earning systems, operational databases, credentials, or private projects.

These are self-directed demos and prototypes. They are not client engagements, paid deployments, or evidence of employment. No customer data is included. This public repository is a portfolio copy; local Nocturne workbench files remain separate.

## Small-business FAQ chatbot demo

A loopback-only demo for fictional trades, hospitality and retail. It uses a local Ollama endpoint, includes simple safety guards, and does not collect or transmit customer enquiries. The included Python test file checks allergen and urgent-safety handling, prompt-injection blocking, and input validation. All four existing chatbot tests passed in the publication review.

## Quote calculator

A standalone HTML/JavaScript calculator template for service estimates, with optional GST display and print support. It does not store or send quote data. Its existing JavaScript check script passed in the publication review.

## Browser utilities

The workbench includes a one-page site builder and local file converter. The included check scripts cover responsive/escaped website output and CSV/JSON/text conversion behavior. These limited checks passed in the publication review; they are not accessibility certification or broad security guarantees.

## Fieldnote Work Queue — React, TypeScript, Node.js and PostgreSQL

A new full-stack demo for small-business digital operations: website maintenance, data processing and admin follow-ups. The React interface uses typed API requests; the Express API validates requests and implements CRUD; the PostgreSQL schema applies database constraints and an index. It is local-only and contains no customer data. It has no login or production deployment and must not be deployed as a public service as-is.

Publication review validation: **6 work-queue tests passed** across 3 test files; **4 chatbot tests passed**; the existing quote-calculator, file-converter, site-builder and restaurant-menu check scripts passed. The work-queue TypeScript check and production build also passed. PostgreSQL statements were exercised with PGlite, an embedded PostgreSQL-compatible engine; the API’s `pg` Pool connection to an external PostgreSQL server has not been smoke-tested because this workspace has no PostgreSQL server configured.

See `work-queue/README.md` for setup and limits.

## Review and setup

The publication review found no apparent credentials, personal contact details, customer records, or third-party asset files. `LICENSE` grants MIT rights only to the original source and test code in the four project folders; it does not license the documentation or sample data. Third-party dependencies remain under their own licenses. All names and businesses in demos are fictional. Do not present them as customers.
