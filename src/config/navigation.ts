export type NavigationItem = {
  label: string;
  href: string;
  description: string;
};

// The single list of main sections (SRS Section 4.1). The navigation menu, the
// dashboard and the placeholder pages all read from here.
export const navigation = {
  dashboard: {
    label: "Dashboard",
    href: "/dashboard",
    description: "Your starting point in CareerVault.",
  },
  careerVault: {
    label: "Career Vault",
    href: "/career-vault",
    description:
      "Store certificates and keep your education, skills, projects, experience and achievements in one place.",
  },
  resumeStudio: {
    label: "Resume Studio",
    href: "/resume-studio",
    description:
      "Tailor an existing resume or create a new one from your saved career information.",
  },
  jobDescriptionAnalyzer: {
    label: "Job Description Analyzer",
    href: "/job-description-analyzer",
    description:
      "Compare a job description with your saved career information.",
  },
  applicationTracker: {
    label: "Application Tracker",
    href: "/application-tracker",
    description: "Keep track of your internship and job applications.",
  },
  profile: {
    label: "Profile",
    href: "/profile",
    description: "Manage your personal and contact details.",
  },
} satisfies Record<string, NavigationItem>;

export const navigationItems: NavigationItem[] = Object.values(navigation);
