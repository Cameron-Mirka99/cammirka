import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GallerySwitcher, MAX_TABS } from "./GallerySwitcher";

/** `count` galleries named "Shoot A", "Shoot B", and so on. */
const galleries = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ folderId: `f${i}`, displayName: `Shoot ${"ABCDEFG"[i]}` }));

describe("GallerySwitcher", () => {
  it("shows every gallery as a tab when there are only a few", () => {
    const onSelect = vi.fn();
    render(<GallerySwitcher folders={galleries(MAX_TABS)} selectedFolderId="f0" onSelect={onSelect} />);

    expect(screen.getAllByRole("button")).toHaveLength(MAX_TABS);
    expect(screen.getByRole("button", { name: "Shoot A" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Shoot B" }));
    expect(onSelect).toHaveBeenCalledWith("f1");
  });

  it("uses one button that says where you are when there are many", () => {
    render(<GallerySwitcher folders={galleries(MAX_TABS + 1)} selectedFolderId="f1" onSelect={vi.fn()} />);

    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.getByRole("button")).toHaveTextContent(`Gallery 2 of ${MAX_TABS + 1}`);
    expect(screen.getByRole("button")).toHaveTextContent("Shoot B");
  });

  it("searches the list, picks a gallery and closes", () => {
    const onSelect = vi.fn();
    render(<GallerySwitcher folders={galleries(6)} selectedFolderId="f0" onSelect={onSelect} />);

    fireEvent.click(screen.getByRole("button"));
    fireEvent.change(screen.getByPlaceholderText("Search folders…"), { target: { value: "shoot e" } });
    fireEvent.click(screen.getByRole("button", { name: "Shoot E" }));

    expect(onSelect).toHaveBeenCalledWith("f4");
    expect(screen.queryByPlaceholderText("Search folders…")).not.toBeInTheDocument();
  });
});
