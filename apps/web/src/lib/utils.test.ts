import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("keeps a text color next to a type scale size", () => {
    expect(cn("text-primary-foreground", "text-button-lg")).toBe(
      "text-primary-foreground text-button-lg",
    );
  });

  it("lets a later size or color win", () => {
    expect(cn("text-body", "text-caption")).toBe("text-caption");
    expect(cn("text-foreground", "text-danger")).toBe("text-danger");
  });
});
