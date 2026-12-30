const school = {
  school_name: 'Federal University of Technology, Owerri',
  school_domain: 'futo.clearus.tech',
  school_crest_url: 'https://www.clearus.tech/images/futo-crest.png',
  first_name: 'Chinedu'
};

/** The values in the Figma designs. They also show the backend what each email needs. */
export const SAMPLES = {
  welcome: {
    ...school,
    email: 'c.okafor@student.futo.edu.ng',
    set_password_url: 'https://futo.clearus.tech/set-password',
    expires_in: '48 hours'
  },
  'verification-code': {
    ...school,
    code: '482916',
    expires_in: '10 minutes',
    request_time: '30 Oct 2026, 08:58 WAT',
    request_device: 'Chrome on Windows',
    request_location: 'Owerri, Nigeria',
    reset_password_url: 'https://futo.clearus.tech/auth'
  },
  'clearance-approved': {
    ...school,
    clearance: 'Library',
    reference: 'CLR-LIB-104928',
    reviewer_name: 'Mrs. Ngozi Eze',
    reviewer_role: 'Library Officer',
    approved_at: '30 Oct 2026, 11:42',
    approved_count: 1,
    total_count: 4,
    next_clearance: 'Department',
    certificate_url: 'https://futo.clearus.tech/student'
  },
  'clearance-rejected': {
    ...school,
    clearance: 'Bursary',
    reference: 'CLR-BUR-104931',
    step: 'Upload school fees receipt',
    reviewer_name: 'Mr. Ikenna Obi',
    reviewer_role: 'Bursary Officer',
    rejected_at: '26 Oct 2026, 11:35',
    reason: 'The receipt image is blurry and the amount cannot be read. Upload a clear photo or PDF of the full receipt.',
    fix_url: 'https://futo.clearus.tech/student'
  },
  'clearance-updates': {
    ...school,
    update_count: 3,
    updates: [
      { clearance: 'Department', status: 'in_review', text: 'Step 2 of 3 received and waiting for staff review.', is_last: false },
      { clearance: 'Library', status: 'approved', text: 'Approved by Mrs. Ngozi Eze.', is_last: false },
      { clearance: 'Student Affairs', status: 'needed', text: 'New step added: upload your hostel exit form.', is_last: true }
    ],
    new_deadline: '30 Nov 2026',
    dashboard_url: 'https://futo.clearus.tech/student'
  }
};
