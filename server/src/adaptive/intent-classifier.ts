/**
 * Intent Classifier — Zero-cost, pattern-based intent detection.
 *
 * Analyzes user text to auto-detect the most likely serviceType and subType
 * before the main LLM call. Uses weighted keyword groups with negative
 * signal detection and confidence scoring.
 *
 * Runs in <1ms — no API calls, pure regex/keyword matching.
 */

/* ── Types ─────────────────────────────────────────────────── */

export type ClassifiedIntent = {
  serviceType: string;
  subType: string;
  confidence: number;
  /** Human-readable label for the detected intent (shown to user) */
  label: string;
};

type PatternRule = {
  /** Regex patterns that positively signal this intent */
  signals: RegExp[];
  /** Weight multiplier for each match (default 1) */
  weight?: number;
};

type IntentProfile = {
  serviceType: string;
  subType: string;
  label: string;
  rules: PatternRule[];
  /** Patterns that NEGATE this intent (e.g., "customer" negates letter) */
  negativeSignals?: RegExp[];
};

/* ── Intent Profiles ───────────────────────────────────────── */

const INTENT_PROFILES: IntentProfile[] = [
  /* ── SUPPORT ──────────────────────────────────────────────── */
  {
    serviceType: "support",
    subType: "ticket_reply",
    label: "Customer Support Reply",
    rules: [
      {
        signals: [
          /\b(customer|client|user)\s+(is\s+)?(saying|complaining|asking|requesting|reporting|facing|having)/i,
          /\b(ticket|support\s*ticket|case|issue\s*#?\d+)\b/i,
          /\b(reply\s+to|respond\s+to|answer\s+(the|this|their))\b/i,
          /\b(customer\s+(service|support|care|success))\b/i,
          /\b(escalat(ed?|ion)|SLA|CSAT|NPS)\b/i,
          /\b(help\s+desk|service\s+desk)\b/i,
        ],
        weight: 2,
      },
      {
        signals: [
          /\b(api|sdk|webhook|oauth|endpoint|integration|bug|error|crash|outage|downtime)\b/i,
          /\b(refund|billing|invoice|subscription|cancel(l?ation)?)\b/i,
          /\b(their\s+(account|order|payment|subscription))\b/i,
        ],
        weight: 1,
      },
    ],
    negativeSignals: [
      /\b(write\s+(me|a|my)\s+(letter|application|leave|resignation))\b/i,
      /\b(i\s+(want|need|am\s+writing)\s+(a|to|my))\b/i,
    ],
  },

  /* ── LEAVE APPLICATION ────────────────────────────────────── */
  {
    serviceType: "formal_letter",
    subType: "leave_application",
    label: "Leave Application",
    rules: [
      {
        signals: [
          /\b(leave\s+(application|letter|request|mail))\b/i,
          /\b(sick\s+leave|casual\s+leave|earned\s+leave|maternity\s+leave|paternity\s+leave|medical\s+leave|annual\s+leave)\b/i,
          /\b(apply\s+(for\s+)?leave)\b/i,
          /\b(leave\s+of\s+absence)\b/i,
          /\b(day(s)?\s+off|time\s+off)\b/i,
          /\b(not\s+(feeling|be\s+able)\s+(well|to\s+come))\b/i,
          /\b(unwell|fever|sick|ill(ness)?|hospitali[sz])\b/i,
        ],
        weight: 3,
      },
      {
        signals: [
          /\b(\d+\s+day(s)?)\b/i,
          /\b(from\s+\d|till\s+\d|to\s+\d)/i,
          /\b(urgent|emergency|family\s+(emergency|reason|matter|function))\b/i,
          /\b(principal|sir|madam|manager|boss|supervisor|HR)\b/i,
        ],
        weight: 1,
      },
    ],
  },

  /* ── RESIGNATION LETTER ───────────────────────────────────── */
  {
    serviceType: "formal_letter",
    subType: "resignation_letter",
    label: "Resignation Letter",
    rules: [
      {
        signals: [
          /\b(resign(ation|ing)?(\s+letter)?)\b/i,
          /\b(quit(ting)?\s+(my\s+)?(job|position|role|company))\b/i,
          /\b(leaving\s+(my\s+)?(job|position|role|company|organization))\b/i,
          /\b(two\s+weeks?\s+notice|notice\s+period)\b/i,
          /\b(last\s+working\s+day)\b/i,
          /\b(step(ping)?\s+down)\b/i,
        ],
        weight: 3,
      },
    ],
  },

  /* ── COMPLAINT LETTER ─────────────────────────────────────── */
  {
    serviceType: "formal_letter",
    subType: "complaint_letter",
    label: "Complaint Letter",
    rules: [
      {
        signals: [
          /\b(complaint\s+(letter|mail|application))\b/i,
          /\b(complain(ing)?\s+(about|regarding|to))\b/i,
          /\b(file\s+(a\s+)?complaint)\b/i,
          /\b(grievance|dissatisf(ied|action))\b/i,
          /\b(poor\s+(service|quality|condition|maintenance))\b/i,
          /\b(harassment|misconduct|misbehav)/i,
        ],
        weight: 3,
      },
    ],
  },

  /* ── NOC LETTER ───────────────────────────────────────────── */
  {
    serviceType: "formal_letter",
    subType: "noc_letter",
    label: "No Objection Certificate",
    rules: [
      {
        signals: [
          /\b(NOC|no\s+objection\s+(certificate|letter))\b/i,
          /\b(clearance\s+(certificate|letter))\b/i,
        ],
        weight: 3,
      },
    ],
  },

  /* ── PERMISSION LETTER ────────────────────────────────────── */
  {
    serviceType: "formal_letter",
    subType: "permission_letter",
    label: "Permission Letter",
    rules: [
      {
        signals: [
          /\b(permission\s+(letter|request|application|to\s+\w+))\b/i,
          /\b(request(ing)?\s+permission)\b/i,
          /\b(seek(ing)?\s+permission)\b/i,
          /\b(grant\s+(me\s+)?permission)\b/i,
          /\b(allow\s+(me|us)\s+to)\b/i,
        ],
        weight: 3,
      },
    ],
  },

  /* ── APOLOGY LETTER ───────────────────────────────────────── */
  {
    serviceType: "formal_letter",
    subType: "apology_letter",
    label: "Apology Letter",
    rules: [
      {
        signals: [
          /\b(apology\s+(letter|mail))\b/i,
          /\b(apologize|apologi[sz]e|sorry\s+letter)\b/i,
          /\b(write\s+(an?\s+)?apology)\b/i,
          /\b(express\s+(my\s+)?(regret|remorse))\b/i,
        ],
        weight: 3,
      },
    ],
  },

  /* ── THANK YOU LETTER ─────────────────────────────────────── */
  {
    serviceType: "formal_letter",
    subType: "thank_you_letter",
    label: "Thank You Letter",
    rules: [
      {
        signals: [
          /\b(thank\s+you\s+(letter|note|mail))\b/i,
          /\b(appreciation\s+(letter|mail|note))\b/i,
          /\b(write\s+(a\s+)?thank\s+you)\b/i,
          /\b(express\s+(my\s+)?(gratitude|thanks|appreciation))\b/i,
        ],
        weight: 3,
      },
    ],
  },

  /* ── INVITATION LETTER ────────────────────────────────────── */
  {
    serviceType: "formal_letter",
    subType: "invitation_letter",
    label: "Invitation Letter",
    rules: [
      {
        signals: [
          /\b(invitation\s+(letter|mail|card))\b/i,
          /\b(invite\s+(letter|for|to))\b/i,
          /\b(cordially\s+invite)\b/i,
          /\b(write\s+(an?\s+)?invitation)\b/i,
        ],
        weight: 3,
      },
    ],
  },

  /* ── RTI APPLICATION ──────────────────────────────────────── */
  {
    serviceType: "formal_letter",
    subType: "rti_application",
    label: "RTI Application",
    rules: [
      {
        signals: [
          /\b(RTI|right\s+to\s+information)\b/i,
          /\b(RTI\s+(application|request|letter))\b/i,
          /\b(information\s+(act|request))\b/i,
        ],
        weight: 3,
      },
    ],
  },

  /* ── COVER LETTER ─────────────────────────────────────────── */
  {
    serviceType: "job_application",
    subType: "cover_letter",
    label: "Cover Letter",
    rules: [
      {
        signals: [
          /\b(cover\s+letter)\b/i,
          /\b(write\s+(a\s+)?(cover|covering)\s+letter)\b/i,
          /\b(covering\s+letter)\b/i,
        ],
        weight: 3,
      },
      {
        signals: [
          /\b(apply(ing)?\s+(for|to)\s+(a\s+)?(job|position|role|opening|vacancy))\b/i,
          /\b(job\s+(application|opening|vacancy|position))\b/i,
          /\b(hiring|recruit(ment|er)?|HR\s+manager)\b/i,
        ],
        weight: 2,
      },
    ],
  },

  /* ── JOB APPLICATION ──────────────────────────────────────── */
  {
    serviceType: "job_application",
    subType: "job_application",
    label: "Job Application Letter",
    rules: [
      {
        signals: [
          /\b(job\s+application(\s+letter)?)\b/i,
          /\b(application\s+(for\s+)?(a\s+)?(job|position|role|vacancy|post))\b/i,
          /\b(apply(ing)?\s+(for|to)\s+(a\s+)?(job|position|role|post))\b/i,
          /\b(employment\s+(application|letter|opportunity))\b/i,
        ],
        weight: 3,
      },
      {
        signals: [
          /\b(SWE|software\s+engineer|developer|analyst|designer|manager|executive)\b/i,
          /\b(fresher|experienced|entry.level|senior|junior)\b/i,
          /\b(resume|CV|curriculum\s+vitae)\b/i,
        ],
        weight: 1,
      },
    ],
  },

  /* ── INTERNSHIP APPLICATION ───────────────────────────────── */
  {
    serviceType: "job_application",
    subType: "internship_letter",
    label: "Internship Application",
    rules: [
      {
        signals: [
          /\b(internship\s+(application|letter|request|opportunity))\b/i,
          /\b(apply(ing)?\s+(for\s+)?(an?\s+)?internship)\b/i,
          /\b(intern(ship)?\s+(at|with|for))\b/i,
          /\b(summer\s+(internship|training|intern))\b/i,
          /\b(winter\s+(internship|training|intern))\b/i,
        ],
        weight: 3,
      },
    ],
  },

  /* ── EXPERIENCE LETTER REQUEST ────────────────────────────── */
  {
    serviceType: "job_application",
    subType: "experience_letter",
    label: "Experience Letter Request",
    rules: [
      {
        signals: [
          /\b(experience\s+(letter|certificate))\b/i,
          /\b(relieving\s+(letter|certificate|order))\b/i,
          /\b(service\s+certificate)\b/i,
          /\b(request\s+(for\s+)?(an?\s+)?(experience|relieving)\s+(letter|certificate))\b/i,
        ],
        weight: 3,
      },
    ],
  },

  /* ── COLLEGE ADMISSION ────────────────────────────────────── */
  {
    serviceType: "academic_application",
    subType: "college_admission",
    label: "College Admission Application",
    rules: [
      {
        signals: [
          /\b(college\s+(admission|application|entry))\b/i,
          /\b(admission\s+(application|letter|request|form))\b/i,
          /\b(apply(ing)?\s+(for\s+)?(admission|college|university))\b/i,
          /\b(university\s+(admission|application|entry))\b/i,
          /\b(SOP|statement\s+of\s+purpose)\b/i,
          /\b(admissions?\s+committee)\b/i,
        ],
        weight: 3,
      },
      {
        signals: [
          /\b(B\.?Tech|M\.?Tech|MBA|B\.?Sc|M\.?Sc|PhD|bachelor|master|degree)\b/i,
          /\b(IIT|NIT|IIIT|DU|Delhi\s+University|JNU)\b/i,
          /\b(GPA|CGPA|percentage|marks|grade|rank)\b/i,
        ],
        weight: 1,
      },
    ],
  },

  /* ── SCHOLARSHIP APPLICATION ──────────────────────────────── */
  {
    serviceType: "academic_application",
    subType: "scholarship_application",
    label: "Scholarship Application",
    rules: [
      {
        signals: [
          /\b(scholarship\s+(application|letter|request|essay))\b/i,
          /\b(apply(ing)?\s+(for\s+)?(a\s+)?scholarship)\b/i,
          /\b(financial\s+(aid|assistance|support)\s+(application|letter|request))\b/i,
          /\b(merit\s+(scholarship|based))\b/i,
          /\b(need.based\s+(scholarship|aid))\b/i,
        ],
        weight: 3,
      },
    ],
  },

  /* ── TRANSFER APPLICATION ─────────────────────────────────── */
  {
    serviceType: "academic_application",
    subType: "transfer_application",
    label: "Transfer Application",
    rules: [
      {
        signals: [
          /\b(transfer\s+(application|letter|request|certificate))\b/i,
          /\b(apply(ing)?\s+(for\s+)?(a\s+)?transfer)\b/i,
          /\b(TC|transfer\s+certificate)\b/i,
          /\b(school\s+transfer|college\s+transfer)\b/i,
          /\b(migration\s+(certificate|letter))\b/i,
        ],
        weight: 3,
      },
    ],
  },

  /* ── RECOMMENDATION REQUEST ───────────────────────────────── */
  {
    serviceType: "academic_application",
    subType: "recommendation_request",
    label: "Recommendation Letter Request",
    rules: [
      {
        signals: [
          /\b(recommendation\s+(letter|request))\b/i,
          /\b(letter\s+of\s+recommendation)\b/i,
          /\b(LOR)\b/i,
          /\b(request(ing)?\s+(a\s+)?recommendation)\b/i,
          /\b(reference\s+(letter|request))\b/i,
        ],
        weight: 3,
      },
    ],
  },

  /* ── GENERIC FORMAL LETTER (low-priority catch-all) ──────── */
  {
    serviceType: "formal_letter",
    subType: "formal_letter",
    label: "Formal Letter",
    rules: [
      {
        signals: [
          /\b(formal\s+(letter|mail|application))\b/i,
          /\b(write\s+(a|me|my)\s+(letter|application|mail))\b/i,
          /\b(letter\s+(to|for)\s+(the|my|a))\b/i,
          /\b(dear\s+(sir|madam|ma'am))\b/i,
          /\b(to\s+whom\s+it\s+may\s+concern)\b/i,
        ],
        weight: 1.5,
      },
    ],
  },
];

/* ── Classifier ────────────────────────────────────────────── */

/**
 * Classify user text into a serviceType + subType.
 *
 * @param text     - The user's raw input text
 * @param hintType - Optional hint from the page/client (e.g., "job_application").
 *                   If provided AND the classifier's confidence is low, we
 *                   fall back to this hint.
 * @returns ClassifiedIntent with serviceType, subType, confidence, and label.
 */
export function classifyIntent(
  text: string,
  hintType?: string,
  hintSubType?: string
): ClassifiedIntent {
  const lowerText = text.toLowerCase();
  const scores: { profile: IntentProfile; score: number }[] = [];

  for (const profile of INTENT_PROFILES) {
    let score = 0;

    // Check negative signals first
    if (profile.negativeSignals) {
      const negated = profile.negativeSignals.some((neg) => neg.test(lowerText));
      if (negated) {
        scores.push({ profile, score: -1 });
        continue;
      }
    }

    // Score positive signals
    for (const rule of profile.rules) {
      const weight = rule.weight ?? 1;
      for (const signal of rule.signals) {
        if (signal.test(lowerText)) {
          score += weight;
        }
      }
    }

    scores.push({ profile, score });
  }

  // Sort by score descending
  scores.sort((a, b) => b.score - a.score);

  const topMatch = scores[0];
  const secondMatch = scores[1];

  // Calculate confidence (0 to 1)
  // Based on: absolute score, gap to second match, and text length
  const maxPossibleScore = 15; // Rough normalization ceiling
  const absConfidence = Math.min(topMatch.score / maxPossibleScore, 1);
  const gapConfidence =
    secondMatch && secondMatch.score > 0
      ? (topMatch.score - secondMatch.score) / topMatch.score
      : 1;
  const confidence = Math.round(absConfidence * 0.6 + gapConfidence * 0.4 * 100) / 100;

  // If we have a strong match (confidence > 0.3 and score > 1), use it
  if (topMatch.score > 1 && confidence > 0.15) {
    return {
      serviceType: topMatch.profile.serviceType,
      subType: topMatch.profile.subType,
      confidence: Math.min(confidence, 1),
      label: topMatch.profile.label,
    };
  }

  // Low confidence — fall back to hint if available
  if (hintType && hintType !== "auto") {
    // Try to find a better subType within the hinted serviceType
    const hintedProfiles = scores.filter(
      (s) => s.profile.serviceType === hintType && s.score > 0
    );
    if (hintedProfiles.length > 0) {
      return {
        serviceType: hintType,
        subType: hintedProfiles[0].profile.subType,
        confidence: 0.5,
        label: hintedProfiles[0].profile.label,
      };
    }

    // Use the hint as-is with a generic subType
    const fallbackSubType =
      hintSubType && hintSubType !== "auto" ? hintSubType : getDefaultSubType(hintType);
    return {
      serviceType: hintType,
      subType: fallbackSubType,
      confidence: 0.3,
      label: getLabelForTypes(hintType, fallbackSubType),
    };
  }

  // Absolute fallback: treat as general document writing
  return {
    serviceType: "formal_letter",
    subType: "formal_letter",
    confidence: 0.1,
    label: "General Document",
  };
}

/* ── Helpers ───────────────────────────────────────────────── */

function getDefaultSubType(serviceType: string): string {
  const defaults: Record<string, string> = {
    support: "ticket_reply",
    job_application: "cover_letter",
    academic_application: "college_admission",
    formal_letter: "leave_application",
  };
  return defaults[serviceType] || "formal_letter";
}

function getLabelForTypes(serviceType: string, subType: string): string {
  const labels: Record<string, string> = {
    support: "Customer Support Reply",
    job_application: "Job Application",
    academic_application: "Academic Application",
    formal_letter: "Formal Letter",
  };

  // Try subType-specific label
  const subLabel = subType
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return subLabel || labels[serviceType] || "Document";
}
