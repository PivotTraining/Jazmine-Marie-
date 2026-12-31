import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";
import { MembershipCard } from "@/components/membership-card";
import { Wordmark } from "@/components/wordmark";
import { SIGNATURE_TOPICS, MEMBERSHIP, IMAGES } from "@/lib/constants";

export default function HomePage() {
  return (
    <>
      {/* Her studio portrait was shot on near-black, so the section takes that color and the photo has no edge. */}
      <section className="relative overflow-hidden bg-warm-900 text-white">
        <div className="relative h-[25rem] sm:h-[32rem] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[48%]">
          <Image src={IMAGES.jazmineHero} alt="Jazmine Marie, speaker, facilitator, and founder of OvercomeHER" fill className="object-cover object-[50%_10%]" priority sizes="(max-width: 1024px) 100vw, 48vw" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-warm-900 to-transparent lg:inset-y-0 lg:left-0 lg:right-auto lg:h-auto lg:w-1/3 lg:bg-gradient-to-r" />
        </div>
        <div className="relative mx-auto -mt-20 max-w-7xl px-6 pb-16 lg:mt-0 lg:flex lg:min-h-[44rem] lg:items-center lg:px-8 lg:py-20">
          <div className="lg:max-w-[36rem]">
            <p className="text-xl font-semibold text-pink-300 md:text-2xl">Hey sis, you belong here.</p>
            <h1 className="mt-3 text-[2.6rem] leading-[1.03] md:text-6xl lg:text-[4.25rem]">
              Build more <span className="whitespace-nowrap">self-trust.</span> Break healthier patterns. Live with more clarity.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-warm-200">
              I create honest, practical spaces for women navigating identity, guilt, boundaries, burnout, relationships, faith, and personal growth, through speaking, facilitated experiences, and the OvercomeHER Circle.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/healing-style-quiz"><Button variant="primary" size="lg" className="w-full">Take the Healing Style Quiz <ArrowRight className="h-5 w-5" /></Button></Link>
              <Link href="/speaking"><Button variant="onDark" size="lg" className="w-full">Book Jazmine</Button></Link>
            </div>
            <p className="mt-8 text-warm-300">Speaker, facilitator, founder of OvercomeHER</p>
          </div>
        </div>
      </section>

      <Section variant="default" size="lg">
        <AnimateOnScroll>
          <p className="font-medium text-warm-500">Two clear ways to work together</p>
          <h2 className="mt-3 text-4xl leading-[1.05] text-warm-900 md:text-5xl">For women. For rooms that matter.</h2>
        </AnimateOnScroll>
        <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-10 lg:gap-16">
          <AnimateOnScroll className="border-t-2 border-warm-900 pt-6">
            <h3 className="text-2xl text-warm-900 md:text-3xl">For Women</h3>
            <p className="mt-3 text-warm-700">Use the Healing Style Quiz as your starting point, then explore OvercomeHER for community, reflection, accountability, live experiences, and deeper support.</p>
            <div className="mt-6 flex flex-wrap gap-3"><Link href="/healing-style-quiz"><Button variant="primary">Take the Quiz</Button></Link><Link href="/overcomeher"><Button variant="outline">Explore OvercomeHER</Button></Link></div>
          </AnimateOnScroll>
          <AnimateOnScroll className="border-t-2 border-warm-900 pt-6">
            <h3 className="text-2xl text-warm-900 md:text-3xl">For Organizations &amp; Events</h3>
            <p className="mt-3 text-warm-700">Book Jazmine for conferences, retreats, panels, women’s events, and facilitated conversations designed to move people beyond inspiration into reflection and action.</p>
            <div className="mt-6"><Link href="/speaking"><Button variant="outline">Explore Speaking <ArrowRight className="h-4 w-4" /></Button></Link></div>
          </AnimateOnScroll>
        </div>
      </Section>

      <section className="bg-warm-50">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8 lg:py-28">
          <div className="relative aspect-[4/3] overflow-hidden lg:order-last lg:aspect-[5/6] lg:rounded-lg">
            <Image src={IMAGES.speakingEvent2} alt="Jazmine on the mic with women laughing behind her at an event" fill className="object-cover object-[45%_50%]" sizes="(max-width: 1024px) 100vw, 50vw" />
          </div>
          <AnimateOnScroll className="px-6 py-16 lg:p-0">
            <Wordmark className="text-2xl" />
            <h2 className="mt-5 text-4xl leading-[1.05] text-warm-900 md:text-5xl">A community for women who want growth that shows up in real life.</h2>
            <p className="mt-6 text-lg text-warm-700">Build self-trust, strengthen boundaries, understand your patterns, practice healthier responses, and stay connected to women who are working on themselves too.</p>
            <ul className="mt-6 divide-y divide-warm-200 border-y border-warm-200">
              {["Guided reflection and practical prompts", "Community spaces for honest conversation", "Live sessions and shared accountability", "One membership that opens every room"].map((item) => <li key={item} className="flex items-start gap-3 py-3 text-warm-800"><Check className="mt-1 h-5 w-5 flex-shrink-0 text-pink-600" />{item}</li>)}
            </ul>
            <div className="mt-8"><Link href="/overcomeher"><Button variant="primary" size="lg">Explore OvercomeHER <ArrowRight className="h-5 w-5" /></Button></Link></div>
          </AnimateOnScroll>
        </div>
      </section>

      <section className="bg-warm-900 text-white">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8 lg:py-28">
          <div className="relative aspect-[4/3] overflow-hidden lg:aspect-[5/6] lg:rounded-lg">
            <Image src={IMAGES.speakingEvent3} alt="Jazmine Marie speaking on stage" fill className="object-cover object-[55%_50%]" sizes="(max-width: 1024px) 100vw, 50vw" />
          </div>
          <div className="px-6 py-16 lg:p-0">
            <p className="font-medium text-warm-300">Book Jazmine</p>
            <h2 className="mt-3 text-4xl leading-[1.05] md:text-5xl">She doesn&apos;t just speak. She shifts the room.</h2>
            <p className="mt-6 text-lg text-warm-200">Bring Jazmine in for candid, audience-centered conversations on shame, vulnerability, motherhood, identity, self-trust, emotional wellness, and what it takes to change familiar patterns.</p>
            <ul className="mt-8 grid border-t border-warm-700 sm:grid-cols-2 sm:gap-x-8">
              {SIGNATURE_TOPICS.map((topic) => <li key={topic} className="border-b border-warm-700 py-3 text-warm-100">{topic}</li>)}
            </ul>
            <div className="mt-8"><Link href="/speaking"><Button variant="primary" size="lg">Inquire About Speaking <ArrowRight className="h-5 w-5" /></Button></Link></div>
          </div>
        </div>
      </section>

      <Section variant="default" size="lg">
        <AnimateOnScroll className="mb-12 max-w-3xl">
          <p className="font-medium text-warm-500">Membership</p>
          <h2 className="mt-3 text-4xl leading-[1.05] text-warm-900 md:text-5xl">Find your place in the circle</h2>
          <p className="mt-4 text-lg text-warm-700">There&apos;s one membership, and it includes everything. Your first {MEMBERSHIP.trialDays} days are free.</p>
        </AnimateOnScroll>
        <AnimateOnScroll>
          <MembershipCard
            action={
              <Link href="/overcomeher/membership" className="block">
                <Button variant="primary" size="lg" className="w-full">See the membership <ArrowRight className="h-5 w-5" /></Button>
              </Link>
            }
          />
        </AnimateOnScroll>
        <div className="mt-14 max-w-3xl border-l-2 border-pink-600 pl-6">
          <p className="font-medium text-warm-500">Try before billing begins</p>
          <h3 className="mt-2 text-2xl text-warm-900">Your membership starts with a {MEMBERSHIP.trialDays}-day free trial.</h3>
          <p className="mt-3 text-warm-700">Your payment method is collected securely by Stripe. Cancel before the trial ends and you pay nothing. If you stay, your membership renews at ${MEMBERSHIP.priceMonthly} each month until you cancel.</p>
          <p className="mt-3 text-sm text-warm-500">See Membership Terms for billing and cancellation details.</p>
          <div className="mt-5"><Link href="/overcomeher/membership"><Button variant="outline">Explore Membership <ArrowRight className="h-4 w-4" /></Button></Link></div>
        </div>
      </Section>

      <Section variant="warm" size="lg">
        <AnimateOnScroll className="max-w-3xl">
          <p className="font-medium text-warm-500">Free Quiz</p>
          <h2 className="mt-3 text-4xl leading-[1.05] text-warm-900 md:text-5xl">Not sure where to start? Discover your healing style.</h2>
          <p className="mt-5 text-lg text-warm-700">Take the 25-question, 4–6 minute reflective quiz to explore how you tend to process difficult experiences and personal growth. Your email is required to unlock and save your result.</p>
          <p className="mt-3 text-sm text-warm-500">For personal development only; not a clinical or diagnostic assessment.</p>
          <div className="mt-7"><Link href="/healing-style-quiz"><Button variant="primary" size="lg">Take the Quiz <ArrowRight className="h-5 w-5" /></Button></Link></div>
        </AnimateOnScroll>
      </Section>
    </>
  );
}
