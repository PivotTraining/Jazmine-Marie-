"use client";

import { useState, type FormEvent } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { SOCIAL_LINKS } from "@/lib/constants";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: new FormData(e.currentTarget).get("name"),
          email: new FormData(e.currentTarget).get("email"),
          subject: new FormData(e.currentTarget).get("subject"),
          message: new FormData(e.currentTarget).get("message"),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to send");
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "min-h-12 w-full rounded-lg border border-warm-400 bg-white px-4 py-3 text-warm-900 placeholder:text-warm-500 focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500";

  return (
    <>
      <section className="bg-warm-50">
        <div className="mx-auto max-w-7xl px-6 py-14 md:py-24 lg:px-8">
          <p className="text-base font-medium text-warm-500">
            Get In Touch
          </p>
          <h1 className="mt-3 text-[2.8rem] leading-[1.03] text-warm-900 md:text-6xl">
            Let&apos;s{" "}
            connect
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-warm-700">
            Whether you have a question, want to collaborate, or just want to
            say hello — I&apos;d love to hear from you.
          </p>
        </div>
      </section>

      <Section variant="default" size="lg">
        <div className="grid lg:grid-cols-5 gap-12 lg:gap-16">
          {/* Contact Info */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-semibold text-warm-800">
              Other ways to reach me
            </h2>
            <div className="mt-6 space-y-5">
              <div>
                <div>
                  <p className="font-medium text-warm-900">
                    Email
                  </p>
                  <p className="text-warm-500">
                    hello@jazminemarie.com
                  </p>
                </div>
              </div>
              <div>
                <div>
                  <p className="font-medium text-warm-900">
                    Instagram
                  </p>
                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-pink-600 underline underline-offset-2 hover:text-pink-700"
                  >
                    @jazminemarie
                  </a>
                </div>
              </div>
              <div>
                <div>
                  <p className="font-medium text-warm-900">
                    Facebook
                  </p>
                  <a
                    href={SOCIAL_LINKS.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-pink-600 underline underline-offset-2 hover:text-pink-700"
                  >
                    Jazmine Marie
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-10 border-t border-warm-200 pt-6">
              <h3 className="font-semibold text-warm-800">
                Looking to book Jazmine for an event?
              </h3>
              <p className="mt-2 text-warm-700">
                Head over to the{" "}
                <a
                  href="/speaking"
                  className="text-pink-600 underline underline-offset-2 hover:text-pink-700 font-medium"
                >
                  Speaking page
                </a>{" "}
                for details and the booking inquiry form.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-3">
            {submitted ? (
              <div className="border-t-2 border-warm-900 py-8">
                <CheckCircle2 className="mb-4 h-10 w-10 text-pink-600" />
                <h3 className="text-2xl font-semibold text-warm-800">
                  Message sent!
                </h3>
                <p className="mt-2 text-warm-500">
                  Thank you for reaching out. I&apos;ll get back to you as soon as I can.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                {error && (
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-sm">
                    <AlertCircle className="h-5 w-5 flex-shrink-0" />
                    {error}
                  </div>
                )}
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-1.5 block font-medium text-warm-900"
                    >
                      Name *
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      placeholder="Your name"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block font-medium text-warm-900"
                    >
                      Email *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="mb-1.5 block font-medium text-warm-900"
                  >
                    Subject
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    placeholder="What's this about?"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="mb-1.5 block font-medium text-warm-900"
                  >
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={6}
                    placeholder="Share what's on your mind..."
                    className={inputClass}
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? (
                    "Sending..."
                  ) : (
                    <>
                      Send Message <Send className="h-5 w-5" />
                    </>
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </Section>
    </>
  );
}
