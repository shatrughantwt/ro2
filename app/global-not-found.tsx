import Link from "next/link";

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <head>
        <title>Page not found | Shape Squad</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
        <style>{`
          *{box-sizing:border-box}
          body{margin:0;min-height:100svh;display:grid;place-items:center;padding:24px;background:#f6f5f0;color:#121212;font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
          main{width:min(560px,100%);background:#fff;border:1px solid #e2ded2;border-radius:18px;padding:clamp(28px,6vw,48px);box-shadow:0 18px 50px rgba(0,0,0,.08);text-align:left}
          .brand{display:flex;align-items:center;gap:10px;font-weight:800;letter-spacing:-.02em;margin-bottom:28px}
          .brand img{width:40px;height:40px;border-radius:8px;object-fit:contain}
          .code{font-size:.78rem;letter-spacing:.18em;text-transform:uppercase;color:#067a5b;font-weight:700;margin:0 0 10px}
          h1{font-size:clamp(1.8rem,4vw,2.5rem);line-height:1.15;margin:0 0 14px;letter-spacing:-.03em}
          p{color:#59625f;margin:0 0 28px;max-width:42ch}
          nav{display:flex;gap:10px;flex-wrap:wrap}
          a{display:inline-block;border-radius:8px;padding:10px 20px;font-weight:600;text-decoration:none;border:1px solid #d5deda;color:#121212}
          a.primary{background:#cc3a1d;border-color:#cc3a1d;color:#fff}
          a:hover{filter:brightness(.96)}
        `}</style>
      </head>
      <body>
        <main>
          <div className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo.svg" alt="" />
            Shape Squad
          </div>
          <p className="code">404 — Page not found</p>
          <h1>This page skipped leg day.</h1>
          <p>
            The link you followed does not exist. Head back home, read the blog, or browse the
            store.
          </p>
          <nav>
            <Link className="primary" href="/">
              Home
            </Link>
            <Link href="/blog">Blog</Link>
            <Link href="/store">Store</Link>
          </nav>
        </main>
      </body>
    </html>
  );
}
