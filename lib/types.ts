export type Post = {
  userId: number;
  id: number;
  title: string;
  body: string;
};

// What the user ID box asks for. `userId` is digits only, without leading
// zeros, and is never turned into a number (see assumptions.md).
export type UserIdFilter =
  | { kind: "all" }
  | { kind: "user"; userId: string }
  | { kind: "invalid" };
