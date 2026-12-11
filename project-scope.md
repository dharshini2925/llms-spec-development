# LMS project scope

**Status:** Draft for stakeholder review  
**Source:** [LMSPrd.pdf](LMSPrd.pdf), 10 December 2026  
**Product owner:** To be assigned

Course names, prices, success targets and scope in the PRD are illustrative proposals. Confirm them with stakeholders before implementation.

## Objective

Deliver a responsive learning management system where visitors can discover courses and compare prices, learners can purchase access and track their progress, and administrators can manage courses, lessons and enrollments.

## Users and primary journey

- **Visitor:** Browse the catalog, inspect course details and register.
- **Learner:** Purchase a course, study lessons and track completion.
- **Administrator:** Publish and maintain courses, prices and lessons, and view enrollments.

The primary journey is catalog → course details and price → sign in or register → payment → enrollment → lessons → progress.

## In scope

| ID | Priority | Scope and acceptance criteria |
| --- | --- | --- |
| F01 | P0 | **Catalog:** Show published courses with name, price, short description and level; search by name and filter by level. Hide unpublished courses. |
| F02 | P0 | **Course details:** Show name, price, description, lesson outline and enrollment action, including currency and applicable tax information before payment. |
| F03 | P0 | **Accounts:** Register, sign in, sign out and request password reset. Email addresses are unique and reset links expire. |
| F04 | P0 | **Checkout and enrollment:** Integrate a selected payment provider. Grant access only after server-side confirmation; process duplicate confirmations without duplicate enrollments and show pending and failed states. |
| F05 | P0 | **Learning:** Allow enrolled learners to open authorized lessons, mark them complete, view progress and return to saved progress. |
| F06 | P0 | **Administration:** Allow authorized administrators to create, edit, publish and unpublish courses, set names and prices, organize lessons and view enrollments. Reject unauthorized changes. |
| F07 | P1 | **Learner dashboard:** Show enrolled courses, completion percentage and a link to resume learning. |
| F08 | P1 | **Operations:** Record payment and enrollment outcomes and provide a searchable enrollment list. |

## Out of scope

Live classes, instructor marketplace, subscriptions, reviews, native mobile apps, certificates, coupons and automated refunds.

## Account and dashboard requirements

[The sign-in specification](specs/signup.md) defines the current account and dashboard work. Sign-up supports Student, Faculty, and Admin. Student accounts activate immediately. Faculty and Admin requests require approval from a signed-in administrator before the account is created. Faculty manage the students they add and post assignments for their lecture courses. Administrators manage accounts and the course catalog. Course selections on these dashboards do not grant paid lesson access. Password reset remains part of F03 and is separate from this update.

## PDF chatbot

[The PDF chatbot specification](specs/pdf.md) adds a responsive, keyboard-accessible website chatbot. React sends questions to Spring Boot, which retrieves excerpts and page numbers from an MCP index of `LMSPrd.pdf`. Responses use only document excerpts. When no answer is found, display “Answer not found in the provided document.” Model-assisted passage selection is optional and uses backend-only credentials.

## Business rules

- Each enrollment links one learner to one course. Learners who already own a course see an access action instead of being charged again.
- Store prices in integer minor units with a currency code. Display the final amount and applicable taxes before payment; agree on refund and price-change policies before launch.
- Failed or canceled payments grant no access. Delayed payments remain pending until verified; process repeated payment notifications idempotently.
- Unpublishing removes a course from public discovery. Existing learners retain access unless an administrator explicitly revokes it under an agreed policy.

## Experience and quality requirements

- Support mobile, tablet and desktop, with no horizontal page scrolling at widths of 320 CSS pixels and above. Use consistent navigation, typography, controls and form feedback.
- Offer English, French and Japanese on the homepage. Default to English, update the interface without reloading, and remember the visitor's language choice.
- Provide actionable loading, empty, validation, payment failure and access-denied states.
- Support keyboard navigation, visible focus, descriptive labels and sufficient contrast. Target WCAG 2.2 AA, subject to accessibility review.
- Use HTTPS, salted password hashing, protected sessions, authentication rate limiting and role checks on protected endpoints. The payment provider handles payment data.
- Back up data, monitor errors and payment failures, and define recovery procedures before launch. Agree availability and recovery targets.
- Target a 75th-percentile page load under three seconds on a representative mobile connection, measured in staging and production. Optimize media and paginate lists.
- Collect only necessary personal data, define retention and deletion processes, and review applicable privacy obligations before launch.

## Technology and delivery

- **Frontend:** React single-page application with responsive components, client-side routing and API integration.
- **Backend:** The current application uses Java Spring Boot REST endpoints with authentication, role-based authorization and input validation.
- **Data:** Proposed persistent relational database for users, courses, lessons, enrollments, payments and progress; proposed secure object storage for media. Providers are to be determined.
- **Payment:** Select a provider for the target market; verify signed server-to-server events and reconcile payment status before granting access.
- **Deployment:** Separate development, staging and production environments, automated build and deployment, and secrets outside source code. Hosting is to be determined.

Suggested sequence: confirm requirements and designs; build catalog and accounts; integrate payments and enrollment; deliver learning and administration; test, reconcile and launch.

## Release acceptance

- Published course cards and detail pages show matching names, prices and currency across supported widths.
- A successful verified payment creates exactly one enrollment; failed, canceled or unverified payments grant no access.
- An enrolled learner can open and complete a lesson, sign out and later see saved progress.
- Visitors and learners cannot access admin functions or another learner's protected data.
- Core journeys work on mobile, tablet and desktop, including keyboard use, without horizontal page overflow at 320 CSS pixels.
- Deployment, backups, error monitoring and payment-event reconciliation are tested in staging.

## Proposed success measures

Subject to stakeholder validation:

- 90% of usability participants find a course and start checkout in under two minutes.
- 95% of successful payments create an enrollment without manual intervention.
- 90% of test users can resume a lesson.

Measure through usability sessions and payment and enrollment event logs.

## Dependencies, risks and open decisions

**Dependencies:** Approved course content and prices, a payment provider and merchant account, hosting, a privacy policy and a support process.

**Risks:** Delayed payment confirmations, unauthorized content access, inaccessible media and incomplete learning materials could block launch.

**Decisions needed:** Target audience and region; actual courses, prices and tax treatment; supported content formats; payment, refund and price-change policies; hosting and storage providers; privacy requirements; availability and recovery targets; launch date; and product owner.
