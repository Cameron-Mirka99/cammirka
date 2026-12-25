import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import UploadPage from "./page";

const uploadImage = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/photos", () => ({ uploadImage }));
vi.mock("@/lib/query/useAdminFolders", () => ({ useAdminFolders: () => ({ data: [] }) }));
vi.mock("@/lib/query/useTags", () => ({ usePopularTagLabels: () => ({ labels: ["Wildlife", "Cardinal", "Heron"], counts: new Map() }) }));
// jsdom has no canvas, so skip the real thumbnail step.
vi.mock("@/lib/upload/buildUploadPayload", () => ({
  buildUploadPayload: async (file: File, tags: string[]) => ({ imageName: file.name, tags }),
  exceedsUploadLimit: () => false,
  requestByteSize: () => 1,
  getUploadLimitBytes: () => 1,
  formatBytes: String,
}));

describe("UploadPage", () => {
  it("combines bulk tags with per-photo tags and keeps failures queued", async () => {
    URL.createObjectURL = () => "blob:preview";
    URL.revokeObjectURL = () => {};
    uploadImage.mockResolvedValueOnce({ ok: true }).mockResolvedValueOnce({ ok: false, message: "Nope" });
    const { container } = render(
      <QueryClientProvider client={new QueryClient()}>
        <UploadPage />
      </QueryClientProvider>
    );
    const image = (name: string) => new File(["x"], name, { type: "image/jpeg" });

    await userEvent.upload(container.querySelector("input[type=file]")!, [image("a.jpg"), image("b.jpg")]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Wildlife" })); // both selected
    await userEvent.type(screen.getByRole("textbox", { name: "Tags for a.jpg" }), "card{Enter}");
    await userEvent.type(screen.getByRole("textbox", { name: "Tags for b.jpg" }), "heron{Enter}");
    await userEvent.selectOptions(screen.getAllByRole("combobox")[0], "public");
    await userEvent.click(screen.getByRole("button", { name: /upload 2 files/i }));

    expect(uploadImage.mock.calls.map(([, p]) => [p.imageName, p.tags])).toEqual([
      ["a.jpg", ["Cardinal", "Wildlife"]],
      ["b.jpg", ["Heron", "Wildlife"]],
    ]);
    expect(await screen.findByText("Nope")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /upload 1 file/i })).toBeInTheDocument();
  });
});
