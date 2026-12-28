import { BlogFooter, BlogHeader } from "@/components/blog/BlogChrome";

export default function PublicBlogLayout({ children }: { children: React.ReactNode }) {
  return <><BlogHeader />{children}<BlogFooter /></>;
}
