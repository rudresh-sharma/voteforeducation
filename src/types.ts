export interface VoteCounts {
  yes: number;
  no: number;
  undecided?: number;
  updatedAt: string;
}

export interface Testimonial {
  id?: string;
  name: string;
  story: string;
  location?: string;
  approved: boolean;
  createdAt: string;
}

export interface VoteSubmission {
  choice: "yes" | "no";
  voterId: string;
  recaptchaToken?: string;
}

export interface TimelineEvent {
  date: string;
  title: string;
  description: string;
  source?: string;
}
