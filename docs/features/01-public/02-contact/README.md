# Contact & Enquiries

The public contact form and the staff inbox that receives it — the one way
someone with no account can reach the club.

**Routes:** public `/contact` · `/account/{executive,admin}/contact-submissions`
**Actions:** [`contact-actions.js`](../../../../app/_lib/actions/contact-actions.js) — 6 actions
**Data:** [`data/contact.js`](../../../../app/_lib/services/data/contact.js)
**Tables:** `contact_submissions`

---

## Capabilities

### Public

| Capability              | Implementation            |
| ----------------------- | ------------------------- |
| Submit the contact form | `submitContactFormAction` |

### Staff inbox

| Capability         | Implementation                       |
| ------------------ | ------------------------------------ |
| Change status      | `updateContactStatusAction`          |
| Mark read          | `markContactReadAction`              |
| Delete             | `deleteContactSubmissionAction`      |
| Bulk status change | `bulkUpdateContactStatusAction`      |
| Bulk delete        | `bulkDeleteContactSubmissionsAction` |

### Data layer

`getAllContactSubmissions`, `getNewContactSubmissions`,
`getContactSubmissionById`, `createContactSubmission`,
`updateContactSubmissionStatus`.

---

## How it works

```
public /contact  ──submitContactFormAction──>  contact_submissions
                          │                            │
                    rate limited                  staff inbox
                    + sanitized            /account/{executive,admin}/
                                              contact-submissions
                                                       │
                                        status · read · delete · bulk
```

### This is an unauthenticated write path

`submitContactFormAction` is reachable by anyone — no session, no account. That
makes it one of the few genuinely public write endpoints in the application, and
the reason it carries protections most actions do not:

- **Rate limited.** `contact-actions.js` is one of only two modules that call
  `rateLimit` (the other being verification-email resend). Without it the form
  is a spam funnel.
- **Sanitized.** Every field is cleaned before storage; submissions are rendered
  in a staff dashboard, so unsanitized input would be stored XSS aimed at
  administrators.

Treat both as load-bearing. See
[Server Actions](../../../architecture/server-actions.md#rate-limiting).

### FAQs live elsewhere

`data/contact.js` also exports `getFAQs` and `searchFAQs`, but those are
consumed by `discussion-actions.js` and surface in the help desk, not here.
See [Help Desk & Discussions](../../00-shared/02-discussions/README.md).

---

## Data model

| Table                 | Holds                                                        |
| --------------------- | ------------------------------------------------------------ |
| `contact_submissions` | Name, email, subject, message, status, read flag, timestamps |

---

## Access control

| Surface              | Who                     |
| -------------------- | ----------------------- |
| Submitting           | Anyone, unauthenticated |
| Reading and triaging | `executive`, `admin`    |

Submissions are exportable to CSV via `exportContactsAction` — see
[Administration](../../06-admin/02-administration/README.md).

---

## Constraints and limits

- The rate limiter is **in-process**: each serverless instance keeps its own
  window, so it mitigates bursts rather than enforcing a global quota. For a
  hard cap, back it with Redis.
- There is no CAPTCHA. The rate limit is the only automated-abuse control.
- No auto-reply is sent; a submitter gets no confirmation email.

---

## Extending it

1. New form field → migration, then `submitContactFormAction`, then the form and
   the inbox column. Sanitize it.
2. New status → update the check constraint and the inbox filter together.
3. Adding an auto-reply → use
   [`email-service.js`](../../../../app/_lib/services/email-service.js) rather
   than calling Nodemailer from the action.

---

## Related

| Document                                                            | Covers                      |
| ------------------------------------------------------------------- | --------------------------- |
| [Category index](../README.md)                                      | Content & events features   |
| [Feature Catalog](../../README.md)                                  | All features                |
| [Help Desk & Discussions](../../00-shared/02-discussions/README.md) | FAQs and internal tickets   |
| [Administration](../../06-admin/02-administration/README.md)        | Inbox access and CSV export |
