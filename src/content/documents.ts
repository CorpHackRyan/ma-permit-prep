/**
 * RMV "Standard Class D or M Driver's License Documents Checklist" (form LIC115_0723, June 2023).
 * Original PDF: public/docs/standard-dm-license-checklist.pdf
 * Applies ONLY to Standard Class D/M licenses, not REAL ID, ID cards, or CDLs.
 */

export const CHECKLIST_PDF = '/docs/standard-dm-license-checklist.pdf'
export const CHECKLIST_FORM = 'LIC115_0723'

export interface DocOption {
  id: string
  label: string
  notes?: string[]
}

export interface DocGroup {
  id: string
  title: string
  rule: string
  options: DocOption[]
}

export interface DocSection {
  id: 'identity' | 'ssn' | 'residency'
  title: string
  summary: string
  groups: DocGroup[]
}

export const GENERAL_RULES = [
  'Documents must be originals. Photocopies are not accepted.',
  'Laminated documents are not accepted.',
  'Documents not in English must come with a certified translation.',
  'If a required document is missing, the license will not be processed.',
  'Bring this checklist and your documents with your completed application (start it online at Mass.Gov/myRMV).',
]

export const DOC_SECTIONS: readonly DocSection[] = [
  {
    id: 'identity',
    title: 'Proof of identity & date of birth',
    summary: 'Choose Option A (one document) or Option B (two documents).',
    groups: [
      {
        id: 'identity-a',
        title: 'Option A: pick ONE',
        rule: 'Unexpired, or expired less than 36 months.',
        options: [
          { id: 'us-passport', label: 'U.S. Passport or Passport Card' },
          {
            id: 'us-birth-cert',
            label: 'U.S. birth certificate (original or certified)',
            notes: [
              'Issued by the city, county, or state of birth',
              'Shows full name, date of birth, place of birth, and parents’ full names',
              'Signed by the registrar, with the filing date (within one year of birth) and the issuing seal',
              'Puerto Rican birth certificates must be issued after July 1, 2010',
            ],
          },
          { id: 'crba', label: 'Consular Report of Birth Abroad (FS-240, DS-1350, FS-545)' },
          { id: 'green-card', label: 'Permanent Resident Card (Form I-551)' },
          { id: 'i551-stamp', label: 'Temporary I-551 stamp in a foreign passport' },
          { id: 'ead', label: 'Employment Authorization Document (Form I-766 or I-668B)' },
          { id: 'foreign-passport-visa', label: 'Foreign passport with a valid U.S. visa (and I-94)' },
          { id: 'citizenship-cert', label: 'Certificate of Citizenship (N-560 or N-561)' },
          { id: 'naturalization-cert', label: 'Certificate of Naturalization (N-550 or N-570)' },
          { id: 'reentry-permit', label: 'Re-Entry Permit (Form I-327)' },
          { id: 'refugee-travel', label: 'Refugee Travel Document (Form I-571)' },
        ],
      },
      {
        id: 'identity-b1',
        title: 'Option B, document 1: pick ONE',
        rule: 'Valid and unexpired.',
        options: [
          { id: 'foreign-passport', label: 'Foreign passport (no visa required)' },
          { id: 'consular-id', label: 'Consular Identification Card' },
        ],
      },
      {
        id: 'identity-b2',
        title: 'Option B, document 2: pick ONE',
        rule: 'Valid and unexpired.',
        options: [
          { id: 'us-license', label: 'Driver’s license from any U.S. state or territory' },
          { id: 'foreign-birth-cert', label: 'Birth certificate from a foreign jurisdiction (original or certified)' },
          { id: 'foreign-national-id', label: 'Foreign national ID card (no digital IDs)' },
          { id: 'foreign-license', label: 'Foreign driver’s license' },
          { id: 'marriage-cert', label: 'U.S. marriage certificate' },
          { id: 'divorce-decree', label: 'U.S. divorce decree' },
        ],
      },
    ],
  },
  {
    id: 'ssn',
    title: 'Social Security status',
    summary: 'If you have an SSN, you must provide it.',
    groups: [
      {
        id: 'ssn-one',
        title: 'Pick ONE',
        rule: 'Handwritten documents are not accepted.',
        options: [
          { id: 'ssn-validates', label: 'SSN that validates with the SSA (no document needed)' },
          { id: 'ssn-denial', label: 'SSN Denial Notice with passport, visa, and I-94 (dated within 60 days)' },
          { id: 'no-ssn-affidavit', label: 'Affidavit of No SSN (only with Option B identity documents)' },
        ],
      },
    ],
  },
  {
    id: 'residency',
    title: 'Proof of Massachusetts residency',
    summary: 'Must show your name and current home address. No P.O. boxes or “in care of.” “Within 60 days” means within 60 days of your appointment.',
    groups: [
      {
        id: 'residency-teen',
        title: 'For applicants under 18',
        rule: 'Available only to applicants under 18.',
        options: [{ id: 'alt-residency-affidavit', label: 'Alternative Residency Affidavit' }],
      },
      {
        id: 'residency-school',
        title: 'School documents',
        rule: 'From any school, college, university, or trade school.',
        options: [
          { id: 'school-transcript', label: 'Official school transcript for the current year' },
          { id: 'school-letter', label: 'Official enrollment letter from your school (dated within 60 days)' },
          { id: 'school-record', label: 'Certified school record for the current year' },
          { id: 'tuition', label: 'Tuition for the current year' },
        ],
      },
      {
        id: 'residency-rmv',
        title: 'RMV documents',
        rule: 'Current, or dated within 60 days.',
        options: [
          { id: 'current-permit', label: 'Current learner’s permit' },
          { id: 'ma-id', label: 'Current Massachusetts ID card (not a Liquor ID)' },
          { id: 'rmv-mail', label: 'RMV mail dated within 60 days' },
        ],
      },
      {
        id: 'residency-other',
        title: 'Other accepted documents',
        rule: 'Bills and statements dated within 60 days; others current year.',
        options: [
          { id: 'gov-mail', label: 'First-class government mail (within 60 days)' },
          { id: 'utility-bill', label: 'Utility or cell phone bill (within 60 days)' },
          { id: 'bank-statement', label: 'Bank statement (within 60 days)' },
          { id: 'pay-stub', label: 'Pay stub (within 60 days)' },
          { id: 'lease', label: 'Current lease, mortgage, or rental contract' },
          { id: 'insurance-policy', label: 'Current auto, renter’s, or homeowner’s insurance policy' },
          { id: 'tax-doc', label: 'Federal tax document from last year' },
          { id: 'medical-statement', label: 'Medical, hospital, or health insurance statement (within 60 days)' },
        ],
      },
    ],
  },
]

/**
 * What to expect on permit day: Driver's Manual (rev. 08/2026), Ch. 1 pp. 4, 15–16.
 */
export const PERMIT_DAY_STEPS = [
  { text: 'Be at least 16 years old.', page: 15 },
  { text: 'Complete the learner’s permit application (start it online at Mass.Gov/RMV) and make a service center reservation.', page: 15 },
  { text: 'Under 18? A parent or guardian must sign the application.', page: 15 },
  { text: 'Meet the RMV identification requirements: bring your documents.', page: 15 },
  { text: 'Pay the $30 learner’s permit exam fee.', page: 15 },
  { text: 'Have your photo and signature taken.', page: 15 },
  { text: 'For the photo: no glasses (even prescription) and no hats unless for medical or religious reasons.', page: 4 },
  { text: 'Pass the vision test (or bring an RMV Vision Screening Certificate).', page: 15 },
  { text: 'Pass the exam: 25 questions, 18 correct, 25 minutes. No phones, notes, or hats in the testing area.', page: 16 },
] as const
