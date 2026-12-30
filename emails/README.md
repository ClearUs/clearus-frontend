# ClearUs emails

Five emails for the backend to send. Each one covers the desktop and the mobile design.

- `templates/`: what to send. Use the `.html` file with the `.txt` file as its plain-text version.
- `preview/`: the emails filled with sample data. Images are inside each file, so open them anywhere. Not for sending.
- `build.mjs`: the source. Edit this, then run `node emails/build.mjs`. Do not edit the other two folders by hand.

## Before sending

- The templates use `{{ value }}`, `{% if %}` and `{% for %}`, written so Jinja2 and Django can both read them.
- **Keep HTML escaping on for the `.html` files.** Names and rejection reasons are typed by people. Django does this by default; Jinja2 needs `autoescape=True`. Turn it off for the `.txt` files.
- Images load from `https://www.clearus.tech/images/email/`, so deploy the site before sending.
- Every link must be a full `https://` address.

## Values

All emails: `school_name`, `school_domain`, `first_name`, `school_crest_url` (PNG or JPG; leave empty to show the ClearUs logo).

| Template | Suggested subject | Values |
| --- | --- | --- |
| `welcome` | Welcome to ClearUs, Chinedu | `email`, `set_password_url`, `expires_in` |
| `verification-code` | Your verification code | `code` (text, so a leading 0 is kept), `expires_in`, `request_time`, `request_device`, `request_location`, `reset_password_url` |
| `clearance-approved` | Library Clearance approved | `clearance`, `reference`, `reviewer_name`, `reviewer_role`, `approved_at`, `approved_count`, `total_count`, `next_clearance` (empty when none is left), `certificate_url` |
| `clearance-rejected` | Your Bursary Clearance was rejected | `clearance`, `reference`, `step`, `reviewer_name`, `reviewer_role`, `rejected_at`, `reason`, `fix_url` |
| `clearance-updates` | 3 updates on your Clearances | `update_count`, `updates`, `new_deadline` (empty when unchanged), `dashboard_url` |

Give `clearance` without the word "Clearance", such as `Library`.

Each item in `updates` has `clearance`, `text`, `status` (`approved`, `in_review`, `returned` or `needed`) and `is_last` (true on the last item, false on the rest).

`samples.mjs` has a full example of each.
