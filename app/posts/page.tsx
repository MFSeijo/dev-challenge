import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Posts",
};

export default function PostsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Posts</h1>
      <p className="mt-2 text-neutral-600 dark:text-neutral-400">
        The post list is on its way.
      </p>
    </main>
  );
}
