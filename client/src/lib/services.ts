export type ServiceSubType = {
  value: string;
  label: string;
};

export type ExtraField = {
  key: string;
  label: string;
  placeholder: string;
  required?: boolean;
};

export type ServiceConfig = {
  key: string;
  label: string;
  description: string;
  icon: string;
  color: string;
  subTypes: ServiceSubType[];
  extraFields: ExtraField[];
  textLabel: string;
  textPlaceholder: string;
  /** If true, this service uses auto-detection and doesn't require subType */
  isAdaptive?: boolean;
};

export const SERVICES: Record<string, ServiceConfig> = {
  auto: {
    key: "auto",
    label: "Smart Compose",
    description:
      "Just describe what you need — the AI figures out the rest. Write anything: leave applications, cover letters, support replies, formal letters, and more.",
    icon: "✨",
    color: "#8b5cf6",
    subTypes: [{ value: "auto", label: "Auto-Detect" }],
    extraFields: [],
    textLabel: "What do you need?",
    textPlaceholder:
      "Just type what you want... e.g. 'write a leave application for 3 days, my mother is sick' or 'reply to this customer who has a billing issue' or 'cover letter for Google SWE role'",
    isAdaptive: true,
  },
  support: {
    key: "support",
    label: "Support Desk",
    description: "AI-powered customer support ticket replies with web search",
    icon: "🎧",
    color: "#6366f1",
    subTypes: [
      { value: "ticket_reply", label: "Ticket Reply" },
    ],
    extraFields: [],
    textLabel: "Customer Ticket / Email",
    textPlaceholder: "Paste the customer ticket here...",
  },
  job_application: {
    key: "job_application",
    label: "Job Applications",
    description: "Cover letters, job applications, and internship letters",
    icon: "💼",
    color: "#0ea5e9",
    subTypes: [
      { value: "cover_letter", label: "Cover Letter" },
      { value: "job_application", label: "Job Application Letter" },
      { value: "internship_letter", label: "Internship Application" },
      { value: "experience_letter", label: "Experience Letter Request" },
    ],
    extraFields: [
      {
        key: "company",
        label: "Company Name",
        placeholder: "e.g. Google, TCS, Infosys",
      },
      {
        key: "position",
        label: "Position / Role",
        placeholder: "e.g. Software Engineer, Marketing Manager",
      },
      {
        key: "senderName",
        label: "Your Name",
        placeholder: "e.g. Rahul Sharma",
      },
    ],
    textLabel: "Your Qualifications & Context",
    textPlaceholder:
      "Describe your skills, experience, and why you're applying...",
  },
  academic_application: {
    key: "academic_application",
    label: "Academic Applications",
    description: "College admission, scholarship, and transfer applications",
    icon: "🎓",
    color: "#10b981",
    subTypes: [
      { value: "college_admission", label: "College Admission" },
      { value: "scholarship_application", label: "Scholarship Application" },
      { value: "transfer_application", label: "Transfer Application" },
      { value: "recommendation_request", label: "Recommendation Request" },
    ],
    extraFields: [
      {
        key: "institution",
        label: "Institution Name",
        placeholder: "e.g. Delhi University, IIT Bombay",
      },
      {
        key: "course",
        label: "Course / Program",
        placeholder: "e.g. B.Tech Computer Science, MBA",
      },
      {
        key: "senderName",
        label: "Your Name",
        placeholder: "e.g. Priya Patel",
      },
    ],
    textLabel: "Your Background & Details",
    textPlaceholder:
      "Describe your academic background, achievements, and motivation...",
  },
  formal_letter: {
    key: "formal_letter",
    label: "Formal Letters",
    description:
      "Leave applications, complaints, resignations, NOC and more",
    icon: "✉️",
    color: "#f59e0b",
    subTypes: [
      { value: "leave_application", label: "Leave Application" },
      { value: "complaint_letter", label: "Complaint Letter" },
      { value: "resignation_letter", label: "Resignation Letter" },
      { value: "recommendation_letter", label: "Recommendation Letter" },
      { value: "noc_letter", label: "NOC (No Objection Certificate)" },
      { value: "permission_letter", label: "Permission Letter" },
      { value: "apology_letter", label: "Apology Letter" },
      { value: "thank_you_letter", label: "Thank You Letter" },
      { value: "invitation_letter", label: "Invitation Letter" },
      { value: "rti_application", label: "RTI Application" },
    ],
    extraFields: [
      {
        key: "recipient",
        label: "To (Recipient)",
        placeholder: "e.g. The Principal, HR Manager, District Collector",
      },
      {
        key: "senderName",
        label: "From (Your Name)",
        placeholder: "e.g. Amit Kumar",
      },
      {
        key: "organization",
        label: "Organization / Institute",
        placeholder: "e.g. ABC Corporation, Delhi Public School",
      },
    ],
    textLabel: "Reason / Description",
    textPlaceholder:
      "Describe the purpose, reason, or context for this letter...",
  },
};

/** All services excluding 'auto' (for the dashboard grid) */
export const SERVICE_LIST = Object.values(SERVICES).filter(
  (s) => s.key !== "auto"
);

/** All services including 'auto' */
export const ALL_SERVICES = Object.values(SERVICES);
