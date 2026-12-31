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

/** A point in a photo, in percent across and down. */
export type HeroFocus = { x: number; y: number };

export type Trip = {
  /** Web address part; stays the same if the trip is renamed. */
  slug: string;
  name: string;
  place: string;
  intro: string;
  /** Outside the US, which colors the knot differently. */
  abroad: boolean;
  /** "YYYY-MM-DD" */
  startDate: string;
  endDate: string;
  /** Tag label whose photos make up the trip. */
  tag: string;
  /** Photo key of the hero image; blank means the first photo. */
  heroKey: string;
  /** The part of the hero the banner keeps in view; absent means the center. */
  heroFocus?: HeroFocus;
  /** Public photos carrying the tag; added when trips are listed. */
  photoCount?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type TripInput = Omit<Trip, "slug" | "photoCount" | "createdAt" | "updatedAt"> & {
  /** Present when editing an existing trip. */
  slug?: string;
};
