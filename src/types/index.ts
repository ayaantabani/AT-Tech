export type Theme = 'light' | 'dark';

export type ProjectStatus = 'in-development' | 'completed' | 'concept';

export interface ProjectLinks {
  github: string;
  live: string;
}

export interface ProjectScreenshot {
  src: string;
  alt: string;
}

export interface ProjectChallenge {
  title: string;
  challenge: string;
  solution: string;
}

export interface ProjectDownload {
  fileName: string;
  url: string;
  sizeLabel: string;
}

export interface ProjectSetupGroup {
  title: string;
  commands: string[];
  note?: string;
}

export interface Project {
  id: string;
  /** URL segment used by /projects/:slug */
  slug: string;
  name: string;
  tagline: string;
  description: string;
  purpose: string;
  problem: string;
  features: string[];
  status: ProjectStatus;
  statusLabel: string;
  stack: string[];
  image: string;
  imageAlt: string;
  imageFit?: 'cover' | 'contain';
  screenshots: ProjectScreenshot[];
  featured?: boolean;
  links: ProjectLinks;
  linksNote: string;
  /** Honest label for what the GitHub repository contains. */
  repositoryNote?: string;
  download?: ProjectDownload;
  requirements: string[];
  setup: ProjectSetupGroup[];
  challenges: ProjectChallenge[];
  /** Ayaan's own role/contribution, stated honestly. */
  role?: string;
  credits?: string;
  note?: string;
}

export type ServiceIconName =
  | 'monitor'
  | 'code'
  | 'dashboard'
  | 'briefcase'
  | 'users'
  | 'wrench'
  | 'database'
  | 'api'
  | 'gauge'
  | 'bug'
  | 'message'
  | 'layers';

export type ServiceAvailability = 'available' | 'on-request' | 'coming-soon';

export interface Service {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
  technologies: string[];
  icon: ServiceIconName;
  availability: ServiceAvailability;
  /** Set to false to hide a service without deleting it. */
  enabled: boolean;
}

export type SkillLevel = 'beginner' | 'learning' | 'intermediate' | 'advanced';

export type SkillLearningStatus = 'studied' | 'learning';

export type SkillIconName =
  | 'monitor'
  | 'server'
  | 'database'
  | 'code'
  | 'wrench'
  | 'sparkles';

export interface Skill {
  name: string;
  /** Whether the owner has already studied this or is learning it now. */
  status: SkillLearningStatus;
  /** `null` means no level badge is shown; the UI never guesses a level. */
  level: SkillLevel | null;
  usage: string;
  /** Optional project slug; links to /projects/:slug when the project exists. */
  project?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  icon: SkillIconName;
  items: Skill[];
}

export interface NavItem {
  label: string;
  path: string;
}

export type SocialLinkId = 'github' | 'linkedin' | 'fiverr';

export interface SocialLink {
  id: SocialLinkId;
  label: string;
  url: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export type EducationStatus = 'completed' | 'in-progress' | 'planned' | 'not-provided';

export interface EducationRecord {
  id: string;
  program: string;
  /** Field of study, when provided. */
  field?: string;
  /** Empty string when the institution has not been provided. */
  institution: string;
  status: EducationStatus;
  /** Empty string when the dates have not been provided. */
  period: string;
  details?: string;
}

export type ExperienceType = 'employment' | 'internship' | 'freelance' | 'independent';

export interface ExperienceRecord {
  id: string;
  role: string;
  /** Empty string for independent work. */
  organization: string;
  type: ExperienceType;
  period: string;
  description: string;
  highlights: string[];
}

export interface AchievementRecord {
  id: string;
  title: string;
  issuer: string;
  year: string;
  url: string;
}

export interface ContactValues {
  name: string;
  email: string;
  subject: string;
  projectType: string;
  budget: string;
  message: string;
}

export type ContactField = keyof ContactValues;

export type ContactErrors = Partial<Record<ContactField, string>>;
