import { describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PhotoGrid } from "./PhotoGrid";
import type { Photo } from "@/lib/api/types";

const photo: Photo = { key: "folder/fox.jpg", url: "https://example.com/fox.jpg" };

describe("PhotoGrid -> viewer showDownload wiring", () => {
  it("renders a Download button when showDownload is true", async () => {
    render(<PhotoGrid photos={[photo]} showDownload />);
    await userEvent.click(screen.getByRole("button", { name: /fox/i }));
    expect(screen.getByRole("button", { name: /download/i })).toBeInTheDocument();
  });

  it("does not render a Download button when showDownload is false", async () => {
    render(<PhotoGrid photos={[photo]} showDownload={false} />);
    await userEvent.click(screen.getByRole("button", { name: /fox/i }));
    expect(screen.queryByRole("button", { name: /download/i })).not.toBeInTheDocument();
  });
});

describe("PhotoGrid -> viewer keyboard", () => {
  it("closes the viewer when Escape is pressed", async () => {
    render(<PhotoGrid photos={[photo]} />);
    await userEvent.click(screen.getByRole("button", { name: /fox/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    // Closing waits for the return animation before unmounting.
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument(), {
      timeout: 2000,
    });
  });
});
