import type { Metadata } from "next";
import Image from "next/image";
import { Check } from "lucide-react";
import { Section } from "@/components/ui/section";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";
import { SIGNATURE_TOPICS, IMAGES } from "@/lib/constants";
import { SpeakingInquiryForm } from "./inquiry-form";

export const metadata: Metadata = {
  title: "Book Jazmine to Speak",
  description:
    "Book Jazmine Marie for your next conference, retreat, women's event, workshop, or gathering. She speaks on healing, vulnerability, motherhood, identity, and wholeness.",
};

export default function SpeakingPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-warm-900 text-white">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8 lg:py-20">
          <div className="relative aspect-[4/3] overflow-hidden lg:order-last lg:aspect-[5/6] lg:rounded-lg">
            <Image src={IMAGES.speakingEvent3} alt="Jazmine Marie smiling on the mic" fill priority className="object-cover object-[55%_50%]" sizes="(max-width: 1024px) 100vw, 50vw" />
          </div>
          <div className="px-6 py-12 lg:p-0">
            <p className="font-medium text-warm-300">Speaking &amp; Events</p>
            <h1 className="mt-3 text-[2.6rem] leading-[1.03] md:text-6xl lg:text-[4.25rem]">
              She doesn&apos;t just speak. She shifts the room.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-warm-200">
              Jazmine Marie brings a rare combination of warmth, wisdom, and raw
              honesty to every stage she touches. Her talks aren&apos;t performances
              — they&apos;re invitations for women to exhale, feel seen, and leave
              changed.
            </p>
          </div>
        </div>
      </section>

      {/* Signature Topics */}
      <Section variant="default" size="lg">
        <div className="mb-10">
          <p className="text-base font-medium text-warm-500">
            Signature Topics
          </p>
          <h2 className="mt-3 text-4xl leading-[1.05] text-warm-900 md:text-5xl">
            What Jazmine speaks{" "}
            about
          </h2>
        </div>
        <div className="grid border-t border-warm-200 md:grid-cols-2 md:gap-x-12">
          {SIGNATURE_TOPICS.map((topic) => (
            <div
              key={topic}
              className="border-b border-warm-200 py-4"
            >
              <span className="text-xl font-semibold tracking-[-0.015em] text-warm-900">
                {topic}
              </span>
            </div>
          ))}
        </div>
      </Section>

      {/* Speaker Bio */}
      <Section variant="warm" size="lg">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="aspect-[4/5] rounded-lg overflow-hidden order-2 lg:order-1">
            <Image
              src={IMAGES.speakingEvent6}
              alt="Jazmine Marie speaking on stage"
              width={800}
              height={1000}
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="order-1 lg:order-2">
            <h2 className="text-4xl leading-[1.05] text-warm-900 md:text-5xl">
              More than a speaker —{" "}
              a catalyst
            </h2>
            <div className="mt-6 space-y-4 text-warm-700 leading-relaxed">
              <p>
                Jazmine Marie is a host, speaker, and women&apos;s wellness voice
                whose work lives at the intersection of faith, healing, and
                emotional intelligence. She has spoken at conferences, women&apos;s
                retreats, church events, corporate wellness workshops, and
                community gatherings.
              </p>
              <p>
                What makes Jazmine different is her ability to hold space. She
                doesn&apos;t deliver motivational soundbites — she creates
                environments where women feel safe enough to be honest, brave
                enough to feel, and empowered enough to start healing.
              </p>
              <p>
                As the founder of OvercomeHER Circle, Jazmine brings deep
                community-building expertise and a genuine understanding of what
                women need — not more advice, but more space to become.
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* Ideal Audiences & What to Book For */}
      <Section variant="default" size="lg">
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-3xl text-warm-900">
              Ideal Audiences
            </h2>
            <ul className="mt-5 divide-y divide-warm-200 border-y border-warm-200">
              {[
                "Women's conferences & retreats",
                "Church events & ministry gatherings",
                "Corporate wellness & employee resource groups",
                "Nonprofit galas & community events",
                "Mother-daughter events",
                "Small group workshops & panels",
                "Podcast & media appearances",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 py-3 text-warm-800"
                >
                  <Check className="mt-1 h-5 w-5 flex-shrink-0 text-pink-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-3xl text-warm-900">
              What You Get
            </h2>
            <ul className="mt-5 divide-y divide-warm-200 border-y border-warm-200">
              {[
                "A keynote or breakout session tailored to your audience",
                "Pre-event consultation call",
                "Customized talk around your event theme",
                "Interactive elements (Q&A, guided exercises, prayer)",
                "Social media promotion of the event",
                "Post-event follow-up resources for attendees",
                "Optional workshop or small group add-on",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 py-3 text-warm-800"
                >
                  <Check className="mt-1 h-5 w-5 flex-shrink-0 text-pink-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* Event Photos */}
      <Section variant="warm" size="md">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          {[
            { src: IMAGES.speakingEvent1, alt: "Jazmine hosting Valentine's event with heart balloons", position: "center", tall: false },
            { src: IMAGES.speakingEvent2, alt: "Jazmine speaking in hot pink with women laughing", position: "center", tall: false },
            { src: IMAGES.speakingEvent4, alt: "Jazmine presenting Overcoming Shame to become an OvercomeHER", position: "center", tall: false },
            { src: IMAGES.jazmineSpeakerCta, alt: "Jazmine speaking in hot pink on stage", position: "center", tall: false },
            { src: IMAGES.speakingEvent5, alt: "Jazmine waving to the room from the stage", position: "center", tall: true },
          ].map((img) => (
            <div
              key={img.alt}
              className={`overflow-hidden rounded-lg ${img.tall ? "col-span-2 aspect-[4/3] md:col-span-1 md:aspect-[3/2]" : "aspect-square md:aspect-[3/2]"}`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                width={600}
                height={img.tall ? 800 : 340}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </Section>

      {/* Inquiry Form */}
      <Section variant="warm" size="lg">
        <div className="max-w-3xl">
          <div className="mb-10">
            <p className="text-base font-medium text-warm-500">
              Get In Touch
            </p>
            <h2 className="mt-3 text-4xl leading-[1.05] text-warm-900 md:text-5xl">
              Book Jazmine for your{" "}
              event
            </h2>
            <p className="mt-4 text-lg text-warm-700">
              Fill out the form below and we&apos;ll be in touch within 48 hours.
            </p>
          </div>
          <SpeakingInquiryForm />
        </div>
      </Section>
    </>
  );
}
