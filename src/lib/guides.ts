import { ROLE_GUIDES } from "./role-guides";

export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  readingMinutes: number;
  updated: string;
  intro: string;
  sections: GuideSection[];
  takeaways: string[];
  /** Editorial draft marker: shown to readers; drafts stay out of the sitemap. */
  draft?: boolean;
}

export const GUIDES: Guide[] = [
  {
    slug: "ats-resume-format",
    title: "Draft — ATS Resume Format: Examples and Formatting Checklist",
    metaTitle: "ATS Resume Format: Layout, Dates & Checklist | TheResumeRocket",
    description:
      "Learn how to format a resume for ATS: single-column layout, clear headings and consistent dates. Follow the checklist, then try our free checker—no sign-up needed.",
    readingMinutes: 10,
    updated: "December 2026 (draft)",
    draft: true,
    intro:
      "Draft for review: this expanded guide includes fictional demonstration dates, people, organisations and results—not real candidate records. Use a clear reading order, familiar section headings and consistent dates so recruiters and parsing software can understand your resume. These are conservative formatting practices, not a guarantee that every applicant tracking system will parse every file the same way.",
    sections: [
      {
        heading: "Use a single-column layout",
        paragraphs: [
          "A single-column layout reduces the risk of text from sidebars and main content being interleaved during extraction. Some systems handle columns well, but a simple reading order is easier to inspect yourself.",
        ],
        bullets: [
          "No text boxes, no tables for layout, no headers or footers holding contact details.",
          "Put your name, phone, email, city and LinkedIn URL as plain lines at the top of the body.",
          "Avoid icons in place of labels — a phone glyph is not extractable text.",
        ],
      },
      {
        heading: "Name your sections the way the parser expects",
        paragraphs: [
          "Familiar section headings help people and parsing software identify your content. Creative labels may be harder to interpret, so keep important labels descriptive.",
        ],
        bullets: [
          "Use: Summary, Skills, Experience (or Work Experience), Education, Certifications, Projects.",
          "Avoid: \"Where I've Made Impact\", \"My Toolkit\", \"Chapters\".",
          "Keep headings on their own line, in the same case, larger or bolder than body text.",
        ],
      },
      {
        heading: "ATS-friendly date format for your resume",
        paragraphs: [
          "Quick answer: use a consistent month-and-year range, such as Mar 2023 – Nov 2025. Write Present only for work you still do, and place each date beside the role it describes. All dates in this draft are fictional demonstration examples; replace them with dates you can verify.",
          "Clear date ranges help readers understand when you held a role. Inconsistent or ambiguous dates can create interpretation errors; the effect depends on the employer and its software.",
          "A short month name plus a four-digit year, such as Mar 2023 – Nov 2025, is compact and readable. A numeric range such as 03/2023 – 11/2025 is another understandable choice. Choose one style for comparable entries; an education entry may need only a graduation year, and a certification may need an issue date rather than a range.",
        ],
        bullets: [
          "Good: \"Mar 2023 – Present\", \"Jun 2020 – Feb 2023\", \"03/2023 – 11/2024\".",
          "Avoid: \"2023 – now\", \"Spring '22\", \"3.23 – 11.24\", or a month with no year.",
          "Always include the year. Add months for employment when you know them; a graduation year alone can be appropriate. Never invent dates to fill gaps.",
          "Write \"Present\" for a current role rather than leaving the end date blank.",
          "Put the date on the same line as the role or immediately below it, never in a margin, table or text box.",
        ],
      },
      {
        heading: "Employment and internship dates: fictional examples",
        paragraphs: [
          "Keep the title, employer and dates together in the document body. Put them on one line or place the dates immediately below the entry. These are separate fictional examples, not one candidate's employment history.",
        ],
        bullets: [
          "Completed role: Software Engineer — Example Systems, Bengaluru | Mar 2023 – Nov 2025.",
          "Current role: Support Analyst — Example Services, Pune | Jan 2026 – Present. Use Present only if you still hold the role when applying.",
          "Internship: Software Engineering Intern — Example Labs, Hyderabad | Jun 2024 – Aug 2024. Keep the internship label; do not present it as a permanent role.",
        ],
      },
      {
        heading: "Education, project and certification dates: fictional examples",
        paragraphs: [
          "Use dates that describe the evidence accurately. A graduation year can be sufficient; expected graduation must be labelled as expected. Keep personal projects and training separate from employment.",
        ],
        bullets: [
          "Completed degree: B.Tech, Computer Science — Example Institute | Graduated May 2024. A shorter version is Graduated 2024.",
          "Ongoing degree: B.Tech, Computer Science — Example Institute | Expected May 2027. Do not imply the qualification has already been awarded.",
          "Personal project: Library Catalogue App | Sep 2024 – Nov 2024. Use the period you actually worked on it, not an invented employment period.",
          "Certification: Example Cloud Fundamentals — Example Training Provider | Issued Oct 2025; expires Oct 2027. Include an expiry date only if the credential has one, and verify its current status.",
        ],
      },
      {
        heading: "Career gaps, overlapping roles and unknown months",
        paragraphs: [
          "Keep your real timeline. Do not extend employment dates to cover a gap or call learning a job. If useful, briefly label a career break without sharing personal details you would rather keep private. For wording examples, see the career-gap guide.",
          "For unknown months, check offer letters, employment records or your own project notes. If you can verify only the years, use those honestly rather than guessing; the shorter range gives readers less detail. Do not infer exact months or experience duration from it.",
        ],
        bullets: [
          "Fictional career-break example: Career break | Dec 2024 – Jun 2025. Add a short description only if accurate and relevant; no invented training or achievements.",
          "Fictional overlap: Part-time Tutor — Example Learning Centre | Jan 2024 – Jun 2024; Research Intern — Example Institute | Apr 2024 – Jul 2024. Keep both real ranges and label part-time or internship work accurately.",
          "Fictional year-only example: Assistant — Example Office | 2021 – 2022. Use a year-only range only when that is the detail you can support, not to disguise a gap.",
        ],
      },
      {
        heading: "Before-and-after date fixes: fictional demonstrations",
        paragraphs: [
          "These fictional rewrites assume the precise dates have been verified. Formatting is not permission to add detail you do not know.",
        ],
        bullets: [
          "Before: Spring ’22. After: Mar 2022 – May 2022, but only if records support those exact months.",
          "Before: 3.23 – 11.25. After: Mar 2023 – Nov 2025, replacing abbreviated years with a clear four-digit year.",
          "Before: 2026 – now. After: Jan 2026 – Present, only if January is verified and the role is still current.",
          "Before: a date floating in a sidebar. After: Software Engineer — Example Systems | Mar 2023 – Nov 2025, kept beside the matching entry.",
        ],
      },
      {
        heading: "Five-point resume-date checklist",
        bullets: [
          "Consistency: use one month/year style for comparable entries and four-digit years throughout.",
          "Truthfulness: verify dates, keep genuine gaps and overlaps, and label internships, projects and expected graduation accurately.",
          "Current status: use Present only for genuinely ongoing work; give completed roles an end date.",
          "Reading order: keep dates beside their entries. Copy text from the exported file into a plain-text editor and check that titles, employers and dates stay together; this is a basic extraction check, not proof of every ATS parser's behaviour.",
          "Submission: follow the employer's PDF or DOCX requirements and check that the submitted file retains readable, selectable text.",
        ],
      },
      {
        heading: "FAQ: can I use only years on my resume?",
        paragraphs: [
          "A graduation year alone can be appropriate. Month/year ranges usually give clearer employment timing when you know the months. If you can support only years, keep them truthful and recognise the reduced detail; never guess months or hide gaps by changing dates.",
        ],
      },
      {
        heading: "FAQ: when should I write Present?",
        paragraphs: [
          "Use Present only while a role or activity is genuinely ongoing. Update it to the actual end month and year when it finishes. For a degree you have not completed, explicitly label the expected graduation date rather than implying it has been awarded.",
        ],
      },
      {
        heading: "FAQ: are month names better than numeric dates?",
        paragraphs: [
          "Mar 2023 and 03/2023 are both understandable month/year styles. Short month names make the intended month explicit; consistency and accurate dates matter more than claiming one format works with every ATS. Follow any date instructions in the application form.",
        ],
      },
      {
        heading: "FAQ: should I submit PDF or DOCX?",
        paragraphs: [
          "Use the format requested by the employer. If both are accepted, choose an export whose text and reading order you have checked. A selectable-text PDF is different from a scan; DOCX is not a guarantee of correct parsing either.",
        ],
      },
      {
        heading: "FAQ: will fixing dates guarantee a better ATS score or an interview?",
        paragraphs: [
          "No. Clear dates improve readability but do not establish your qualifications or guarantee an employer's screening result. Try the free checker with your real resume and a target job description, then review its suggestions against your own evidence. Its score is guidance, not an interview guarantee.",
        ],
      },
      {
        heading: "Short example of an ATS-friendly experience entry",
        paragraphs: [
          "Fictional demonstration: here is how one role looks when the title, employer, location and dates are plain text in a single column. Every date and result below is invented for illustration, not a claim about a real candidate:",
        ],
        bullets: [
          "Software Engineer — Acme Technologies, Bengaluru | Mar 2023 – Present",
          "Built REST APIs in Java and Spring Boot that handled 2M requests per day.",
          "Reduced page load time by 35% by moving reports to cached SQL views.",
          "Education: B.Tech, Computer Science — Example Institute of Technology | Aug 2018 – May 2022",
          "(This is a fictional example. Use only your own real roles, dates and results.)",
        ],
      },
      {
        heading: "Check your format before you apply",
        paragraphs: [
          "Upload your PDF or DOCX, or paste the text, into the free checker with a target job description. It runs in your browser with no sign-up and provides text-based readiness and job-match estimates, with section and keyword feedback. Review dates and the exported file's reading order yourself. It is an estimate, not an employer's screening decision.",
        ],
      },
      {
        heading: "Fonts, bullets and file type",
        bullets: [
          "Stick to Arial, Calibri, Helvetica, Georgia or Times New Roman at 10–12pt.",
          "Use standard round bullets. Wingdings, emoji and custom glyphs can parse as junk characters.",
          "Export PDF from a text-based document. An image-only PDF without a searchable text layer cannot provide extractable resume text. Some scanned PDFs include an OCR text layer; check its accuracy and reading order.",
          "If a portal explicitly asks for .docx, send .docx — do not out-think the instructions.",
        ],
      },
      {
        heading: "Length and density",
        bullets: [
          "Aim for a concise resume that retains relevant evidence; one page often suits early-career candidates, while two pages may suit substantial experience. There is no universal years-to-pages rule.",
          "Include enough detail to support the role without repeating yourself. A checker's word-count heuristic is not an employer's hiring rule.",
          "Choose a few relevant bullets per role. Use a clear action and an outcome or scope you can support; numbers are useful only when genuine.",
        ],
      },
    ],
    takeaways: [
      "One column, standard headings, consistent dates.",
      "Text-based PDF, common font, plain bullets.",
      "Contact details in the body, never in the page header.",
    ],
  },
  {
    slug: "career-gaps-on-a-resume",
    title: "Draft — How to Explain Career Gaps on Your Resume",
    metaTitle: "How to Explain Career Gaps on a Resume | TheResumeRocket",
    description:
      "Explain a career break truthfully with fictional examples for caregiving, personal reasons and time between jobs—without changing your dates.",
    readingMinutes: 6,
    updated: "December 2026 (draft)",
    draft: true,
    intro:
      "Draft for review: every date, employer and circumstance below is fictional demonstration content, not a real candidate's record. A career gap does not need a lengthy explanation on your resume. Keep your employment dates accurate, make relevant experience easy to find, and add a brief career-break entry when it helps readers understand your timeline.",
    sections: [
      {
        heading: "Does every gap need an explanation?",
        paragraphs: [
          "Not always. A short entry can help when the timeline would otherwise leave a reader guessing, or when the posting asks you to account for the period. There is no universal gap length that obliges you to explain, and employers do not all treat an unexplained period the same way.",
          "What you control is accuracy and clarity: real dates, a clearly labelled break if you add one, and no invented work to fill the space.",
        ],
      },
      {
        heading: "Where to put a career-break entry",
        paragraphs: [
          "When a break is worth naming, place a clearly labelled entry in chronological position alongside your other entries so the timeline reads continuously. Keep projects and training in their own sections rather than folding them into employment.",
        ],
        bullets: [
          "Label the entry for what it was — career break, or a truthful equivalent you are comfortable defending in an interview.",
          "Give the months and years you can verify, in the same date style as the rest of the resume.",
          "One or two short lines is usually enough; the entry explains the period, it does not argue your case.",
        ],
      },
      {
        heading: "How much personal detail to include",
        paragraphs: [
          "Use a broad, truthful description. You do not need to name a diagnosis, a family member or a private circumstance, and a short entry is not an admission of fault.",
          "If an employer explicitly asks for information about the period, answer what they ask accurately; that is different from volunteering details on the resume itself.",
        ],
      },
      {
        heading: "Fictional examples for different situations",
        paragraphs: [
          "Every date and circumstance below is invented for illustration. Use a version only if it accurately describes your own situation.",
        ],
        bullets: [
          "Caregiving: Career break | Apr 2024 – Jan 2025. Took time away from paid employment for family caregiving responsibilities.",
          "Personal reasons, with minimal disclosure: Career break | Sep 2023 – Feb 2024. Took a planned break for personal reasons.",
          "Time between jobs: Career break | Jul 2025 – Nov 2025. Sought a new role following the end of my previous employment.",
          "A real project completed during a break, listed separately under Projects: Personal project — Library Catalogue App | Aug 2025 – Oct 2025. Built a searchable catalogue using Java and SQL. Include it only if you actually built it.",
        ],
      },
      {
        heading: "What not to write",
        bullets: [
          "Invented consulting, freelance clients or an employer to cover the period.",
          "Employment dates extended to close a gap, or a course presented as a job.",
          "Achievements, certifications or metrics you cannot support with evidence.",
          "An apologetic paragraph about the break; a factual entry is clearer and easier to discuss.",
        ],
      },
      {
        heading: "Keep your application consistent",
        paragraphs: [
          "Check that the resume, the application form and anything you would say in an interview describe the same timeline. Follow any date or employment-history instructions the employer gives, and correct an honest mistake rather than quietly rewording it later.",
        ],
      },
      {
        heading: "Before-you-submit checklist",
        bullets: [
          "Dates match your records and no employment period has been extended.",
          "The explanation is brief, truthful and comfortable for you to share.",
          "Learning, projects and employment are labelled separately.",
          "Claims about skills or achievements have supporting evidence.",
          "Your resume and application tell the same timeline.",
        ],
      },
      {
        heading: "FAQ: how long does a gap need to be before I mention it?",
        paragraphs: [
          "There is no agreed threshold. Mention a period when the timeline is unclear without it, when the posting asks, or when you have relevant learning or a project from that time worth showing. Short breaks often need no entry at all.",
        ],
      },
      {
        heading: "FAQ: can I describe a break as freelance work?",
        paragraphs: [
          "Only if the work was real. A freelance or consulting entry needs an actual client or deliverable, the dates it happened and a description you can explain. Otherwise label the period as a break and list any genuine project separately.",
        ],
      },
      {
        heading: "FAQ: will the checker tell me whether my gap is acceptable?",
        paragraphs: [
          "No. The free checker reviews formatting and how well your resume matches a job description; it does not judge whether an employer will accept a career break. Read the ATS format guide for readable dates and layout, then run your own resume and the posting through the checker.",
        ],
      },
    ],
    takeaways: [
      "Keep dates truthful; a brief labelled break can clarify the timeline.",
      "Disclose only what you are comfortable sharing, in a broad and truthful way.",
      "List learning and projects in their own sections, never as employment.",
    ],
  },
  {
    slug: "ats-keywords",
    title: "How to Find and Use ATS Keywords From a Job Description",
    metaTitle: "ATS Keywords: Match a Job Description | TheResumeRocket",
    description:
      "A repeatable method for pulling the right keywords out of a job posting and placing them in your resume without keyword stuffing.",
    readingMinutes: 7,
    updated: "November 2026",
    intro:
      "Keyword matching is the part of ATS screening you can actually control. The goal is not to cram terms in; it is to make sure every requirement you genuinely meet appears in your resume in the same words the posting uses.",
    sections: [
      {
        heading: "Pull the keywords out of the posting, not out of your head",
        paragraphs: [
          "Copy the full job description into a plain text editor and mark every noun phrase that names a tool, method, certification, domain or deliverable. Those are your candidate keywords.",
        ],
        bullets: [
          "Hard skills and tools: Python, Kubernetes, Salesforce, IFRS, Figma.",
          "Methods and frameworks: A/B testing, Agile, SOC 2, demand forecasting.",
          "Domain nouns: claims adjudication, supply chain, B2B SaaS renewals.",
          "Ignore filler: \"fast-paced environment\", \"team player\", \"rockstar\".",
        ],
      },
      {
        heading: "Separate required from preferred",
        paragraphs: [
          "Read explicit required and preferred labels rather than assuming the first bullets are always most important. Prioritise required qualifications you genuinely meet; employer weighting varies.",
        ],
      },
      {
        heading: "Match the posting's exact wording — plus one variant",
        paragraphs: [
          "Some matching tools rely on exact terms, while others recognise related wording. When accurate, spell out an acronym alongside its common form so your evidence is understandable to people and software.",
        ],
        bullets: [
          "\"Built CI/CD pipelines (continuous integration and delivery) in GitHub Actions.\"",
          "Spell out acronyms once: \"Search Engine Optimization (SEO)\".",
          "Match singular/plural and punctuation: Node.js vs Node, React.js vs React.",
        ],
      },
      {
        heading: "Place keywords where they earn credibility",
        bullets: [
          "Skills section: the flat list of tools, for the matcher.",
          "Experience bullets: the same terms attached to an outcome, for the human.",
          "Summary: the three or four terms that define the role you are targeting.",
          "Never use hidden text or misleading keyword blocks. They can appear in extracted text and undermine trust; include relevant terms visibly with real evidence.",
        ],
      },
      {
        heading: "Aim for coverage, then stop",
        paragraphs: [
          "There is no universal keyword-coverage percentage that makes a candidate competitive. Run the resume and posting through the free checker to identify possible wording gaps, then review which requirements you genuinely meet.",
        ],
      },
    ],
    takeaways: [
      "Extract keywords from the posting itself; prioritise required over preferred.",
      "Use their exact wording plus one natural variant.",
      "Support every keyword with a real bullet — coverage without evidence fails the human screen.",
    ],
  },
  {
    slug: "resume-mistakes",
    title: "12 Resume Mistakes That Quietly Cost You Interviews",
    metaTitle: "12 Common Resume Mistakes & Fixes | TheResumeRocket",
    description:
      "A practical checklist of formatting, wording and content issues to review before applying, with specific fixes that preserve truthful evidence.",
    readingMinutes: 5,
    updated: "November 2026",
    intro:
      "These are the issues that show up again and again when resumes are scored against real job descriptions. Each one has a concrete fix you can apply in a few minutes.",
    sections: [
      {
        heading: "Content mistakes",
        bullets: [
          "Vague duties without context. Fix: describe your action and its genuine outcome or scope. Use a number only if you can substantiate it.",
          "One resume for every application. Fix: rewrite the summary and top three bullets per posting.",
          "A summary that describes your personality. Fix: role, years, domain, two headline achievements.",
          "Missing the job title you are applying for. Fix: mirror the posting's title if your work honestly matches it.",
        ],
      },
      {
        heading: "Formatting mistakes",
        bullets: [
          "Contact details in the page header. Fix: move them into the document body.",
          "Skills in a sidebar column. Fix: single column, dedicated Skills section.",
          "Inconsistent or missing dates. Fix: \"Mon YYYY – Mon YYYY\" everywhere.",
          "Image-based or design-tool PDF exports. Fix: export selectable text and confirm you can copy-paste it.",
        ],
      },
      {
        heading: "Language mistakes",
        bullets: [
          "Passive voice: \"was responsible for\". Fix: lead with a verb — led, shipped, reduced, negotiated.",
          "Unexplained internal jargon. Fix: describe the outcome in industry-standard terms.",
          "Buzzword clusters with no evidence. Fix: one claim, one proof point.",
          "Typos in the first 40 words. Fix: read the top section aloud before every send.",
        ],
      },
    ],
    takeaways: [
      "Results beat responsibilities on every bullet.",
      "Tailor the top third of the resume to each posting.",
      "If you cannot copy-paste readable text, check the export or use the employer's requested format; some systems have OCR, but you should not rely on it.",
    ],
  },
  ...ROLE_GUIDES,
];

/** Older/alternate URLs that should resolve to a canonical guide slug. */
export const GUIDE_SLUG_ALIASES: Record<string, string> = {
  "keyword-matching": "ats-keywords",
  "ats-keyword-matching": "ats-keywords",
  "resume-format": "ats-resume-format",
};

export function resolveGuideSlug(slug: string): string {
  return GUIDE_SLUG_ALIASES[slug] ?? slug;
}

export function getGuide(slug: string): Guide | undefined {
  const resolved = resolveGuideSlug(slug);
  return GUIDES.find((g) => g.slug === resolved);
}
