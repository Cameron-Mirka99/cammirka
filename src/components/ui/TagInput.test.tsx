import { useState } from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TagInput } from "./TagInput";

function Harness() {
  const [tags, setTags] = useState<string[]>([]);
  return (
    <>
      <TagInput value={tags} onChange={setTags} suggestions={["Eagle"]} />
      <output>{tags.join("|")}</output>
    </>
  );
}

const typeInField = async (text: string) => {
  render(<Harness />);
  await userEvent.type(screen.getByRole("textbox"), text);
};

describe("TagInput", () => {
  it("adds an existing tag, with its casing, when the field is left", async () => {
    await typeInField("eagle");
    await userEvent.tab();
    expect(screen.getByRole("status")).toHaveTextContent("Eagle");
  });

  it("does not create a new tag on Enter or blur, and warns", async () => {
    await typeInField("egale{Enter}");
    await userEvent.tab();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(screen.getByText(/is not added/)).toBeInTheDocument();
  });

  it("adds the top match on Enter", async () => {
    await typeInField("eag{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("Eagle");
  });

  it("creates a new tag through the Create option", async () => {
    await typeInField("Osprey");
    await userEvent.click(screen.getByRole("button", { name: /create/i }));
    expect(screen.getByRole("status")).toHaveTextContent("Osprey");
  });
});
