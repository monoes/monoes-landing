import type { Metadata } from "next";
import Link from "next/link";
import { PageTop } from "@/components/site/PageTop";
import { getAllBlogPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog: how we build with AI agents",
  description: "Release notes in plain words, case studies and what we learned building Monomind, Mono Agent and the digital workers we run for clients.",
  alternates: {
    canonical: "/blog",
    types: { "application/rss+xml": "/blog/rss.xml" },
  },
};

export default function BlogIndexPage() {
  const all = getAllBlogPosts();
  const featured = all.find((p) => p.featured) ?? all[0];
  const posts = [featured, ...all.filter((p) => p !== featured)];

  return (
    <>
      <PageTop
        title={
          <>
            Notes from <b>the workshop.</b>
          </>
        }
        sub="What we build with AI agents, how it works, and what broke along the way."
      />
      <section className="st-sec wrap">
        <ul className="st-posts">
          {posts.map((post, i) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here */}
                <img src={post.coverImage.src} alt="" width={960} height={540} loading={i ? "lazy" : "eager"} />
                <div>
                  <h2>{post.title}</h2>
                  <p>{post.excerpt}</p>
                  <small>
                    {post.date}, {post.readTime}
                  </small>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
