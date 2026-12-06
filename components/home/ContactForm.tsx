"use client";

import { type FormEvent, useState } from "react";
import { SITE } from "@/lib/site";

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? "").trim(),
      phone: String(data.get("phone") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      interest: String(data.get("interest") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
      website: String(data.get("website") ?? ""),
    };

    if (!payload.name || !payload.phone) {
      setStatus("error");
      setError("Please add your name and phone number.");
      return;
    }

    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not send your message. Please call us instead.");
      setStatus("sent");
      form.reset();
    } catch (submitError) {
      setStatus("error");
      setError(submitError instanceof Error ? submitError.message : "Could not send your message.");
    }
  }

  return (
    <form className="contact-form reveal-3d" onSubmit={onSubmit} noValidate>
      <div className="form-row">
        <div className="form-group">
          <input type="text" id="input-name" name="name" placeholder="Your Name" autoComplete="name" required />
        </div>
        <div className="form-group">
          <input type="tel" id="input-phone" name="phone" placeholder="Phone Number" autoComplete="tel" required />
        </div>
      </div>
      <div className="form-group">
        <input type="email" id="input-email" name="email" placeholder="Email Address" autoComplete="email" />
      </div>
      <div className="form-group">
        <select id="input-interest" name="interest" defaultValue="">
          <option value="" disabled>
            I&apos;m interested in...
          </option>
          {SITE.interestOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <textarea
          id="input-message"
          name="message"
          rows={4}
          placeholder="Any questions or special requests?"
        />
      </div>
      <div aria-hidden="true" style={{ display: "none" }}>
        <label htmlFor="input-website">Website</label>
        <input id="input-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="btn-submit" id="btn-submit" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Send Message →"}
      </button>
      <p
        id="form-msg"
        role="status"
        aria-live="polite"
        className={status === "error" ? "form-msg form-msg-error" : "form-msg"}
        style={{ display: status === "idle" || status === "sending" ? "none" : "block" }}
      >
        {status === "sent" ? "✓ Message sent! We'll get back to you soon." : error}
      </p>
    </form>
  );
}
