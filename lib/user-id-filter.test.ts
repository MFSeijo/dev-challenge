import { describe, expect, it } from "vitest";
import { parseUserIdFilter } from "@/lib/user-id-filter";

describe("parseUserIdFilter", () => {
  it.each(["", "   "])("treats %j as a request for every post", (input) => {
    expect(parseUserIdFilter(input)).toEqual({ kind: "all" });
  });

  it.each([
    ["3", "3"],
    ["10", "10"],
    [" 3 ", "3"],
  ])("searches user %j as %j", (input, userId) => {
    expect(parseUserIdFilter(input)).toEqual({ kind: "user", userId });
  });

  it("drops leading zeros", () => {
    expect(parseUserIdFilter("007")).toEqual({ kind: "user", userId: "7" });
  });

  it("keeps every digit of a long number instead of rounding it", () => {
    const twentyNines = "9".repeat(20);

    expect(parseUserIdFilter(twentyNines)).toEqual({
      kind: "user",
      userId: twentyNines,
    });
  });

  it.each(["0", "00", "-3", "+3", "3.0", "1e3", "abc", "3a", "٣"])(
    "rejects %j as not a positive whole number",
    (input) => {
      expect(parseUserIdFilter(input)).toEqual({ kind: "invalid" });
    },
  );
});
