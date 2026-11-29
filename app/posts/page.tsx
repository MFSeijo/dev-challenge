import type { Metadata } from "next";
import { PostsView } from "./posts-view";

export const metadata: Metadata = {
  title: "Posts",
};

export default function PostsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Posts</h1>
      <div className="mt-6">
        <PostsView />
      </div>
    </main>
  );
}
