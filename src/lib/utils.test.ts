/**
 * Tests for the small helpers in utils.ts. Run with: npm test
 */
import { describe, expect, it } from "vitest";
import { checked, moveItem, slugify, text, timeAgo } from "./utils";

describe("slugify", () => {
  it("makes a lowercase, dash-separated slug", () => {
    expect(slugify("Desa Dukuhtengah!")).toBe("desa-dukuhtengah");
    expect(slugify("  SayaBantu.com  ")).toBe("sayabantu-com");
  });
  it("drops accents and returns empty for symbols only", () => {
    expect(slugify("Café Ünïcode")).toBe("cafe-unicode");
    expect(slugify("★ ▶")).toBe("");
  });
});

describe("moveItem", () => {
  it("swaps an item with its neighbour", () => {
    expect(moveItem(["a", "b", "c"], 0, 1)).toEqual(["b", "a", "c"]);
    expect(moveItem(["a", "b", "c"], 2, -1)).toEqual(["a", "c", "b"]);
  });
  it("does nothing past either end and never changes the input", () => {
    const list = ["a", "b"];
    expect(moveItem(list, 0, -1)).toBe(list);
    expect(moveItem(list, 1, 1)).toBe(list);
    moveItem(list, 0, 1);
    expect(list).toEqual(["a", "b"]);
  });
});

describe("form helpers", () => {
  it("reads trimmed text and checkboxes", () => {
    const form = new FormData();
    form.set("title", "  NOTO ");
    form.set("featured", "on");
    expect(text(form, "title")).toBe("NOTO");
    expect(text(form, "missing")).toBe("");
    expect(checked(form, "featured")).toBe(true);
    expect(checked(form, "published")).toBe(false);
  });
});

describe("timeAgo", () => {
  const now = new Date("2026-12-23T12:00:00Z");
  it("gives short relative labels", () => {
    expect(timeAgo("2026-12-23T11:59:30Z", now)).toBe("just now");
    expect(timeAgo("2026-12-23T11:55:00Z", now)).toBe("5 min ago");
    expect(timeAgo("2026-12-23T09:00:00Z", now)).toBe("3 h ago");
    expect(timeAgo("2026-12-12T12:00:00Z", now)).toBe("12 Dec");
  });
});
