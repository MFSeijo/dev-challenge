import type { UserIdFilter } from "@/lib/types";

// Digits only, at least one of them not zero. Leading zeros are captured
// outside the group, so "007" gives "7" and "0" does not match.
const POSITIVE_WHOLE_NUMBER = /^0*([1-9]\d*)$/;

export function parseUserIdFilter(input: string): UserIdFilter {
  const value = input.trim();

  if (value === "") {
    return { kind: "all" };
  }

  const match = POSITIVE_WHOLE_NUMBER.exec(value);

  if (!match) {
    return { kind: "invalid" };
  }

  return { kind: "user", userId: match[1] };
}
