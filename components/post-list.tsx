import { PostCard } from "@/components/post-card";
import type { Post } from "@/lib/types";

export function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <li key={post.id}>
          <PostCard post={post} />
        </li>
      ))}
    </ul>
  );
}
