import { describe, expect, it } from "vitest";
import { displayPrice, orderPhone, telHref } from "@/lib/books";

describe("book ordering", () => {
  it("builds a telephone link only from a real number", () => {
    expect(telHref("050-123-4567")).toBe("tel:0501234567");
    expect(telHref("+972 50 123 4567")).toBe("tel:+972501234567");
    expect(telHref("javascript:alert(1)")).toBe("");
    expect(telHref("123")).toBe("");
  });

  it("uses the book number before the shared number", () => {
    expect(orderPhone("052-2222222", "050-1111111")).toBe("052-2222222");
    expect(orderPhone("  ", "050-1111111")).toBe("050-1111111");
  });

  it("shows a shekel sign for a plain amount and leaves other text as written", () => {
    expect(displayPrice("89")).toBe("₪89");
    expect(displayPrice("")).toBe("");
    expect(displayPrice("לפי הזמנה")).toBe("לפי הזמנה");
  });
});
