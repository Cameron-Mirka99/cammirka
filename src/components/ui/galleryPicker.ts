/** Shared types and naming for the controls that swap between private galleries. */

export type FolderOption = { folderId: string; displayName?: string };

export type GalleryPickerProps = {
  folders: FolderOption[];
  selectedFolderId: string | null;
  onSelect: (folderId: string) => void;
};

/** The name to show for a gallery, falling back to its folder id. */
export function folderName(folder: FolderOption): string {
  return folder.displayName ?? folder.folderId;
}
