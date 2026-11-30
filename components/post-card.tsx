import type { Post } from "@/lib/types";

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="flex h-full flex-col rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        User {post.userId}
      </p>
      <h2 className="mt-1 text-lg font-semibold first-letter:uppercase">
        {post.title}
      </h2>
      <p className="mt-2 text-neutral-700 first-letter:uppercase dark:text-neutral-300">
        {post.body}
      </p>
    </article>
  );
}
