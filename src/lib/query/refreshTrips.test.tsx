import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { queryKeys } from "./keys";
import { useUpdatePhotoTagsBatchMutation, useUpdatePhotoTagsMutation } from "./useAdminFolderPhotos";

vi.mock("@/lib/api/tags", () => ({
  updatePhotoTags: vi.fn().mockResolvedValue({}),
  updatePhotoTagsBatch: vi.fn().mockResolvedValue({ results: [] }),
}));

const GALLERY = queryKeys.tripPhotos("Alaska");

/** A client that has already loaded an empty trip gallery and the trips. */
function loadedClient() {
  const client = new QueryClient();
  client.setQueryData(GALLERY, []);
  client.setQueryData(queryKeys.trips, []);
  return client;
}

const isStale = (client: QueryClient, key: readonly unknown[]) => client.getQueryState(key)?.isInvalidated;

describe("tagging photos", () => {
  let client: QueryClient;
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );

  beforeEach(() => {
    client = loadedClient();
  });

  it("marks trip galleries and counts out of date after one photo", async () => {
    const { result } = renderHook(() => useUpdatePhotoTagsMutation("public"), { wrapper });
    await result.current.mutateAsync({ photoKey: "public/a.jpg", tags: ["Alaska"] });
    expect([isStale(client, GALLERY), isStale(client, queryKeys.trips)]).toEqual([true, true]);
  });

  it("does the same after a batch", async () => {
    const { result } = renderHook(() => useUpdatePhotoTagsBatchMutation("public"), { wrapper });
    await result.current.mutateAsync([{ photoKey: "public/a.jpg", tags: ["Alaska"] }]);
    expect([isStale(client, GALLERY), isStale(client, queryKeys.trips)]).toEqual([true, true]);
  });
});
