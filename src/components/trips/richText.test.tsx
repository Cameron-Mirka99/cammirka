import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { TripIntro } from "./TripIntro";

const show = (html: string) => render(<TripIntro html={html} />).container.firstElementChild!;

describe("TripIntro", () => {
  it("renders the HTML", () => {
    show('<p>Saw a <strong>moose</strong>. <a href="https://nps.gov" target="_blank">Park</a></p><ul><li>One</li></ul>');
    expect(screen.getByText("moose").tagName).toBe("STRONG");
    expect(screen.getByRole("link", { name: "Park" })).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByRole("listitem")).toHaveTextContent("One");
  });

  it("never renders anything that can run code", () => {
    const intro = show(
      '<p onclick="steal()">Hi</p><script>steal()</script><img src="x.jpg" onerror="steal()">' +
        '<a href=" JavaScript:steal()">bad</a><svg><script>steal()</script></svg><iframe src="javascript:steal()"></iframe>'
    );
    expect(intro.innerHTML).not.toMatch(/steal|<script|<svg|<iframe|javascript:|onerror|onclick/i);
    expect(intro).toHaveTextContent("Hi");
  });

  it("keeps the words inside tags it does not know", () => {
    expect(show("<center><font color='red'>Snow</font></center>")).toHaveTextContent("Snow");
  });

  it("keeps inline styles, tables and secure embeds", () => {
    const intro = show(
      '<p style="text-align: center">Mid</p><table>\n <tr>\n <td>Cell</td></tr></table>' +
        '<iframe src="https://www.youtube.com/embed/x" allowfullscreen></iframe>'
    );
    expect(screen.getByText("Mid")).toHaveStyle({ textAlign: "center" });
    expect(screen.getByRole("cell")).toHaveTextContent("Cell");
    expect(intro.querySelector("iframe")).toHaveAttribute("sandbox");
  });

  it("keeps the line breaks of plain text", () => {
    expect(show("First line\nSecond <em>line</em>")).toHaveClass("whitespace-pre-line");
    expect(show("<p>One</p>\n<p>Two</p>")).not.toHaveClass("whitespace-pre-line");
  });
});
