/**
 * Builds the ClearUs emails. Run from the project root: node emails/build.mjs
 *
 *   emails/templates/  what the backend sends: an HTML and a plain-text file per email
 *   emails/preview/    the same HTML filled with sample data, to open in a browser
 *
 * Email apps need tables, inline styles and PNG or JPG images, so this markup
 * does not follow the rest of the project.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fill } from './fill.mjs';
import { SAMPLES } from './samples.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = 'https://clearus.tech';
// The www address, because clearus.tech redirects to it and some email apps do not follow image redirects.
const IMAGES = 'https://www.clearus.tech/images/email';

const INTER = "font-family:Inter,'Helvetica Neue',Arial,sans-serif;";
const JAKARTA = "font-family:'Plus Jakarta Sans','Helvetica Neue',Arial,sans-serif;";
const TABLE = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';
const SMALL = `${INTER}font-size:12px;line-height:16px;font-weight:600;`;
const REASON = 'You are receiving this email because you have a ClearUs account at {{ school_name }}.';

/* ─── Pieces ─── */

const spacer = (height, className = '') =>
  `<table ${TABLE} width="100%"><tr><td${className && ` class="${className}"`} height="${height}" style="height:${height}px;font-size:0;line-height:0;">&nbsp;</td></tr></table>`;

const image = (name, width, height, { alt = '', style = '', className = '' } = {}) =>
  `<img${className && ` class="${className}"`} src="${IMAGES}/${name}" width="${width}" height="${height}" alt="${alt}" style="display:block;border:0;width:${width}px;height:${height}px;${style}">`;

const crest = (size, className = '') =>
  `<img${className && ` class="${className}"`} src="{% if school_crest_url %}{{ school_crest_url }}{% else %}${IMAGES}/logo.png{% endif %}" width="${size}" alt="" style="display:block;border:0;width:${size}px;height:auto;">`;

const section = (content, { style = '', className = 'pad gap' } = {}) => `
      <tr>
        <td class="${className}" style="padding:32px;${style}">${content}
        </td>
      </tr>`;

/** Every stacked block in a section is 20px apart. */
const stack = (...blocks) => blocks.filter(Boolean).join(`\n          ${spacer(20)}\n          `);

const title = (text, icon) =>
  `<h1 class="${icon ? icon.className : 'title'}" style="margin:0;${JAKARTA}font-size:24px;line-height:32px;font-weight:700;color:#13241A;">${text}${icon ? icon.html : ''}</h1>`;

const intro = (text, { maxWidth = '', gap = '' } = {}) =>
  `${spacer(10, gap)}\n          <p class="intro" style="margin:0;${maxWidth}${INTER}font-size:16px;line-height:24px;color:#33463A;">${text}</p>`;

/** Keeps the round status icon beside the last word of a title, wherever it wraps. */
const titleIcon = (name) =>
  `<img class="title-icon" src="${IMAGES}/${name}.png" width="32" height="32" alt="" style="border:0;width:32px;height:32px;margin-left:10px;vertical-align:top;">`;

const banner = (name, alt) => `
      <tr>
        <td class="gap-white" style="font-size:0;line-height:0;">
          <img class="desktop" src="${IMAGES}/${name}.jpg" width="600" alt="${alt}" style="display:block;border:0;width:100%;height:auto;">
          <!--[if !mso]><!--><img class="mobile" src="${IMAGES}/${name}-mobile.jpg" width="375" alt="${alt}" style="display:none;border:0;width:100%;height:auto;max-height:0;"><!--<![endif]-->
        </td>
      </tr>`;

const row = (label, value, { last, color = '#13241A' } = {}) => {
  const line = last ? '' : 'border-bottom:1px solid #E2EBE5;';
  return `
            <tr>
              <td class="row-label" width="150" style="width:150px;padding:14px 16px 14px 20px;${line}${SMALL}color:#5E7165;">${label}</td>
              <td class="row-value" style="padding:14px 20px 14px 0;${line}${INTER}font-size:14px;line-height:22px;font-weight:500;color:${color};word-break:break-word;">${value}</td>
            </tr>`;
};

const details = (...rows) =>
  `<table ${TABLE} width="100%" style="border-collapse:separate;background-color:#F7FBF8;border:1px solid #E2EBE5;border-radius:12px;">${rows.join('')}
          </table>`;

const badge = (text, color, background, border = '') =>
  `<span style="display:inline-block;padding:4px 10px;${border}border-radius:999px;background-color:${background};${SMALL}color:${color};white-space:nowrap;vertical-align:top;">${text}</span>`;

const notice = (icon, text, { background = '#F0FDF4', border = '#BBF7D0' } = {}) =>
  `<table ${TABLE} width="100%" style="border-collapse:separate;background-color:${background};border:1px solid ${border};border-radius:12px;">
            <tr>
              <td width="20" valign="top" style="width:20px;padding:14px 12px 14px 16px;">${image(`${icon}.png`, 20, 20)}</td>
              <td valign="top" style="padding:14px 16px 14px 0;${INTER}font-size:14px;line-height:22px;color:#33463A;">${text}</td>
            </tr>
          </table>`;

const button = (text, href) =>
  `<table ${TABLE} class="button">
            <tr>
              <td align="center" style="border-radius:12px;background-color:#15803D;">
                <a href="${href}" style="display:block;padding:14px 32px;border-radius:12px;${INTER}font-size:14px;line-height:20px;font-weight:600;color:#FFFFFF;text-decoration:none;">${text}</a>
              </td>
            </tr>
          </table>`;

const smallPrint = (text) => `<p style="margin:0;${INTER}font-size:13px;line-height:20px;color:#5E7165;">${text}</p>`;

const schoolHeader = `
      <tr>
        <td class="header" style="padding:20px 32px;border-bottom:1px solid #E2EBE5;">
          <table ${TABLE} width="100%">
            <tr>
              <td width="36" valign="middle" style="width:36px;padding-right:12px;">${crest(36)}</td>
              <td valign="middle">
                <p style="margin:0;${INTER}font-size:14px;line-height:22px;font-weight:500;color:#13241A;">{{ school_name }}</p>
                <p style="margin:2px 0 0;${SMALL}color:#15803D;"><a href="https://{{ school_domain }}" style="color:#15803D;text-decoration:none;">{{ school_domain }}</a></p>
              </td>
            </tr>
          </table>
        </td>
      </tr>`;

const clearUsHeader = `
      <tr>
        <td class="header" style="padding:20px 32px;border-bottom:1px solid #E2EBE5;">
          <table ${TABLE}>
            <tr>
              <td width="40" style="width:40px;padding-right:8px;">${image('logo.png', 40, 40)}</td>
              <td valign="middle">
                <p style="margin:0;${JAKARTA}font-size:16px;line-height:16px;font-weight:700;color:#13241A;">Clear<span style="color:#16A34A;">Us</span></p>
                <p style="margin:5px 0 0;${INTER}font-size:8px;line-height:8px;font-weight:500;letter-spacing:-0.16px;color:#8A9A90;">Academic Network</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>`;

const footerLink = (text, href) => `<a href="${href}" style="color:#15803D;text-decoration:none;">${text}</a>`;

const footer = `
      <tr>
        <td class="footer" style="padding:24px 32px;border-top:1px solid #E2EBE5;border-radius:0 0 16px 16px;background-color:#F7FBF8;">
          <table ${TABLE}>
            <tr>
              <td width="28" style="width:28px;padding-right:8px;">${image('mark.png', 28, 28)}</td>
              <td valign="middle" style="${JAKARTA}font-size:16px;line-height:24px;font-weight:700;color:#13241A;">Clear<span style="color:#15803D;">Us</span></td>
            </tr>
          </table>
          <p style="margin:12px 0 0;${SMALL}color:#5E7165;">${REASON}</p>
          <table ${TABLE}>
            <tr>
              <td style="padding:12px 16px 0 0;${SMALL}">${footerLink('Privacy', `${SITE}/privacy`)}</td>
              <td style="padding:12px 16px 0 0;${SMALL}">${footerLink('Terms', `${SITE}/terms`)}</td>
              <td style="padding:12px 0 0;${SMALL}">${footerLink('Contact support', 'mailto:support@clearus.tech')}</td>
            </tr>
          </table>
          <p style="margin:12px 0 0;${SMALL}color:#8A9A90;">© 2026 ClearUs Digital Infrastructure Limited</p>
        </td>
      </tr>`;

const STYLES = `
    body { margin: 0; padding: 0; width: 100%; background-color: #FFFFFF; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table { border-spacing: 0; }
    @media only screen and (max-width: 599px) {
      .card { border: 1px solid #E2EBE5 !important; border-radius: 16px !important; }
      .gap { padding-top: 33px !important; }
      .gap-white { padding-top: 1px !important; }
      .footer { padding: 25px 24px 24px !important; }
      .desktop { display: none !important; }
      .mobile { display: block !important; max-height: none !important; }
      .title { font-size: 18px !important; line-height: 18px !important; }
      .title-approved { font-size: 18px !important; line-height: 25px !important; }
      .title-rejected { font-size: 18px !important; line-height: 27px !important; }
      .title-approved .title-icon { width: 25px !important; height: 25px !important; }
      .title-rejected .title-icon { width: 20px !important; height: 20px !important; margin-top: 5px !important; }
      .gap-rejected { height: 9px !important; }
      .intro { font-size: 14px !important; line-height: 20px !important; }
      .row-label, .row-value { display: block !important; width: auto !important; }
      .row-label { padding: 12px 16px 0 !important; border-bottom: 0 !important; }
      .row-value { padding: 4px 16px 12px !important; }
      .button { width: 100% !important; }
      .digit { width: 44px !important; height: 56px !important; }
      .digit-gap { width: 6px !important; }
      .hero-text { display: block !important; width: auto !important; padding: 32px 32px 11px !important; }
      .hero-title { font-size: 18px !important; line-height: 24px !important; }
      .hero-school { padding-bottom: 27px !important; }
      .hero-crest { width: 35px !important; }
      .hero-crest-cell { height: 35px !important; padding-right: 10px !important; }
      .hero-name { max-width: 150px !important; font-size: 12px !important; line-height: 16px !important; }
      .feature { display: block !important; width: auto !important; }
      .feature-gap { display: block !important; width: auto !important; height: 16px !important; }
      .update-badge, .update-text { display: block !important; width: auto !important; }
      .update-badge { padding: 16px 16px 0 !important; border-bottom: 0 !important; text-align: left !important; }
      .update-text { padding: 10px 16px 16px !important; }
    }`;

const page = ({ subject, preheader, header, body }) => `<!DOCTYPE html>
<html lang="en" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>${subject}</title>
  <!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><style>td, p, a, span, h1, h2 { font-family: Arial, sans-serif !important; }</style><![endif]-->
  <!--[if !mso]><!--><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&amp;family=Plus+Jakarta+Sans:wght@700&amp;display=swap" rel="stylesheet"><!--<![endif]-->
  <style>${STYLES}
  </style>
</head>
<body style="margin:0;padding:0;background-color:#FFFFFF;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#FFFFFF;">${preheader}</div>
  <!--[if mso]><table ${TABLE} width="600" align="center"><tr><td><![endif]-->
  <table ${TABLE} class="card" width="100%" align="center" style="width:100%;max-width:600px;margin:0 auto;border-collapse:separate;background-color:#FFFFFF;">${header}${body}${footer}
  </table>
  <!--[if mso]></td></tr></table><![endif]-->
</body>
</html>
`;

/* ─── Emails ─── */

const feature = (icon, heading, text) =>
  `<td class="feature" width="260" valign="top" style="width:260px;padding:12px;background-color:#F7FBF8;border:1px solid #E2EBE5;border-radius:6px;box-sizing:border-box;">
                ${image(`${icon}.png`, 44, 44)}
                <h3 style="margin:12px 0 0;${JAKARTA}font-size:14px;line-height:14px;font-weight:700;color:#13241A;">${heading}</h3>
                <p style="margin:10px 0 0;${INTER}font-size:12px;line-height:18px;color:#33463A;">${text}</p>
              </td>`;

const featureRow = (left, right) => `<table ${TABLE} width="100%" style="border-collapse:separate;">
            <tr>
              ${left}
              <td class="feature-gap" width="16" style="width:16px;font-size:0;line-height:0;">&nbsp;</td>
              ${right}
            </tr>
          </table>`;

const welcomeHero = `
      <tr>
        <td class="gap-white" style="background-color:#F0FDF4;">
          <table ${TABLE} width="100%">
            <tr>
              <td class="hero-text" valign="top" style="padding:28px 0 32px 32px;">
                <table ${TABLE}>
                  <tr>
                    <td class="hero-school hero-crest-cell" width="36" valign="middle" style="width:36px;padding:0 12px 28px 0;">${crest(36, 'hero-crest')}</td>
                    <td class="hero-school" valign="middle" style="padding-bottom:28px;"><p class="hero-name" style="margin:0;max-width:226px;${INTER}font-size:14px;line-height:22px;font-weight:500;color:#13241A;">{{ school_name }}</p></td>
                  </tr>
                </table>
                <h1 class="hero-title" style="margin:0;${JAKARTA}font-size:24px;line-height:30px;font-weight:700;color:#13241A;">Welcome to ClearUs, {{ first_name }}</h1>
                ${spacer(7)}
                <p class="intro" style="margin:0;max-width:349px;${INTER}font-size:16px;line-height:24px;color:#33463A;">Your school admin has created your ClearUs account. Use the details below to sign in and start your graduation clearance.</p>
              </td>
              <td class="desktop" width="219" valign="bottom" style="width:219px;">${image('welcome.png', 219, 197)}</td>
            </tr>
          </table>
          <!--[if !mso]><!--><img class="mobile" src="${IMAGES}/welcome-mobile.png" width="375" alt="" style="display:none;border:0;width:100%;height:auto;max-height:0;"><!--<![endif]-->
        </td>
      </tr>`;

const digits = `<table ${TABLE} style="border-collapse:separate;">
            <tr>{% for digit in code %}<td class="digit" width="52" height="60" align="center" style="width:52px;height:60px;box-sizing:border-box;border:1px solid #C9D8CE;border-radius:12px;background-color:#FFFFFF;${JAKARTA}font-size:24px;line-height:32px;font-weight:700;color:#13241A;">{{ digit }}</td><td class="digit-gap" width="8" style="width:8px;font-size:0;line-height:0;">&nbsp;</td>{% endfor %}</tr>
          </table>`;

const updateBadge = [
  `{% if update.status == "approved" %}${badge('Approved', '#15803D', '#DCFCE7')}`,
  `{% elif update.status == "in_review" %}${badge('In review', '#15803D', '#F0FDF4', 'border:1px solid #BBF7D0;')}`,
  `{% elif update.status == "returned" %}${badge('Returned', '#B42318', '#FEE4E2')}`,
  `{% else %}${badge('Needed', '#33463A', '#FFFFFF', 'border:1px solid #C9D8CE;')}{% endif %}`
].join('');

// The badge comes first so it sits above the text on phones; dir="rtl" puts it on the right on wider screens.
const updateLine = '{% if not update.is_last %}border-bottom:1px solid #E2EBE5;{% endif %}';
const updates = `<table ${TABLE} dir="rtl" width="100%" style="border-collapse:separate;background-color:#FFFFFF;border:1px solid #E2EBE5;border-radius:12px;">{% for update in updates %}
            <tr>
              <td class="update-badge" dir="ltr" align="right" valign="middle" style="padding:0 20px 0 16px;${updateLine}white-space:nowrap;">${updateBadge}</td>
              <td class="update-text" dir="ltr" align="left" valign="middle" width="100%" style="padding:16px 0 16px 20px;${updateLine}">
                <p style="margin:0;${INTER}font-size:14px;line-height:22px;font-weight:500;color:#13241A;">{{ update.clearance }} Clearance</p>
                <p style="margin:2px 0 0;${INTER}font-size:13px;line-height:20px;color:#5E7165;word-break:break-word;">{{ update.text }}</p>
              </td>
            </tr>{% endfor %}
          </table>`;

const UPDATES_TITLE = '{{ update_count }} {% if update_count == 1 %}update{% else %}updates{% endif %} on your Clearances';
const NEXT_CLEARANCE = '{{ approved_count }} of {{ total_count }} Clearances approved.{% if next_clearance %} Your {{ next_clearance }} Clearance is next.{% endif %}';

const TEXT_FOOTER = `

--
${REASON}
Privacy: ${SITE}/privacy
Terms: ${SITE}/terms
Contact support: support@clearus.tech
© 2026 ClearUs Digital Infrastructure Limited
`;

const EMAILS = {
  welcome: {
    subject: 'Welcome to ClearUs, {{ first_name }}',
    preheader: 'Your school admin has created your ClearUs account.',
    header: clearUsHeader,
    body:
      welcomeHero +
      section(
        stack(
          details(
            row('Portal', '<a href="https://{{ school_domain }}" style="color:#15803D;text-decoration:none;">{{ school_domain }}</a>', { color: '#15803D' }),
            row('Sign-in email', '{{ email }}', { last: true })
          ),
          notice('clock', 'This invite link expires in {{ expires_in }}. If it expires, ask your school admin to send you a new one.'),
          button('Set your password', '{{ set_password_url }}'),
          smallPrint('Two-step verification is required on every account. We will email a 6-digit code to this address each time you sign in.'),
          `<p style="margin:0;${SMALL}color:#5E7165;">Button not working? Copy and paste this link into your browser:</p>
          <p style="margin:2px 0 0;${SMALL}color:#15803D;word-break:break-all;"><a href="{{ set_password_url }}" style="color:#15803D;text-decoration:none;">{{ set_password_url }}</a></p>`
        )
      ) +
      section(
        stack(
          `<h2 style="margin:0;${JAKARTA}font-size:18px;line-height:18px;font-weight:700;color:#13241A;">Once you’re in, you can</h2>`,
          `${featureRow(feature('submit', 'Submit Documents', 'Upload the required documents securely.'), feature('track', 'Track Progress', 'See your clearance status in real time'))}
          ${spacer(16)}
          ${featureRow(feature('updates', 'Get Updates', 'Receive notifications and next steps.'), feature('confidence', 'Clear with Confidence', 'A simpler, faster clearance process'))}`
        ),
        { style: 'border-top:1px solid #E2EBE5;' }
      ),
    text: `Welcome to ClearUs, {{ first_name }}

Your school admin has created your ClearUs account. Use the details below to sign in and start your graduation clearance.

Portal: https://{{ school_domain }}
Sign-in email: {{ email }}

Set your password: {{ set_password_url }}

This invite link expires in {{ expires_in }}. If it expires, ask your school admin to send you a new one.

Two-step verification is required on every account. We will email a 6-digit code to this address each time you sign in.`
  },

  'verification-code': {
    subject: 'Your verification code',
    preheader: 'Enter this code to finish signing in. It expires in {{ expires_in }}.',
    header: schoolHeader,
    body: section(
      stack(
        title('Your verification code') + intro('Hi {{ first_name }}, enter this code to finish signing in to ClearUs at {{ school_name }}.'),
        digits,
        notice('clock', 'This code expires in {{ expires_in }}. Never share it with anyone, including ClearUs staff.'),
        `<p style="margin:0;${SMALL}letter-spacing:0.72px;color:#5E7165;">SIGN-IN REQUEST</p>`,
        details(row('Time', '{{ request_time }}'), row('Device', '{{ request_device }}'), row('Location', '{{ request_location }}', { last: true })),
        notice('alert', 'Did not try to sign in? Ignore this email and reset your password right away.', { background: '#FEE4E2', border: '#FEE4E2' }),
        `<p style="margin:0;${INTER}font-size:14px;line-height:22px;font-weight:500;"><a href="{{ reset_password_url }}" style="color:#15803D;text-decoration:none;">Reset my password</a></p>`
      )
    ),
    text: `Your verification code: {{ code }}

Hi {{ first_name }}, enter this code to finish signing in to ClearUs at {{ school_name }}.

This code expires in {{ expires_in }}. Never share it with anyone, including ClearUs staff.

Sign-in request
Time: {{ request_time }}
Device: {{ request_device }}
Location: {{ request_location }}

Did not try to sign in? Ignore this email and reset your password right away: {{ reset_password_url }}`
  },

  'clearance-approved': {
    subject: '{{ clearance }} Clearance approved',
    preheader: 'Your certificate is ready to view and download.',
    header: schoolHeader,
    body:
      section(
        title('{{ clearance }} Clearance <span style="white-space:nowrap;">approved', { className: 'title-approved', html: `${titleIcon('approved')}</span>` }) +
          intro('Good news, {{ first_name }}. {{ reviewer_name }} has approved your {{ clearance }} Clearance. Your certificate is ready to view and download.', { maxWidth: 'max-width:490px;' })
      ) +
      banner('approved-photo', 'Students celebrating with their certificates') +
      section(
        stack(
          details(
            row('Clearance', '{{ clearance }}'),
            row('Reference', '{{ reference }}'),
            row('Status', badge('Approved', '#15803D', '#DCFCE7')),
            row('Reviewed by', '{{ reviewer_name }}, {{ reviewer_role }}'),
            row('Approved on', '{{ approved_at }}', { last: true })
          ),
          notice('check', NEXT_CLEARANCE),
          button('View certificate', '{{ certificate_url }}')
        )
      ),
    text: `{{ clearance }} Clearance approved

Good news, {{ first_name }}. {{ reviewer_name }} has approved your {{ clearance }} Clearance. Your certificate is ready to view and download.

Reference: {{ reference }}
Status: Approved
Reviewed by: {{ reviewer_name }}, {{ reviewer_role }}
Approved on: {{ approved_at }}

${NEXT_CLEARANCE}

View certificate: {{ certificate_url }}`
  },

  'clearance-rejected': {
    subject: 'Your {{ clearance }} Clearance was rejected',
    preheader: 'Fix the issue and upload again. Your other Clearances are not affected.',
    header: schoolHeader,
    body:
      section(
        title('Your {{ clearance }} Clearance was <span style="white-space:nowrap;">rejected', { className: 'title-rejected', html: `${titleIcon('rejected')}</span>` }) +
          intro('{{ reviewer_name }} reviewed your submission and could not approve it yet. Fix the issue below and upload again. Your other Clearances are not affected.', { gap: 'gap-rejected' })
      ) +
      banner('rejected-photo', 'A student reading a returned clearance form') +
      section(
        stack(
          details(
            row('Clearance', '{{ clearance }}'),
            row('Reference', '{{ reference }}'),
            row('Step', '{{ step }}'),
            row('Status', badge('Returned', '#B42318', '#FEE4E2')),
            row('Reviewed by', '{{ reviewer_name }}, {{ reviewer_role }}'),
            row('Rejected on', '{{ rejected_at }}', { last: true })
          ),
          `<table ${TABLE} width="100%" style="border-collapse:separate;background-color:#FEE4E2;border-radius:12px;">
            <tr>
              <td style="padding:14px 16px;">
                <p style="margin:0;${SMALL}letter-spacing:0.72px;color:#B42318;">REASON FOR REJECTION</p>
                <p style="margin:6px 0 0;${INTER}font-size:14px;line-height:22px;color:#13241A;word-break:break-word;">{{ reason }}</p>
              </td>
            </tr>
          </table>`,
          button('Fix and re-upload', '{{ fix_url }}')
        )
      ),
    text: `Your {{ clearance }} Clearance was rejected

{{ reviewer_name }} reviewed your submission and could not approve it yet. Fix the issue below and upload again. Your other Clearances are not affected.

Reason for rejection: {{ reason }}

Reference: {{ reference }}
Step: {{ step }}
Status: Returned
Reviewed by: {{ reviewer_name }}, {{ reviewer_role }}
Rejected on: {{ rejected_at }}

Fix and re-upload: {{ fix_url }}`
  },

  'clearance-updates': {
    subject: UPDATES_TITLE,
    preheader: 'Here is what changed since your last visit.',
    header: schoolHeader,
    body: section(
      stack(
        title(UPDATES_TITLE) + intro('Hi {{ first_name }}, here is what changed since your last visit.'),
        updates,
        `{% if new_deadline %}${notice('info', 'Your school has extended the clearance deadline to {{ new_deadline }}.')}\n          ${spacer(20)}{% endif %}
          ${button('Open dashboard', '{{ dashboard_url }}')}`,
        smallPrint('You get these emails because Email updates is turned on. You can change this any time in your Notification settings.')
      )
    ),
    text: `${UPDATES_TITLE}

Hi {{ first_name }}, here is what changed since your last visit.
{% for update in updates %}
- {{ update.clearance }} Clearance: {{ update.text }}{% endfor %}
{% if new_deadline %}
Your school has extended the clearance deadline to {{ new_deadline }}.
{% endif %}
Open dashboard: {{ dashboard_url }}

You get these emails because Email updates is turned on. You can change this any time in your Notification settings.`
  }
};

/* ─── Output ─── */

const embed = (file) => {
  const type = file.endsWith('.png') ? 'png' : 'jpeg';
  return `data:image/${type};base64,${fs.readFileSync(path.join(HERE, '../public/images', file), 'base64')}`;
};

for (const folder of ['templates', 'preview']) fs.mkdirSync(path.join(HERE, folder), { recursive: true });

for (const [name, email] of Object.entries(EMAILS)) {
  const html = page(email);
  fs.writeFileSync(path.join(HERE, 'templates', `${name}.html`), html);
  fs.writeFileSync(path.join(HERE, 'templates', `${name}.txt`), email.text + TEXT_FOOTER);
  // Previews carry their images inside the file, so they show anywhere, even before the site is deployed.
  const preview = fill(html, SAMPLES[name]).replace(/(src=")https:\/\/[^"/]+\/images\/([^"]+)/g, (_, start, file) => start + embed(file));
  fs.writeFileSync(path.join(HERE, 'preview', `${name}.html`), preview);
}
console.log(`Built ${Object.keys(EMAILS).length} emails`);
