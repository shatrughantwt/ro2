import type { Metadata } from "next";
import { poppins } from "@/lib/fonts";
import { BlogFooter, BlogHeader } from "@/components/blog/BlogChrome";
import "./blog.css";
import "../card-select.css";

export const metadata: Metadata = {
  title: {
    default: "Shape Squad Blog — Training, nutrition and motivation",
    template: "%s | Shape Squad Blog",
  },
  description:
    "Workout guides, food tips and gear for people who want to train regularly and enjoy it.",
  icons: { icon: "/images/logo.svg" },
};

const themeScript = `try{var t=localStorage.getItem('ss-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.variable}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <BlogHeader />
        {children}
        <BlogFooter />
      </body>
    </html>
  );
}
