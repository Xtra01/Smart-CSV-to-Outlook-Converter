export interface Contact {
  firstName: string;
  lastName: string;
  email: string;
  phoneMobile: string;
  phoneBusiness: string;
  company: string;
  jobTitle: string;
}

export enum AppState {
  IDLE = 'IDLE',
  RESEARCHING = 'RESEARCHING',
  CONVERTING = 'CONVERTING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface ResearchArticle {
  title: string;
  content: string; // Markdown formatted
}

export const OUTLOOK_CSV_HEADERS = [
  "First Name",
  "Last Name",
  "E-mail Address",
  "Mobile Phone",
  "Business Phone",
  "Company",
  "Job Title"
];