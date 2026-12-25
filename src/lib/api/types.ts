export type PhotoCategory = "bulk" | "final";

/** Camera details read from the file at upload; any field may be missing. */
export type CameraInfo = {
  camera?: string;
  lens?: string;
  focalLength?: number;
  aperture?: number;
  exposureTime?: number;
  iso?: number;
  /** "YYYY-MM-DD" */
  capturedOn?: string;
};

export type Photo = {
  camera?: CameraInfo;
  key: string;
  storageKey?: string;
  url: string;
  thumbnailUrl?: string;
  title?: string;
  tags?: string[];
  width?: number;
  height?: number;
  lastModified?: string;
  category?: PhotoCategory;
  liked?: boolean;
};

export type PhotoListMeta = {
  requested: number;
  returned: number;
  excludedCount: number;
  scanned: number;
  eligibleCount: number;
  folderId: string;
  tag?: string;
};

export type PhotoListResponse = {
  photos: Photo[];
  meta: PhotoListMeta;
};

export type TagRecord = {
  tagKey: string;
  label: string;
  createdAt?: string;
  updatedAt?: string;
  showOnHome: boolean;
  sortOrder: number;
  /** Photos currently carrying this tag, sitewide. */
  count?: number;
};

export type FolderSummary = {
  folderId: string;
  displayName?: string;
  createdAt?: string;
  createdBy?: string;
  likeLimit?: number;
  likedCount?: number;
  bulkRetentionDays?: number;
};

export type FolderUser = {
  username: string;
  email?: string;
  name?: string;
  givenName?: string;
  familyName?: string;
  folderId?: string;
  status?: string;
  enabled?: boolean;
  createdAt?: string;
  lastModifiedAt?: string;
  bannedAt?: string;
};

export type UserFolder = {
  folderId: string;
  displayName?: string;
  likeLimit?: number;
  likedCount?: number;
};
