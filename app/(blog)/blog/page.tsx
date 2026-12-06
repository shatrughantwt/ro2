import type { Metadata } from "next";
import { BlogIndex } from "@/components/blog/BlogIndex";
import { getPosts } from "@/lib/data/posts";

export const metadata: Metadata = {
  title: "Blog — Training, nutrition and motivation",
  description:
    "Workout guides, food tips and gear for people who want to train regularly and enjoy it.",
};

export const revalidate = 60;

export default async function BlogPage() {
  const posts = await getPosts();
  return <BlogIndex posts={posts} />;
}
