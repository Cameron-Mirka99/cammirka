import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { uploadImage } from "@/lib/api/photos";
import {
  buildUploadPayload,
  exceedsUploadLimit,
  getUploadLimitBytes,
  requestByteSize,
  formatBytes,
} from "@/lib/upload/buildUploadPayload";
import { toggleTag } from "@/lib/upload/tagSelection";
import { queryKeys } from "@/lib/query/keys";
import { refreshTrips } from "@/lib/query/refreshTrips";
import type { PhotoCategory } from "@/lib/api/types";

export type QueuedPhoto = {
  id: string;
  file: File;
  previewUrl: string;
  tags: string[];
  error?: string;
};

/** Uploads one photo. Returns an error message, or null on success. */
async function uploadOne(photo: QueuedPhoto, folderId: string, category: PhotoCategory) {
  try {
    const payload = await buildUploadPayload(photo.file, photo.tags, category);
    const bytes = requestByteSize(payload, folderId);
    if (exceedsUploadLimit(bytes)) {
      return `Too large (${formatBytes(bytes)}, limit ${formatBytes(getUploadLimitBytes())})`;
    }
    const result = await uploadImage(folderId, payload);
    return result.ok ? null : result.message ?? "Upload failed";
  } catch (err) {
    return err instanceof Error ? err.message : "Upload failed";
  }
}

/** Files waiting to upload, each with its own tags, plus which are selected. */
function useQueueState() {
  const [photos, setPhotos] = useState<QueuedPhoto[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const nextId = useRef(0);
  const urls = useRef(new Set<string>());

  useEffect(() => {
    const created = urls.current;
    return () => created.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const addFiles = (files: File[]) => {
    const added = files.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      urls.current.add(previewUrl);
      return { id: String(nextId.current++), file, previewUrl, tags: [] };
    });
    setPhotos((prev) => [...prev, ...added]);
    setSelected(new Set(added.map((p) => p.id)));
  };

  const drop = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    setSelected((prev) => new Set([...prev].filter((other) => other !== id)));
  };

  return { photos, setPhotos, selected, setSelected, addFiles, drop };
}

export function useUploadQueue() {
  const queue = useQueueState();
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [uploadedCount, setUploadedCount] = useState(0);

  const toggle = (label: string) => queue.setPhotos((prev) => toggleTag(prev, queue.selected, label));
  const setTags = (id: string, tags: string[]) =>
    queue.setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, tags } : p)));

  /**
   * Uploads everything queued. Failed files stay queued for a retry.
   * Returns the tags of the files that made it.
   */
  const upload = async (folderId: string, category: PhotoCategory) => {
    const batch = queue.photos;
    const sentTags: string[] = [];
    setUploadedCount(0);
    for (let i = 0; i < batch.length; i++) {
      setProgress({ current: i + 1, total: batch.length });
      const error = await uploadOne(batch[i], folderId, category);
      if (!error) {
        queue.drop(batch[i].id);
        sentTags.push(...batch[i].tags);
        setUploadedCount((n) => n + 1);
      } else {
        queue.setPhotos((prev) => prev.map((p) => (p.id === batch[i].id ? { ...p, error } : p)));
      }
    }
    setProgress(null);
    queryClient.invalidateQueries({ queryKey: queryKeys.adminFolderPhotos(folderId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.tagsPublic });
    refreshTrips(queryClient);
    return sentTags;
  };

  return { ...queue, toggle, setTags, upload, progress, uploadedCount };
}
