import {
  Activity,
  BrainCircuit,
  BriefcaseBusiness,
  FileText,
  Github,
  Globe2,
  Linkedin,
  MessageSquareText,
  Radar,
  Search,
  Send,
  Sparkles,
  Target,
} from "lucide-react";

export const capabilities = [
  "Fresh role discovery · planned",
  "Truthful tailoring · planned",
  "Approval controls · planned",
  "Supported ATS flows · planned",
  "Action history · planned",
  "Career guidance · planned",
];

export const outcomes = [
  "Your rules set the boundaries",
  "Approve first or choose supported automation",
  "See why each role fits",
  "Keep every action visible",
  "Refine what the agent learns",
];

export const tickerItems = [
  { label: "Product Designer", meta: "92% fit", status: "Ready to review" },
  { label: "Backend Engineer", meta: "88% fit", status: "CV tailored" },
  { label: "Growth Analyst", meta: "85% fit", status: "New signal" },
  { label: "UX Researcher", meta: "90% fit", status: "Portfolio matched" },
];

export const featureCards = [
  {
    id: "matches",
    className: "feature-match",
    icon: Search,
    kicker: "Opportunity radar",
    availability: "Planned for early access",
    title: "Find roles that fit the whole you",
    text: "Set the skills, locations, goals, and boundaries that should shape every future role match.",
  },
  {
    id: "documents",
    className: "feature-docs",
    icon: FileText,
    kicker: "Application studio",
    availability: "Planned for early access",
    title: "Every document, shaped for the role",
    text: "Prepare truthful, role-specific materials without inventing experience. You approve the final move.",
  },
  {
    id: "portfolio",
    className: "feature-connect",
    icon: Globe2,
    kicker: "Proof network",
    availability: "Upcoming",
    title: "Connect the work that proves it",
    text: "Connect supported public work so an application can point to evidence, not unsupported claims.",
  },
  {
    id: "preferences",
    className: "feature-preferences",
    icon: Target,
    kicker: "Personal signal map",
    availability: "Planned for early access",
    title: "A radar that learns what matters",
    text: "Set boundaries for role, location, salary, approvals, and supported automation before any action.",
  },
  {
    id: "advice",
    className: "feature-advice",
    icon: BrainCircuit,
    kicker: "Career intelligence",
    availability: "Upcoming",
    title: "Ask the market a better question",
    text: "Turn role demand, skill gaps, and search patterns into next steps you can review and act on.",
  },
];

export const platformIcons = [Github, Linkedin, Globe2, Activity];

export const plans = [
  {
    name: "Approval",
    description: "Job Radar prepares the work. You review every application before it can move.",
    badge: "Planned first",
    features: [
      "Fresh-role discovery",
      "Truthful tailored application drafts",
      "Review before supported ATS submission",
      "Recorded application actions",
    ],
  },
  {
    name: "Autopilot",
    description: "Job Radar applies only through supported workflows and only inside rules you approve.",
    badge: "Later access wave",
    featured: true,
    features: [
      "Everything in Approval",
      "User-defined role and location rules",
      "Supported ATS workflows only",
      "Complete action history",
    ],
  },
];

export const faqs = [
  {
    question: "What is Job Radar and how does it work?",
    answer:
      "Job Radar is an AI career agent in founding access. The planned workflow brings role discovery, truthful application preparation, supported ATS applications, and an action record into one place. You set the rules and approvals.",
  },
  {
    question: "Can the agent apply for me?",
    answer:
      "Approval mode is planned to ask before an application is sent. Autopilot is planned only for supported workflows and only inside rules you set. These modes will open in controlled waves.",
  },
  {
    question: "How are job matches personalized?",
    answer:
      "The planned matching system will consider skills, experience, goals, locations, and stated preferences together. Match behavior will be validated during early access.",
  },
  {
    question: "Can I search outside my current location?",
    answer:
      "The founding survey prioritizes the USA, Germany, and UAE. Broader location, remote-work, and relocation controls are planned after the first access waves.",
  },
];

export const stories = [
  {
    quote:
      "The strongest part is not seeing more listings—it’s understanding why a role fits and what to do next.",
    name: "Illustrative job-seeker story",
    role: "Product track",
    initials: "JR",
  },
  {
    quote:
      "A career agent should reduce the repetitive work without taking away the decision. That balance feels genuinely useful.",
    name: "Illustrative early-access story",
    role: "Engineering track",
    initials: "EA",
  },
  {
    quote:
      "The signal map makes the search feel intentional. It turns a vague next move into a direction I can actually refine.",
    name: "Illustrative career-switcher story",
    role: "Operations track",
    initials: "CS",
  },
];

export const footerLinks = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Access", href: "#plans" },
  { label: "FAQ", href: "#faq" },
];

export const toolIcons = {
  BriefcaseBusiness,
  MessageSquareText,
  Radar,
  Send,
  Sparkles,
};
