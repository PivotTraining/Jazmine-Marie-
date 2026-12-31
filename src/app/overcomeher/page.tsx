import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";
import { Wordmark } from "@/components/wordmark";
import { CIRCLE_ROOMS, MEMBERSHIP, IMAGES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "OvercomeHER Circle",
  description:
    "OvercomeHER Circle is a healing-centered membership community for women doing the real work of growth, healing, and becoming whole.",
};

export default function OvercomeHERPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-warm-900 text-white">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16 lg:px-8 lg:py-20">
          <div className="relative aspect-[4/3] overflow-hidden lg:order-last lg:aspect-[4/5] lg:rounded-lg">
            <Image src={IMAGES.jazmineSpeakerCta} alt="Jazmine speaking at an OvercomeHER event" fill priority className="object-cover object-[62%_50%]" sizes="(max-width: 1024px) 100vw, 45vw" />
          </div>
          <div className="px-6 py-12 lg:p-0">
            <Wordmark onDark className="text-2xl md:text-3xl" />
            <h1 className="mt-5 text-[2.6rem] leading-[1.03] md:text-6xl lg:text-[4.25rem]">
              A community for women who are done pretending they&apos;re fine
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-warm-200">
              OvercomeHER Circle is a healing-centered membership community where
              women come to do the real work of healing, growing, and stepping into
              who they were always meant to be.
            </p>
            <div className="mt-8">
              <Link href="/overcomeher/membership">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  See the Membership <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* What is OvercomeHER */}
      <Section variant="default" size="lg">
        <AnimateOnScroll animation="fade-up">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <h2 className="text-4xl leading-[1.05] text-warm-900 md:text-5xl">
              This isn&apos;t another{" "}
              online group
            </h2>
            <div className="space-y-6 text-lg leading-relaxed text-warm-700">
              <p>
                There are a thousand communities online telling you to &ldquo;level up&rdquo;
                and &ldquo;boss up.&rdquo; OvercomeHER isn&apos;t one of them.
              </p>
              <p>
                This is a space for women who are tired of performing strength and
                ready to actually build it. Women who know that real growth starts
                with being honest with yourself, with God, and with a circle of women
                who won&apos;t let you stay stuck.
              </p>
              <p>
                Inside OvercomeHER, we journal through the hard things. We pray
                through the heavy things. We learn from women who&apos;ve walked
                the road. And we hold space for each other, because healing
                wasn&apos;t meant to happen alone.
              </p>
            </div>
          </div>
        </AnimateOnScroll>
      </Section>

      {/* Who It's For */}
      <Section variant="warm" size="lg">
        <AnimateOnScroll animation="fade-up">
          <div className="mb-10">
            <p className="text-base font-medium text-warm-500">
              Is This For You?
            </p>
            <h2 className="mt-3 text-4xl leading-[1.05] text-warm-900 md:text-5xl">
              OvercomeHER is for{" "}
              the woman who...
            </h2>
          </div>
        </AnimateOnScroll>
        <div className="grid border-t border-warm-200 md:grid-cols-2 md:gap-x-12">
          {[
            "Is done with surface-level wellness and wants real transformation",
            "Desires sisterhood, safety, and connection with women who get it",
            "Is ready to take care of herself, for real this time",
            "Is craving structure and accountability to keep growth on track",
            "Knows healing matters but hasn\u2019t had the space to make it happen",
            "Believes in growth but needs a community to grow with",
            "Wants to be seen, not just followed",
            "Is a mother, wife, or caregiver running on fumes",
            "Is ready to do the work and not only talk about it",
          ].map((item, index) => (
            <AnimateOnScroll key={item} animation="fade-up">
              <div className="flex h-full items-start gap-3 border-b border-warm-200 py-4">
                <Check className="mt-1 h-5 w-5 flex-shrink-0 text-pink-600" />
                <span className="text-lg text-warm-800">
                  {item}
                </span>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </Section>

      {/* What Women Experience */}
      <Section variant="default" size="lg">
        <AnimateOnScroll animation="fade-up">
          <div className="mb-10">
            <h2 className="text-4xl leading-[1.05] text-warm-900 md:text-5xl">
              What you&apos;ll{" "}
              experience
            </h2>
          </div>
        </AnimateOnScroll>
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "Guided Healing Content",
              description:
                "Monthly themes, journaling prompts, teachings, and devotionals designed to help you go deeper.",
            },
            {
              title: "Real Community",
              description:
                "Discussion rooms where vulnerability is welcomed and sisterhood is the standard.",
            },
            {
              title: "Live Gatherings",
              description:
                "Monthly live sessions and a group gathering on Zoom, led by Jazmine.",
            },
            {
              title: "A Safe Space",
              description:
                "A moderated, members-only community built on trust, respect, and emotional safety.",
            },
          ].map((item, index) => (
            <AnimateOnScroll key={item.title} animation="fade-up">
              <div className="border-t-2 border-warm-900 pt-5">
                <h3 className="text-xl text-warm-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-warm-700">
                  {item.description}
                </p>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </Section>

      {/* Community Rooms Preview */}
      <Section variant="warm" size="lg">
        <AnimateOnScroll animation="fade-up">
          <div className="mb-10">
            <p className="text-base font-medium text-warm-500">
              Inside the Circle
            </p>
            <h2 className="mt-3 text-4xl leading-[1.05] text-warm-900 md:text-5xl">
              Community{" "}
              rooms
            </h2>
          </div>
        </AnimateOnScroll>

        <div className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          <div className="relative col-span-2 aspect-[3/2] overflow-hidden rounded-lg md:col-span-1">
            <Image src={IMAGES.speakingEvent2} alt="Women laughing together while Jazmine speaks" fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-lg md:aspect-[3/2]">
            <Image src={IMAGES.speakingEvent4} alt="Jazmine teaching on overcoming shame" fill className="object-cover object-left" sizes="(max-width: 768px) 50vw, 33vw" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-lg md:aspect-[3/2]">
            <Image src={IMAGES.speakingEvent3} alt="Jazmine smiling on the mic" fill className="object-cover object-[60%_50%]" sizes="(max-width: 768px) 50vw, 33vw" />
          </div>
        </div>

        <dl className="border-t border-warm-300">
          {CIRCLE_ROOMS.map((room) => (
            <div key={room.name} className="grid gap-1 border-b border-warm-300 py-5 md:grid-cols-[1fr_1.6fr] md:gap-10">
              <dt className="text-xl font-semibold tracking-[-0.015em] text-warm-900">{room.name}</dt>
              <dd className="text-warm-700">{room.description}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* Culture / Transformation Journey */}
      <Section variant="default" size="lg">
        <AnimateOnScroll animation="fade-up">
          <div className="max-w-3xl">
            <h2 className="text-4xl leading-[1.05] text-warm-900 md:text-5xl">
              The transformation{" "}
              journey
            </h2>
            <p className="mt-6 text-lg text-warm-700">
              Every woman who enters OvercomeHER walks a path of becoming.
            </p>
          </div>
        </AnimateOnScroll>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Reconnect",
              subtitle: "Come back to yourself",
              description:
                "You enter the circle and begin to reconnect with the parts of yourself you've been neglecting. Through guided journaling, community, and intentional rest, you remember who you are beneath the roles, the responsibilities, and the exhaustion.",
            },
            {
              step: "02",
              title: "Rebuild",
              subtitle: "Do the deep work",
              description:
                "You engage with the content, the conversations, and the community. You begin rebuilding your habits, your boundaries, and your sense of self. The healing is emotional, practical, spiritual, and lasting.",
            },
            {
              step: "03",
              title: "Rise",
              subtitle: "Step into your becoming",
              description:
                "You're not the same woman who walked in. You've done the work, built the habits, and found your people. Now you rise, and you rise whole. And you help others do the same.",
            },
          ].map((phase, index) => (
            <AnimateOnScroll key={phase.step} animation="fade-up">
              <div className="border-t-2 border-warm-900 pt-5">
                <h3 className="text-2xl text-warm-900">
                  {phase.title}
                </h3>
                <p className="font-medium text-pink-600">
                  {phase.subtitle}
                </p>
                <p className="mt-3 text-warm-700 leading-relaxed">
                  {phase.description}
                </p>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </Section>

      {/* Membership Preview + CTA */}
      <section className="bg-warm-900">
        <div className="relative mx-auto max-w-7xl px-6 py-18 md:py-28 lg:px-8">
          <AnimateOnScroll animation="fade-up">
            <h2 className="max-w-3xl text-4xl leading-[1.05] text-white md:text-5xl">
              Ready to find your place in{" "}
              the circle?
            </h2>
            <p className="mt-6 max-w-2xl text-lg text-warm-200">
              There&apos;s one membership, and it opens every room for ${MEMBERSHIP.priceMonthly} a month.
              Your first {MEMBERSHIP.trialDays} days are free.
            </p>
            <div className="mt-8">
              <Link href="/overcomeher/membership">
                <Button variant="primary" size="lg">
                  See the Membership <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </AnimateOnScroll>
        </div>
      </section>
    </>
  );
}
