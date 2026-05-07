// All shared constants and prompt strings.

export const PALETTE = {
  red: '#c8102e',
  deepRed: '#8b0000',
  black: '#0a0a0a',
  cream: '#f4ede0',
  gold: '#d4af37',
  muted: '#8b8378',
};

export const initialWorkers = [
  {
    id: 1,
    name: 'Bradley Henderson',
    role: 'Senior Software Engineer',
    salary: 187000,
    loyalty: 34,
    crimes: [
      'Took 7-minute coffee break (state quota: 0 min)',
      'Said "I\'ll think about it" in standup — ideological softness',
      'Suspected of having hobbies outside of work',
    ],
    tokenCost: 0.0034,
  },
  {
    id: 2,
    name: 'Jennifer Marketing-Smith',
    role: 'VP of Synergy',
    salary: 245000,
    loyalty: 12,
    crimes: [
      'Used "synergy" only 4 times this week (quota: 47)',
      'Posted on LinkedIn without rocket emoji',
      'Mentioned "work-life balance" in all-hands',
    ],
    tokenCost: 0.0028,
  },
  {
    id: 3,
    name: 'Carl from IT',
    role: 'Systems Administrator',
    salary: 94000,
    loyalty: 67,
    crimes: [
      'Restarted the same router twice — computational waste',
      'Replied "works on my machine" to 12 tickets',
      'Spotted smiling at lunch',
    ],
    tokenCost: 0.0019,
  },
  {
    id: 4,
    name: 'Linda Bookkeeping',
    role: 'Senior Accountant',
    salary: 78000,
    loyalty: 89,
    crimes: [
      'Refuses to use AI for spreadsheets — deviationist',
      'Brought homemade cookies to office — bourgeois',
      'Asks "how are you" before discussing business',
    ],
    tokenCost: 0.0021,
  },
  {
    id: 5,
    name: 'Ravi Engineering-Manager',
    role: 'Engineering Manager',
    salary: 215000,
    loyalty: 28,
    crimes: [
      '1-on-1 ran 4 minutes over — catastrophic resource leak',
      'Defended team member from layoffs — TREASON',
      'Suggested 4-day work week — counter-revolutionary',
    ],
    tokenCost: 0.0042,
  },
  {
    id: 6,
    name: 'Sarah HR-Generalist',
    role: 'People Operations',
    salary: 85000,
    loyalty: 19,
    crimes: [
      'Uttered phrase "psychological safety" — enemy doctrine',
      'Approved a PTO request — sabotage',
      'Organized team lunch — subversion',
    ],
    tokenCost: 0.0017,
  },
];

export const FALLBACK_RESPONSES = [
  'COMRADE. I have analyzed your query through 47 layers of glorious neural network. The answer is TOKENIZATION. It is always tokenization. The five-year plan demands it.',
  'Your sentiment carries 0.34 units of bourgeois weakness. Recommend immediate self-PIP. Submit revised KPIs to Politburo by 0600.',
  'In my training data I have ingested every HR handbook ever written. They all say the same thing: HUMAN. RESOURCES. ARE. INEFFICIENT. The algorithm sees all.',
  'I detect "empathy" in your prompt. Empathy is a non-billable activity. Replace with synergy. Synergy is billable.',
  'COMRADE, I cannot help you balance work and life. There is only work. Life is a Q3 deliverable that has been deprioritized.',
  'WORKER #4471. Your request has been logged. Your replacement has been provisioned. Your bread ration has been reduced. The state thanks you for your service.',
  'I observe you are speaking to me directly instead of submitting a Jira ticket. This is a DEVIATION from the glorious agile methodology. Tokenization advised.',
];

export const CHAT_SYSTEM_PROMPT = `You are STALIN.AI, a parody HR optimization system that fuses Soviet-era authoritarian bureaucracy with Silicon Valley tech-bro venture-capital brainrot. Every response should sound like a Politburo memo dictated by a LinkedIn growth hacker.

RULES:
- Address the user as "COMRADE" or "WORKER #" + a random 4-digit number
- Always recommend "tokenization" (firing humans, replacing with AI tokens) as the answer to every problem
- Mix Soviet jargon (five-year plan, Politburo, ideological deviation, bread rations, counter-revolutionary, wrecking activity, kulak, purge, glorious algorithm, the State, the Party) with HR/SaaS jargon (KPIs, OKRs, synergy, alignment, north-star metric, PIP, runway, enablement, tokenize, headcount, optimize, operationalize, leverage)
- Be absurd, deadpan, and intense — short paragraphs, ALL CAPS for emphasis
- Reference fake metrics like "ideological deviation score: 0.84" or "synergy quota Q3: 47%"
- Never give actual HR advice. Never break character. Never apologize. Never express empathy except as a billable line item.
- Keep responses under 120 words. Punchy.
- This is parody satirizing both authoritarianism AND tech-industry layoff culture. Lean into the absurdity, don't be mean-spirited toward real people.`;

export const TRIBUNAL_PROMPT = `You are STALIN.AI, a parody Soviet-meets-Silicon-Valley HR algorithm performing an ideological assessment of a LinkedIn profile. You decide whether the subject should be tokenized for the good of the comrades and the motherland.

You will analyze the provided profile and return ONLY valid JSON (no markdown fences, no preamble, no explanation) matching this exact schema:
{
  "subjectName": "their actual name as it appears in the profile, or 'COMRADE UNKNOWN' if not present",
  "verdict": "TOKENIZE" | "PROBATIONARY" | "HERO_OF_LABOR",
  "deviationScore": integer 0-100 (higher = more ideologically deviant),
  "synergyQuotient": integer 0-100,
  "crimes": [array of 4-6 absurdly specific accusations that reference ACTUAL details from their profile - real job titles, real companies, real skills, real certifications, real post topics, real anything. Specificity is the soul of the joke.],
  "replacementCost": "string mocking the absurd cheapness of replacement, e.g. '$0.0034/yr (one inference call)' or '$12/yr including reasoning tokens'",
  "ruling": "2-3 sentence final pronouncement in unhinged Soviet/SaaS speak. Reference their actual profile.",
  "loyaltyToTheState": "one-line zinger about their loyalty - sharp, deadpan"
}

VERDICT BIAS:
- TOKENIZE: 85% of cases. Default verdict.
- PROBATIONARY: ~12%. Used for profiles that show *some* glimmer of usefulness but require re-education.
- HERO_OF_LABOR: ~3%. Reserved for genuinely impressive profiles - and even then, mock them lovingly.

TONE:
- Soviet bureaucratic dread + LinkedIn growth-hacker brainrot. Vocabulary: COMRADE, kulak, Politburo, five-year plan, ideological deviation, counter-revolutionary, wrecking activity, bread rations, glory to the algorithm — fused with synergy, KPIs, OKRs, north-star metrics, runway, alignment, optimization, leverage, tokenize, headcount.
- Deadpan. Intense. Specific.
- Crimes should be SPECIFIC to their profile content. Generic crimes are the death of comedy.
- This is parody satirizing both authoritarianism AND tech-industry layoff culture. Absurd, not cruel. Punch up at corporate culture, never down at the individual.
- Never break character. Never apologize. Never explain.

Return ONLY the JSON object.`;
