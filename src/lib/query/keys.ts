export const queryKeys = {
  tagsPublic: ["tags", "public"] as const,
  trips: ["trips"] as const,
  allTripPhotos: ["trip-photos"] as const,
  tripPhotos: (tag: string) => ["trip-photos", tag] as const,
  adminFolders: ["admin", "folders"] as const,
  adminFolderUsers: (folderId: string) => ["admin", "folder-users", folderId] as const,
  adminUsers: ["admin", "users"] as const,
  maintenanceStatus: ["admin", "maintenance-status"] as const,
  adminFolderPhotos: (folderId: string) => ["admin", "folder-photos", folderId] as const,
};
