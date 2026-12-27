import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/home/ContactForm";
import { HeroImage } from "@/components/home/HeroImage";
import { JoinDialog } from "@/components/home/JoinDialog";
import { Particles } from "@/components/home/Particles";
import { Preloader } from "@/components/home/Preloader";
import { RevealEffects, TiltManager } from "@/components/home/RevealEffects";
import { SiteNav } from "@/components/home/SiteNav";
import { StatCounters } from "@/components/home/StatCounters";
import { SITE } from "@/lib/site";
import { getGymMedia, getTestimonials } from "@/lib/data/gym";

const PROGRAMS = [
  {
    icon: "🔥",
    title: "Strength & Muscle",
    text: "Progressive overload training focused on building raw strength and lean muscle mass. Free weights, barbells, and machines.",
  },
  {
    icon: "⚡",
    title: "Fat Loss & Cardio",
    text: "High-intensity cardio programs and structured fat-burning routines. Treadmills, bikes, and circuit training available.",
  },
  {
    icon: "👑",
    title: "Personal Training",
    text: "One-on-one sessions with a dedicated coach. Custom plan, constant accountability, and real results.",
  },
  {
    icon: "🌸",
    title: "Ladies Fitness",
    text: "A fully private ladies-only zone. Toning, strength, cardio — in a supportive environment without distraction.",
  },
  {
    icon: "🥊",
    title: "Functional Training",
    text: "Core stability, mobility work, and functional movement patterns to improve everyday performance.",
  },
  {
    icon: "🍎",
    title: "Nutrition Guidance",
    text: "Basic nutrition advice and meal planning support from our coaches to complement your training results.",
  },
];

const MARQUEE = [
  "Strength Training",
  "Weight Loss",
  "Ladies Section",
  "Gents Section",
  "Personal Training",
  "Cardio Zone",
  "Muscle Building",
  "Fitness Lifestyle",
];

const PLANS = [
  {
    name: "Monthly",
    period: "Call us for pricing",
    featured: false,
    features: ["Full gym access", "Ladies or Gents section", "Cardio equipment", "Locker room"],
  },
  {
    name: "3-Month Bundle",
    period: "Best value · Call for rates",
    featured: true,
    features: [
      "Full gym access",
      "Ladies or Gents section",
      "Cardio & weights",
      "Locker room",
      "Discounted rate",
    ],
  },
  {
    name: "Personal Training",
    period: "Packages available",
    featured: false,
    features: [
      "1-on-1 dedicated coach",
      "Custom workout plan",
      "Progress tracking",
      "Nutrition guidance",
      "Flexible scheduling",
    ],
  },
];

const FOOTER_LINKS = {
  "Quick Links": [
    ["About Us", "#about"],
    ["Programs", "#programs"],
    ["Membership", "#membership"],
    ["Contact", "#contact"],
  ],
  Programs: [
    ["Strength Training", "#programs"],
    ["Personal Training", "#programs"],
    ["Ladies Fitness", "#programs"],
    ["Cardio", "#programs"],
  ],
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ join?: string }>;
}) {
  const params = await searchParams;
  let gymMedia: Awaited<ReturnType<typeof getGymMedia>> = [];
  let testimonials: Awaited<ReturnType<typeof getTestimonials>> = [];
  try { [gymMedia, testimonials] = await Promise.all([getGymMedia(), getTestimonials()]); } catch { /* Keep the home page available before the gym content migration is applied. */ }
  const facilityMedia = gymMedia.filter((item) => item.visible);
  const memberStories = testimonials.filter((item) => item.visible);

  return (
    <>
      <Preloader />
      <Particles />
      <SiteNav />
      <RevealEffects />
      <TiltManager />

      <section id="hero">
        <HeroImage />
        <div className="hero-glow" />

        <div className="hero-content">
          <div className="hero-text">
            <div className="hero-eyebrow hero-tagline">{SITE.tagline}</div>
            <h1>
              <span className="line-white">TRANSFORM</span>
              <span className="line-gradient">YOUR BODY.</span>
              <span className="line-white">ELEVATE</span>
              <span className="line-gradient">YOUR LIFE.</span>
            </h1>
            <p className="hero-sub">
              Shape Squad Fitness Centre in Anantpur, Rewa — strength training, cardio, and coaching
              in a focused, welcoming space.
            </p>
            <div className="hero-actions">
              <a href="#membership" className="btn-primary">
                Explore Plans →
              </a>
              <a href="#services" className="btn-outline">
                Other Services
              </a>
            </div>
          </div>

          <div className="hero-3d-scene">
            <div className="cube-wrapper">
              <div className="cube-face front">
                <Image src="/images/logo.svg" alt="Shape Squad Logo" width={280} height={280} />
              </div>
              <div className="cube-face back">
                <Image
                  src="/images/gym_weights.png"
                  alt="Weight Training Area"
                  width={280}
                  height={280}
                />
              </div>
              <div className="cube-face right">
                <Image src="/images/gym_cardio.png" alt="Cardio Zone" width={280} height={280} />
              </div>
              <div className="cube-face left">
                <Image
                  src="/images/gym_training.png"
                  alt="Personal Training"
                  width={280}
                  height={280}
                />
              </div>
              <div className="cube-shadow" />
            </div>
          </div>
        </div>

        <div className="scroll-indicator">
          <span>Scroll</span>
          <div className="scroll-line" />
        </div>
      </section>

      <div className="marquee-section">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((item, index) => (
            <span className="marquee-item" key={`${item}-${index}`}>
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="stats-section">
        <StatCounters />
      </div>

      <section id="about">
        <div className="container">
          <div className="about-grid">
            <div className="about-text">
              <div className="section-label reveal">Who We Are</div>
              <h2 className="reveal">
                More Than a Gym.
                <br />
                <span className="accent">A Lifestyle.</span>
              </h2>
              <p className="reveal">
                Shape Squad Fitness Centre in Anantpur, Rewa offers room to train at every level,
                whether you are learning the basics or working toward a new personal record.
              </p>
              <p className="reveal">
                Train in dedicated ladies&apos; and gents&apos; sections, join a group class, or ask a
                trainer for help with your plan. The aim is simple: make it easier to show up
                consistently.
              </p>
              <div className="about-tags reveal">
                {[
                  "Free Weights",
                  "Cardio Zone",
                  "Ladies Section",
                  "Group Classes",
                  "Personal Training",
                  "Locker Rooms",
                ].map((tag) => (
                  <span className="tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="about-cards">
              <div className="about-card-3d reveal-3d">
                <h3>
                  <div className="card-icon">🏋️</div> Dedicated Sections
                </h3>
                <p>
                  Fully separate ladies and gents training areas with complete equipment sets for a
                  comfortable, focused workout environment.
                </p>
              </div>
              <div className="about-card-3d reveal-3d">
                <h3>
                  <div className="card-icon">💪</div> Expert Coaching
                </h3>
                <p>
                  Ask a trainer for help planning sessions around your goals, from building strength
                  to improving stamina.
                </p>
              </div>
              <div className="about-card-3d reveal-3d">
                <h3>
                  <div className="card-icon">📍</div> Prime Location
                </h3>
                <p>
                  Conveniently located in Anantpur, Rewa, Madhya Pradesh — easy to reach, with
                  parking available for all members.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="programs">
        <div className="container">
          <div className="programs-header">
            <div>
              <div className="section-label reveal">What We Offer</div>
              <h2 className="reveal">
                Train With <span className="accent">Purpose.</span>
              </h2>
            </div>
            <p className="reveal">
              Choose strength training, cardio, or a class that fits your schedule and goals.
            </p>
          </div>
          <div className="programs-grid">
            {PROGRAMS.map((program, index) => (
              <div className="prog-card reveal-3d" key={program.title}>
                <span className="prog-num">{String(index + 1).padStart(2, "0")}</span>
                <div className="prog-icon-box">{program.icon}</div>
                <h3>{program.title}</h3>
                <p>{program.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="services">
        <div className="container">
          <div className="section-label reveal">More from Shape Squad</div>
          <h2 className="reveal">
            Other <span className="accent">Services.</span>
          </h2>
          <div className="other-services-grid">
            <Link className="prog-card reveal-3d other-service-card" href="/blog">
              <span className="prog-num">01</span>
              <div className="prog-icon-box">📝</div>
              <h3>Fitness Blog</h3>
              <p>Read practical articles on training, recovery, and nutrition.</p>
              <span className="other-service-link">Read the Blog →</span>
            </Link>
            <Link className="prog-card reveal-3d other-service-card" href="/store">
              <span className="prog-num">02</span>
              <div className="prog-icon-box">🛍️</div>
              <h3>Store</h3>
              <p>Browse fitness essentials and products selected for your training routine.</p>
              <span className="other-service-link">Visit the Store →</span>
            </Link>
          </div>
        </div>
      </section>

      <section id="showcase">
        <div className="container">
          <div className="section-label reveal">Our Facility</div>
          <h2 className="reveal">
            See the <span className="accent">Space.</span>
          </h2>
          <div className="showcase-grid">
            {(facilityMedia.length ? facilityMedia : [
              ["/images/hero.png", "Shape Squad Training Floor", "Training Floor", "State-of-the-art equipment"],
              ["/images/gym_weights.png", "Weight Training Zone", "Weight Zone", "Full dumbbell & barbell setup"],
              ["/images/gym_cardio.png", "Cardio Zone", "Cardio Zone", "Treadmills, bikes & more"],
            ] as const).map((item, index) => {
              const title = "title" in item ? item.title : item[2];
              const src = "url" in item ? item.url : item[0];
              const alt = "altText" in item ? item.altText : item[1];
              const caption = "caption" in item ? item.caption : item[3];
              const type = "mediaType" in item ? item.mediaType : "image";
              return <div className="showcase-item reveal-3d" key={`${title}-${index}`}>
                {type === "video" ? <video src={src} aria-label={alt || title} controls muted playsInline /> : <Image src={src} alt={alt} fill sizes="(max-width: 768px) 100vw, 33vw" unoptimized={src.startsWith("http")} />}
                <div className="showcase-caption"><h3>{title}</h3><p>{caption}</p></div>
              </div>;
            })}
          </div>
        </div>
      </section>

      {memberStories.length ? <section id="testimonials" className="gym-testimonials"><div className="container"><div className="section-label reveal">Member Stories</div><h2 className="reveal">Real people. <span className="accent">Real progress.</span></h2><div className="gym-testimonial-grid">{memberStories.map((item) => <article className="gym-testimonial-card reveal-3d" key={item.id}>{item.imageUrl ? <Image src={item.imageUrl} alt="" width={64} height={64} unoptimized={item.imageUrl.startsWith("http")}/> : <span className="gym-quote-mark" aria-hidden="true">“</span>}<blockquote>{item.quote}</blockquote><strong>{item.name}</strong>{item.detail ? <small>{item.detail}</small> : null}</article>)}</div></div></section> : null}

      <section id="membership">
        <div className="container">
          <div className="section-label reveal">Pricing Plans</div>
          <h2 className="reveal">
            Simple, <span className="accent">Affordable</span> Membership.
          </h2>
          <p
            className="reveal"
            style={{ color: "var(--grey)", maxWidth: 500, lineHeight: 1.8, marginTop: 12 }}
          >
            No hidden fees. No contracts you can&apos;t exit. Get quality training at a fair price.
            Contact us for current rates.
          </p>
          <div className="plans-grid">
            {PLANS.map((plan) => (
              <div className={`plan-card reveal-3d${plan.featured ? " featured" : ""}`} key={plan.name}>
                {plan.featured ? <div className="plan-badge">Most Popular</div> : null}
                <div className="plan-name">{plan.name}</div>
                <div className="plan-price">
                  <sup>INR</sup> —
                </div>
                <div className="plan-period">{plan.period}</div>
                <div className="plan-divider" />
                <ul className="plan-features">
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <a href={`tel:${SITE.phoneE164}`} className="btn-plan">
                  Enquire Now
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contact">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-headline">
              <div className="section-label reveal">Find Us</div>
              <h2 className="reveal">
                Start Your
                <br />
                <span className="accent">Journey Today.</span>
              </h2>
              <p className="reveal" style={{ marginTop: 12 }}>
                Walk in, call, or message us. Our team is ready to welcome you and help you find the
                right plan.
              </p>
              <div className="contact-details">
                <div className="contact-item reveal">
                  <div className="contact-icon">📍</div>
                  <div className="contact-info">
                    <strong>Location</strong>
                    <span>{SITE.location}</span>
                  </div>
                </div>
                <div className="contact-item reveal">
                  <div className="contact-icon">📞</div>
                  <div className="contact-info">
                    <strong>Phone / WhatsApp</strong>
                    <a href={`tel:${SITE.phoneE164}`}>{SITE.phoneDisplay}</a>
                  </div>
                </div>
                <div className="contact-item reveal">
                  <div className="contact-icon">✉️</div>
                  <div className="contact-info">
                    <strong>Email</strong>
                    <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                  </div>
                </div>
                <div className="contact-item reveal">
                  <div className="contact-icon">📸</div>
                  <div className="contact-info">
                    <strong>Instagram</strong>
                    <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">
                      @shape__squad
                    </a>
                  </div>
                </div>
              </div>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>

      <footer>
        <div className="container">
          <div className="footer-top">
            <div className="footer-brand">
              <div className="footer-brand-logo">
                <Image src="/images/logo.svg" alt="Shape Squad" width={48} height={48} />
                <div className="footer-brand-name">
                  SHAPE <span>SQUAD</span>
                </div>
              </div>
              <p>
                {SITE.tagline}
                <br />
                {SITE.location}
              </p>
            </div>
            {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
              <div className="footer-col" key={heading}>
                <h4>{heading}</h4>
                {links.map(([label, href]) => (
                  <a href={href} key={label}>
                    {label}
                  </a>
                ))}
              </div>
            ))}
            <div className="footer-col">
              <h4>Contact</h4>
              <a href={`tel:${SITE.phoneE164}`}>{SITE.phoneDisplay}</a>
              <a href={`mailto:${SITE.email}`}>Email Us</a>
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              <a href={SITE.facebook} target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
              <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
              <a href={SITE.youtube} target="_blank" rel="noopener noreferrer">
                YouTube
              </a>
            </div>
          </div>
          <div className="footer-bottom">
            <div className="footer-copy">
              © 2026 {SITE.name}. {SITE.location}. All rights reserved.
            </div>
            <div className="footer-socials">
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Instagram">
                IG
              </a>
              <a href={`mailto:${SITE.email}`} className="social-link" aria-label="Email">
                EM
              </a>
              <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className="social-link" aria-label="WhatsApp">
                WA
              </a>
              <a href={SITE.facebook} target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Facebook">
                FB
              </a>
              <a href={SITE.youtube} target="_blank" rel="noopener noreferrer" className="social-link" aria-label="YouTube">
                YT
              </a>
            </div>
          </div>
        </div>
      </footer>

      <a
        href={SITE.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className="wa-float"
        title="Chat on WhatsApp"
        aria-label="WhatsApp"
      >
        <svg viewBox="0 0 24 24" width="32" height="32" fill="white" xmlns="http://www.w3.org/2000/svg">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
        </svg>
      </a>

      <JoinDialog initiallyOpen={params.join === "1"} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "HealthClub",
            name: SITE.name,
            slogan: SITE.tagline,
            description:
              "Shape Squad Fitness Centre — premium ladies and gents gym in Anantpur, Rewa, Madhya Pradesh offering strength training, cardio and personal coaching.",
            address: {
              "@type": "PostalAddress",
              streetAddress: SITE.streetAddress,
              addressLocality: SITE.locality,
              addressRegion: SITE.region,
              postalCode: SITE.postalCode,
              addressCountry: SITE.country,
            },
            telephone: SITE.phoneDisplay,
            email: SITE.email,
            sameAs: [SITE.instagram, SITE.facebook, SITE.youtube],
          }),
        }}
      />
    </>
  );
}
