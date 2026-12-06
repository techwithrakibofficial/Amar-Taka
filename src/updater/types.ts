export type UpdateUrgency = 'none' | 'optional' | 'warning' | 'blocking';

export interface AppReleaseInfo {
  version: string;
  tagName: string;
  name: string;
  notes: string;
  publishedAt: string;
  downloadUrl: string;
  htmlUrl: string;
}

export interface UpdateState {
  checking: boolean;
  hasUpdate: boolean;
  urgency: UpdateUrgency;
  release: AppReleaseInfo | null;
  firstSeenAt: number | null;
}
