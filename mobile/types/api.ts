// API_CONTRACT.md ile birebir
export type ProjectStatus = 'idea' | 'in_progress' | 'done';

export interface Project {
  id: number; user_id: number; title: string; description: string; status: ProjectStatus; url: string | null;
  looking_for_teammates: boolean; technologies: string[]; required_skills: string[]; created_at: string; updated_at: string;
}

export interface Profile {
  user_id: number; first_name: string; last_name: string; email: string | null;
  faculty: string | null; department: string | null; grade: number | null;
  about: string | null; career_goals: string | null; linkedin_url: string | null;
  contact_visible: boolean; profile_visible: boolean; completed: boolean;
  interests: string[]; hobbies: string[]; skills: string[]; abilities: string[]; technologies: string[];
  learning: string[]; languages: string[]; collab: string[];
  projects: Project[];
}

export type ProfileUpdate = Partial<Omit<Profile, 'user_id' | 'email' | 'completed' | 'projects'>>;

export interface Match {
  score: number; eligible: boolean; eligibility_note: string | null; reasons: string[];
  matched_tags: string[]; breakdown: Record<string, number>;
}

export interface Announcement {
  id: number; email_id: number; title: string; summary: string; category: string; sender: string | null;
  event_date: string | null; event_time: string | null; location: string | null; deadline: string | null;
  target_audience: string | null; requirements: string | null; tags: string[]; application_url: string | null;
  received_at: string; is_read: boolean; is_saved: boolean; deadline_status: 'none' | 'open' | 'soon' | 'passed';
  duplicate_of: number | null; match: Match | null;
}

export interface AnnouncementDetail extends Announcement {
  original_content: string; original_subject: string; analysis_method: string; analysis_ms: number;
}

export interface NetworkMatch {
  score: number; kind: 'common' | 'complementary'; reasons: string[];
  common: { interests: string[]; technologies: string[]; skills: string[]; hobbies: string[]; learning: string[] };
  complementary: string[]; similar_projects: string[];
}

export type MatchType = 'interest' | 'technology' | 'skill' | 'ability' | 'hobby' | 'learning' | 'complementary' | 'project' | 'academic';
export interface CardMatch { type: MatchType; value: string }

/** Sade öğrenci kartı: yalnızca eşleşen alanlar (öneride mevcut kullanıcıyla, aramada sorguyla) */
export interface StudentCard {
  user_id: number; first_name: string; last_name: string; faculty: string | null; department: string | null;
  grade: number | null; email: string | null; matches: CardMatch[]; match: NetworkMatch | null;
}

export interface AuthResponse {
  access_token: string; token_type: 'bearer';
  user: { id: number; first_name: string; last_name: string; email: string }; profile_completed: boolean;
}

export interface Health { status: string; ai_mode: 'embedding' | 'tfidf'; model: string | null; demo_mode: boolean; allowed_domain: string }
export interface DemoSample { sample_id: string; subject: string; sender: string; imported: boolean }
