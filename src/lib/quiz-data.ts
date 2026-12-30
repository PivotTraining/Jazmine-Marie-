/**
 * "How Do You Heal?" (the Healing Style Quiz).
 *
 * Balance rule: every healing path is offered in exactly 15 of the 25
 * questions, and the last question offers all seven. That is what makes every
 * result reachable, so keep the count even if you change an answer.
 */

export const HEALING_STYLES = [
  "verbal",
  "reflective",
  "embodied",
  "creative",
  "communal",
  "intellectual",
  "nature",
] as const;

export type HealingStyle = (typeof HEALING_STYLES)[number];

export function isHealingStyle(value: unknown): value is HealingStyle {
  return typeof value === "string" && (HEALING_STYLES as readonly string[]).includes(value);
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: { text: string; style: HealingStyle }[];
}

export interface HealingStyleResult {
  id: HealingStyle;
  title: string;
  hook: string;
  intro: string[];
  why: string;
  signs: string[];
  strengths: string[];
  helps: string[];
  getsInTheWay: string[];
  tryThis: { when: string; title: string; body: string }[];
  avenues: { title: string; body: string; link?: { label: string; href: string } }[];
  sayThis: string;
  verse: { text: string; reference: string; note?: string };
  prayer: string;
  asSecond: string;
  ctaHeading: string;
  ctaBody: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "When something emotionally heavy hits you, what do you do first?",
    options: [
      { text: "Call or text somebody so I can say it out loud", style: "verbal" },
      { text: "Get quiet and keep it to myself until I've thought about it", style: "reflective" },
      { text: "Start moving. I'll clean, pace, stretch, anything", style: "embodied" },
      { text: "Get around my people, even if we don't talk about it", style: "communal" },
      { text: "Step outside or go for a drive to get some air", style: "nature" },
    ],
  },
  {
    id: 2,
    question: "When you're overwhelmed, what feels most natural?",
    options: [
      { text: "Putting on music, drawing, writing or making something", style: "creative" },
      { text: "Getting out of the house and under some open sky", style: "nature" },
      { text: "Closing the door and having some time to myself", style: "reflective" },
      { text: "Moving around, stretching or taking a long hot shower", style: "embodied" },
    ],
  },
  {
    id: 3,
    question: "What actually helps you calm down?",
    options: [
      { text: "Fresh air, trees, water or a quiet drive", style: "nature" },
      { text: "Slow breathing and loosening my shoulders and jaw", style: "embodied" },
      { text: "Having someone I trust sit near me", style: "communal" },
      { text: "Understanding what set me off", style: "intellectual" },
    ],
  },
  {
    id: 4,
    question: "How do you make sense of your emotions?",
    options: [
      { text: "I notice where I'm feeling it in my body", style: "embodied" },
      { text: "I look for the reason or the pattern behind it", style: "intellectual" },
      { text: "I talk until I hear myself say what's wrong", style: "verbal" },
      { text: "I sit with it quietly until it gets clear", style: "reflective" },
    ],
  },
  {
    id: 5,
    question: "When something bothers you, you tend to...",
    options: [
      { text: "Say so pretty quickly", style: "verbal" },
      { text: "Put it into something I'm writing, making or listening to", style: "creative" },
      { text: "Try to figure out why it got to me", style: "intellectual" },
      { text: "Need to get out of that space for a while", style: "nature" },
    ],
  },
  {
    id: 6,
    question: "You feel most understood when someone...",
    options: [
      { text: "Helps me see why I feel the way I feel", style: "intellectual" },
      { text: "Gives me time and doesn't rush me to talk", style: "reflective" },
      { text: "Gets what I meant from something I wrote, made or shared", style: "creative" },
      { text: "Shows up and stays with me", style: "communal" },
    ],
  },
  {
    id: 7,
    question: "When you're going through something hard, what do you need most?",
    options: [
      { text: "Time alone to think", style: "reflective" },
      { text: "My people around me", style: "communal" },
      { text: "A change of scenery and some space", style: "nature" },
      { text: "One honest conversation", style: "verbal" },
    ],
  },
  {
    id: 8,
    question: "Your ideal support system looks like...",
    options: [
      { text: "Somebody wise who can teach me and answer my questions", style: "intellectual" },
      { text: "People who check on me and respect my quiet", style: "reflective" },
      { text: "People who give me room to create and don't judge what comes out", style: "creative" },
      { text: "A steady circle of women who know my real life", style: "communal" },
    ],
  },
  {
    id: 9,
    question: "What makes you feel safe?",
    options: [
      { text: "Knowing who my people are and that they'll stay", style: "communal" },
      { text: "Being able to say anything without being judged", style: "verbal" },
      { text: "Feeling my body relax in the place where I am", style: "embodied" },
      { text: "Being free to express myself my own way", style: "creative" },
    ],
  },
  {
    id: 10,
    question: "When something confusing happens, you...",
    options: [
      { text: "Feel it in my stomach or chest before I can explain it", style: "embodied" },
      { text: "Look for information until it makes sense", style: "intellectual" },
      { text: "Talk it through with somebody", style: "verbal" },
      { text: "Go quiet and turn it over in my mind", style: "reflective" },
    ],
  },
  {
    id: 11,
    question: "What helps you move forward after a hard moment?",
    options: [
      { text: "A day outside or somewhere different", style: "nature" },
      { text: "A walk, a stretch or a good night's sleep", style: "embodied" },
      { text: "Being with women who've been through something too", style: "communal" },
      { text: "Knowing what I learned and what I'll do differently", style: "intellectual" },
    ],
  },
  {
    id: 12,
    question: "You grow the most when...",
    options: [
      { text: "I learn something true and put it to use", style: "intellectual" },
      { text: "I have time to reflect", style: "reflective" },
      { text: "I take what happened and make something from it", style: "creative" },
      { text: "I'm growing next to other women", style: "communal" },
    ],
  },
  {
    id: 13,
    question: "What has helped you heal before?",
    options: [
      { text: "Time outdoors or time away", style: "nature" },
      { text: "Moving my body and getting real rest", style: "embodied" },
      { text: "Being part of a group, a church or a circle of friends", style: "communal" },
      { text: "Reading or teaching that explained what I was going through", style: "intellectual" },
    ],
  },
  {
    id: 14,
    question: "When you learn something new about yourself, you...",
    options: [
      { text: "Want to tell somebody right away", style: "verbal" },
      { text: "Write about it, make something or find the song that says it", style: "creative" },
      { text: "Want to know where it came from", style: "intellectual" },
      { text: "Take it outside with me and let it settle", style: "nature" },
    ],
  },
  {
    id: 15,
    question: "What feels most draining?",
    options: [
      { text: "Too much noise and no time to myself", style: "reflective" },
      { text: "Going through things by myself", style: "communal" },
      { text: "Being stuck inside the same four walls", style: "nature" },
      { text: "Holding in what I need to say", style: "verbal" },
    ],
  },
  {
    id: 16,
    question: "When something hurts you, you want to know...",
    options: [
      { text: "How to get this heavy feeling out of my body", style: "embodied" },
      { text: "Why it hurt me that much", style: "intellectual" },
      { text: "Who I can talk to about it", style: "verbal" },
      { text: "How much time I can have before I need to talk about it", style: "reflective" },
    ],
  },
  {
    id: 17,
    question: "You feel most at peace when...",
    options: [
      { text: "I've gotten what I feel onto a page, a canvas or into a song", style: "creative" },
      { text: "I'm near water, trees or open sky", style: "nature" },
      { text: "The house is quiet and nobody needs me", style: "reflective" },
      { text: "My body is rested and loose", style: "embodied" },
    ],
  },
  {
    id: 18,
    question: "You're the type of person who...",
    options: [
      { text: "Needs to think before I speak", style: "reflective" },
      { text: "Can show you how I feel easier than I can explain it", style: "creative" },
      { text: "Does better with my people close", style: "communal" },
      { text: "Needs to understand a thing before I can let it go", style: "intellectual" },
    ],
  },
  {
    id: 19,
    question: "When life feels heavy, you crave...",
    options: [
      { text: "A quiet room and no questions", style: "reflective" },
      { text: "A full table and people who love me", style: "communal" },
      { text: "Somewhere beautiful, far from my to-do list", style: "nature" },
      { text: "A long talk with someone who really listens", style: "verbal" },
    ],
  },
  {
    id: 20,
    question: "What resets you the fastest?",
    options: [
      { text: "Getting lost in something creative", style: "creative" },
      { text: "Stepping outside", style: "nature" },
      { text: "An hour by myself", style: "reflective" },
      { text: "A workout, a deep stretch or dancing in the kitchen", style: "embodied" },
    ],
  },
  {
    id: 21,
    question: "Where do you feel most like yourself?",
    options: [
      { text: "In a room full of my people", style: "communal" },
      { text: "Deep in a good conversation", style: "verbal" },
      { text: "Moving, dancing or doing something active", style: "embodied" },
      { text: "Making something", style: "creative" },
    ],
  },
  {
    id: 22,
    question: "When you need clarity, you...",
    options: [
      { text: "Talk it out and listen to what I say", style: "verbal" },
      { text: "Write or sketch until something shows up", style: "creative" },
      { text: "Do some research and weigh my options", style: "intellectual" },
      { text: "Go somewhere with space and fewer distractions", style: "nature" },
      { text: "Get moving, because I think better that way", style: "embodied" },
    ],
  },
  {
    id: 23,
    question: "Peace feels like...",
    options: [
      { text: "Having said what I needed to say", style: "verbal" },
      { text: "Being free to express what's in me", style: "creative" },
      { text: "Finally understanding what happened", style: "intellectual" },
      { text: "Sun on my face and nowhere I have to be", style: "nature" },
    ],
  },
  {
    id: 24,
    question: "When you're burnt out, you need...",
    options: [
      { text: "My people to step in and help me carry it", style: "communal" },
      { text: "Somebody to listen while I let it all out", style: "verbal" },
      { text: "Sleep, food and some gentle movement", style: "embodied" },
      { text: "Time to make something nobody asked me for", style: "creative" },
    ],
  },
  {
    id: 25,
    question: "If you could only choose one, what helps you feel most like yourself again?",
    options: [
      { text: "Talking it out", style: "verbal" },
      { text: "Sitting with it quietly", style: "reflective" },
      { text: "Moving my body", style: "embodied" },
      { text: "Making something", style: "creative" },
      { text: "Being with my people", style: "communal" },
      { text: "Understanding it", style: "intellectual" },
      { text: "Getting outside", style: "nature" },
    ],
  },
];

export const HEALING_STYLE_RESULTS: Record<HealingStyle, HealingStyleResult> = {
  verbal: {
    id: "verbal",
    title: "The Verbal Processor",
    hook: "You find out what you feel by saying it out loud.",
    intro: [
      "Your healing has a voice, sis. Something can sit in your chest all day as one big knot, and then ten minutes into a talk with someone safe you hear yourself say the thing that was underneath it. That's you working through it. Talking is how your thoughts get in order.",
      "So when somebody tells you to calm down and think first, it may not help much. A lot of your thinking happens while you talk.",
    ],
    why: "Some women heal this way because they grew up in a house where things got talked through. Others heal this way because nobody let them say it back then, and using their voice now does them good. It may be neither one for you. You know your story better than a quiz does.",
    signs: [
      "You feel lighter after a real conversation, even when nothing got fixed.",
      "You figure out your point in the middle of making it.",
      "When you can't talk to anyone, the problem gets bigger.",
      "You've walked away from a talk thinking, I told her too much.",
    ],
    strengths: [
      "You're honest about how you feel.",
      "You let things out before they build up.",
      "You help other women find words for what they're carrying.",
    ],
    helps: [
      "One or two people who can listen without fixing it, judging you or repeating it.",
      "Saying what you need first, like \"I just need you to listen tonight.\"",
      "Praying out loud in the car or the shower, in your regular voice.",
      "Talking about it while it's still small.",
    ],
    getsInTheWay: [
      "When you're hurting, any open ear can feel like a safe one. You don't share everything with everyone, but you do show up honestly with the safe ones.",
      "You may also tell the same story so many times that you stay in it. If a conversation keeps ending in the same place, it may be time to decide something or to bring in someone trained to help.",
    ],
    tryThis: [
      { when: "Tonight", title: "Say it to yourself first", body: "Open a voice memo and talk for five minutes about what's on you. Play it back once and write down the truest sentence you said. Then you can delete it." },
      { when: "This week", title: "Pick your listeners", body: "Write down the names of two people who have kept your business private before. Ask one of them for twenty minutes, and tell her up front that you want her to listen." },
      { when: "This month", title: "Tell it once more, with a next step", body: "Choose one thing you keep retelling. Tell it one more time to someone safe, and finish with, \"Here's what I'm going to do about it.\"" },
    ],
    avenues: [
      { title: "Talk therapy", body: "A licensed counselor gives you a private place to say all of it to somebody who is trained to hear it. Therapy for Black Girls has a directory you can search.", link: { label: "Search the Therapy for Black Girls directory", href: "https://providers.therapyforblackgirls.com/" } },
      { title: "Pastoral or Christian counseling", body: "If you want faith in the room, ask your church who they trust. Ask the counselor if they're licensed, because some are and some aren't." },
      { title: "A support group with a leader", body: "Look for one that meets regularly, has someone guiding it and has a rule about keeping things private." },
      { title: "A prayer partner", body: "Find one woman and one set time each week, and pray out loud for each other." },
    ],
    sayThis: "I figure things out by talking. Please let me get it out first, and then help me hear what I just said.",
    verse: { text: "Trust in him at all times, you people. Pour out your heart before him. God is a refuge for us.", reference: "Psalm 62:8" },
    prayer: "God, you can handle all of it. Help me bring you my real words, and show me who else is safe to hear them. Amen.",
    asSecond: "Part of you needs to say it out loud before it moves. Keep one safe listener close.",
    ctaHeading: "You deserve somewhere safe to say it.",
    ctaBody: "OvercomeHER has live sessions and guided conversation with women who are doing this work too. You can talk, or you can just listen until you're ready.",
  },
  reflective: {
    id: "reflective",
    title: "The Reflective Soul",
    hook: "You heal in the quiet, and you get there in your own time.",
    intro: [
      "You go inward first. When something happens you turn it over, sit with it and look at it from a few sides before you have much to say. People may think you're fine, or that you've shut down, when really you're in the middle of working on it.",
      "What helps you is enough quiet to hear yourself think, and enough time to find out what's true.",
    ],
    why: "Maybe you've always been the thoughtful one. Maybe you learned early to keep things to yourself until you were sure. Some of us spend all day taking care of people, and quiet is the only place our own feelings get a turn. Take whatever part of that fits you and leave the rest.",
    signs: [
      "You go quiet when something is heavy.",
      "You know what you wanted to say about two days after the conversation.",
      "Noise, group texts and too many opinions wear you out.",
      "People are surprised to learn how much was going on with you.",
    ],
    strengths: [
      "You think before you speak, so people can trust your words.",
      "You notice things in yourself that other people miss in themselves.",
      "You can sit with a hard feeling without running from it.",
    ],
    helps: [
      "Time alone that's already on the calendar before you're desperate for it.",
      "Writing with a question in front of you, so your thoughts have somewhere to go.",
      "Telling people, \"I'm thinking about it, and I'll come back to you Thursday.\"",
      "Sitting quietly with God without hunting for the right words.",
    ],
    getsInTheWay: [
      "Quiet can turn into hiding. You may go over the same hurt so many times that it feels like progress, while nobody who loves you knows you're struggling.",
      "If you've been thinking about the same thing for weeks and you feel worse, that's a good time to let somebody in.",
    ],
    tryThis: [
      { when: "Tonight", title: "Finish the sentence", body: "Set a timer for ten minutes and write, \"One thing I keep telling myself I should be over by now is...\" When the timer goes off, stop. You can come back to it tomorrow." },
      { when: "This week", title: "Give your quiet a time", body: "Pick two twenty-minute blocks and keep them the way you'd keep an appointment. Put your phone in another room." },
      { when: "This month", title: "Share one page", body: "Choose one thing you wrote that you'd be okay with someone knowing, and read it to a person you trust. You don't have to explain it." },
    ],
    avenues: [
      { title: "One-on-one therapy at your pace", body: "Ask a counselor how they handle silence and if you can bring in your writing. A good one won't rush you." },
      { title: "Spiritual direction", body: "A spiritual director meets with you regularly to listen and help you notice where God is in your life. The SDI directory covers many traditions, so ask each person about theirs.", link: { label: "Search the SDI directory", href: "https://www.sdicompanions.org/find-a-spiritual-director/" } },
      { title: "A quiet retreat", body: "Churches and retreat centers may offer half days, full days and weekends. A half day is plenty for your first one." },
      { title: "A guided journal or devotional", body: "Choose one with a question on every page. A blank page can send you in circles." },
    ],
    sayThis: "I may need a minute before I answer. If I go quiet, I'm thinking. Please ask me again.",
    verse: { text: "But Mary kept all these sayings, pondering them in her heart.", reference: "Luke 2:19" },
    prayer: "God, thank you for not rushing me. Meet me in the quiet, and tell me when it's time to let somebody in. Amen.",
    asSecond: "Part of you needs quiet before you decide anything. Give yourself ten minutes and a piece of paper.",
    ctaHeading: "Take your time. You can still have company.",
    ctaBody: "OvercomeHER has weekly journal prompts you can work through at your own pace. Nobody will make you share before you're ready.",
  },
  embodied: {
    id: "embodied",
    title: "The Embodied Healer",
    hook: "Your body usually knows before you have the words.",
    intro: [
      "You feel it in your shoulders, your stomach, your jaw or your sleep. Somebody asks how you're doing and you say fine, and meanwhile your back has been tight since Tuesday.",
      "For you, healing includes your body. Talking and thinking can help too, and you'll often get more out of them after you've moved, rested, eaten and taken a few slow breaths.",
    ],
    why: "You may have always been a mover. You may also be a woman who had to keep going through something hard, and there wasn't time to feel it. Some women notice this path after a birth, an illness or a loss. You don't have to know which one it is to start taking care of yourself.",
    signs: [
      "Stress shows up in your body first.",
      "You get restless when you're upset, and sitting still can make it worse.",
      "You clean the whole house when you're mad.",
      "You think more clearly after you've moved.",
    ],
    strengths: [
      "You can catch stress early when you pay attention to it.",
      "You take action when other people stay stuck.",
      "You know how to let a feeling move through you.",
    ],
    helps: [
      "Gentle, regular movement that you actually like.",
      "Slow breathing, with the breath out a little longer than the breath in.",
      "Sleep, water and food before you try to solve anything.",
      "A few quiet minutes after you move, so you can notice what came up.",
    ],
    getsInTheWay: [
      "You can stay so busy that the feeling never catches up with you. Moving can help you work through something, and it can also help you avoid it. If you finish and still won't let yourself think about what happened, slow down and name it.",
      "Pain or symptoms that stick around belong with a doctor. Please don't write them all off as stress.",
    ],
    tryThis: [
      { when: "Tonight", title: "Three slow minutes", body: "Sit or lie down with one hand on your chest and one on your belly. Breathe in gently, breathe out a little longer, and keep going for three minutes. If it makes you feel worse, stop and look around the room instead." },
      { when: "This week", title: "Walk and name it", body: "Take an easy walk without a podcast. On the way back, say one feeling out loud and where you notice it in your body." },
      { when: "This month", title: "Put rest on the calendar", body: "Choose one evening for rest, like a bath, a stretch class or an early bedtime. Tell your family ahead of time." },
    ],
    avenues: [
      { title: "A therapist who works with the body", body: "Some licensed counselors use dance and movement therapy or other body-based approaches. The American Dance Therapy Association lists therapists by state.", link: { label: "Find a dance/movement therapist", href: "https://www.adta.org/find-a-dancemovement-therapist" } },
      { title: "A gentle or trauma-informed yoga class", body: "Ask before you go if you can skip poses and if the teacher touches students. You can say no to being touched, every time." },
      { title: "A walking group", body: "GirlTREK is a walking movement that centers Black women and girls, and it's free to join.", link: { label: "Visit GirlTREK", href: "https://www.girltrek.org/" } },
      { title: "A checkup", body: "Tell your doctor what stress has been doing to your sleep, your stomach or your head. That counts as healing work too." },
    ],
    sayThis: "I feel this in my body before I can explain it. Can we start there?",
    verse: { text: "Arise and eat, because the journey is too great for you.", reference: "1 Kings 19:7", note: "Elijah was worn out. He was given food and sleep before he was asked to go any farther." },
    prayer: "God, you made this body and you know what it's been carrying. Teach me to rest, and help me listen sooner. Amen.",
    asSecond: "Part of you needs your body cared for first. Move a little, eat something and rest, and then come back to it.",
    ctaHeading: "Your body has carried a lot.",
    ctaBody: "OvercomeHER has a healing theme each month with activities to practice, so you have something to do with what you're feeling.",
  },
  creative: {
    id: "creative",
    title: "The Creative Translator",
    hook: "You can show it before you can explain it.",
    intro: [
      "Ask you what's wrong and you may come up empty. Hand you a pen, a playlist, a paintbrush or a kitchen, and it starts coming out. You take what you feel and turn it into something you can look at.",
      "It doesn't have to be good and nobody has to see it, because making it is what helps you.",
    ],
    why: "Some women were creative kids who got told to be practical. Some learned that saying a thing plainly got them in trouble, and a song or a poem felt safer. You may also just think in pictures, stories and sound.",
    signs: [
      "You have a song for every season of your life.",
      "You feel better after you've made something, even dinner.",
      "You struggle when somebody asks \"What's wrong?\" and wants an answer right then.",
      "You've got notes, pictures or half-finished projects that hold a lot of your story.",
    ],
    strengths: [
      "You can take something painful and find meaning in it.",
      "You notice feelings that other people miss.",
      "What you make can help another woman feel seen.",
    ],
    helps: [
      "A regular time to make something with no goal and no audience.",
      "Naming it afterward. One plain sentence about what it's saying is enough.",
      "Keeping your supplies where you can reach them.",
      "Worship music, singing or writing out your prayers.",
    ],
    getsInTheWay: [
      "You can tuck the real message inside the work and hope somebody finds it. The people who love you will sometimes need the plain version, so practice saying the direct sentence after you've made the thing.",
      "You may also quit when it isn't turning out well. This kind of making doesn't need to turn out well.",
    ],
    tryThis: [
      { when: "Tonight", title: "One song, one page", body: "Play the song that sounds like how you feel. While it plays, write, draw or scribble without stopping. At the end, write one sentence that starts with \"This is about...\"" },
      { when: "This week", title: "Make something you'd never post", body: "Set aside thirty minutes to make something just for you. Leave your phone in another room." },
      { when: "This month", title: "Show one person", body: "Share one thing you made with somebody safe, and tell her in plain words what it means to you." },
    ],
    avenues: [
      { title: "Art or music therapy", body: "This is therapy with a trained clinician who uses art or music as part of the work, and you don't need any talent for it. The American Art Therapy Association has a locator.", link: { label: "Find an art therapist", href: "https://arttherapy.org/art-therapist-locator/" } },
      { title: "A writing group or workshop", body: "Check libraries, community colleges and bookstores. Ask if sharing is optional." },
      { title: "A class that uses your hands", body: "Try pottery, quilting, flowers or cooking. You'll have some company and something to take home." },
      { title: "Choir, praise dance or a worship team", body: "If church is part of your life, there may already be a place there for what you make." },
    ],
    sayThis: "I have a hard time explaining this. Can I show you something I wrote or made, and we start from there?",
    verse: { text: "He has put a new song in my mouth, even praise to our God.", reference: "Psalm 40:3" },
    prayer: "God, you're the first one who ever made anything. Sit with me while I make this, and help me tell the truth in it. Amen.",
    asSecond: "Part of you needs to make something when the words won't come. Start there and talk about it after.",
    ctaHeading: "Bring it in whatever form it comes.",
    ctaBody: "OvercomeHER has journal prompts, a book club and women who are learning to tell their stories too.",
  },
  communal: {
    id: "communal",
    title: "The Communal Restorer",
    hook: "You heal better with your people close.",
    intro: [
      "You can sit at a table with women who love you, say almost nothing about what's wrong, and go home feeling stronger. Belonging does something for you that advice can't.",
      "Being alone with a hard thing makes it heavier. You get strength from shared meals, shared prayer and knowing that somebody would notice if you stopped showing up.",
    ],
    why: "You may come from a big family, a praying church or a block where everybody looked out for everybody. Or you may have gone without that and felt it. Either one can teach a woman what good company is worth.",
    signs: [
      "You feel stronger after time with the right people.",
      "You check on everybody, and you notice when nobody checks on you.",
      "A season without close friends hits you hard.",
      "You remember who showed up.",
    ],
    strengths: [
      "You make people feel welcome.",
      "You're loyal, and you stay when things get hard.",
      "You can build the kind of circle other women are looking for.",
    ],
    helps: [
      "A small group that meets on a schedule, so you still go on the days you don't feel like it.",
      "Asking for something specific, like \"Can you sit with me Saturday?\"",
      "Being around women who tell the truth kindly.",
      "Praying together, and having people who know what you asked for.",
    ],
    getsInTheWay: [
      "Just because you're around people doesn't mean they're for you. You may hold on to a circle that drains you because being alone feels worse.",
      "You may also take care of everyone in the room and never mention that you're hurting. Let people give to you too.",
    ],
    tryThis: [
      { when: "Tonight", title: "Send one honest text", body: "Write to a friend you trust: \"It's been a hard week. You don't have to fix it, I just wanted you to know.\"" },
      { when: "This week", title: "Look at your circle", body: "Make two short lists, the people who leave you stronger and the people who leave you tired. Spend your next free hour with somebody from the first list." },
      { when: "This month", title: "Go twice", body: "Visit one group, class or ministry two times before you decide if it fits. The first visit is often awkward for everybody." },
    ],
    avenues: [
      { title: "Group therapy or a guided support group", body: "A trained leader guides it while women in similar places help each other. A therapist, a doctor or a local hospital may be able to point you to one." },
      { title: "A grief group", body: "If someone you love has died, GriefShare is a Christian support group that meets in person and online.", link: { label: "Find a GriefShare group", href: "https://find.griefshare.org/find" } },
      { title: "A women's ministry or small group", body: "Ask how big it is, how often it meets and how they handle privacy." },
      { title: "A standing date with friends", body: "Pick the same friends and the same day every month, and put it on the calendar before everybody gets busy." },
    ],
    sayThis: "I do better when I'm not by myself with this. Can you help me find a group to go along with our sessions?",
    verse: { text: "For if they fall, the one will lift up his fellow; but woe to him who is alone when he falls, and doesn\u2019t have another to lift him up.", reference: "Ecclesiastes 4:10" },
    prayer: "God, send me the women I need, and make me that kind of woman for somebody else. Help me let them love me. Amen.",
    asSecond: "Part of you shouldn't do the hard part alone. Ask one person to sit with you.",
    ctaHeading: "Come be with us.",
    ctaBody: "OvercomeHER is a circle of women healing alongside each other, with live sessions, guided group reflection and community spaces in between.",
  },
  intellectual: {
    id: "intellectual",
    title: "The Intellectual Rebuilder",
    hook: "It's easier to let go of something once you understand it.",
    intro: [
      "You want to know why. Why it happened, why it got to you and why you keep ending up in the same spot. You read, you listen and you connect the dots, and when the pattern finally makes sense you can breathe.",
      "Other people may call it overthinking. For you, understanding what happened is a real part of how you rebuild.",
    ],
    why: "Learning may have always been a safe place for you. You may also have lived through something that never made sense, and finding the reasons gives you some solid ground again. Either way, your questions are welcome here.",
    signs: [
      "You look it up.",
      "You want answers along with the comfort.",
      "You've explained your own childhood to a friend like you were teaching a class.",
      "You feel stuck until you know what you're dealing with.",
    ],
    strengths: [
      "You see patterns that other people walk right past.",
      "You're willing to learn and to change your mind.",
      "You can turn what you learned into a plan.",
    ],
    helps: [
      "Good teaching from people who know their subject.",
      "Putting a name to the pattern, then picking one small thing to do differently.",
      "Asking, \"Where's the proof that this belief is always true?\"",
      "Studying scripture with your real questions in hand.",
    ],
    getsInTheWay: [
      "You can understand a hurt completely and still be hurting. Knowing why somebody treated you that way won't do the grieving for you, and if you can explain it without feeling anything, that's worth noticing.",
      "One more book can also be a way to put off the next step.",
    ],
    tryThis: [
      { when: "Tonight", title: "Question one belief", body: "Write down one thing you believe about yourself that hurts. Under it, answer two questions. Where did this come from? Where's the proof that it's not always true?" },
      { when: "This week", title: "Add the feeling", body: "When you catch yourself explaining, stop and finish this sentence: \"And that made me feel...\"" },
      { when: "This month", title: "Use one thing you know", body: "Pick one thing you've learned about yourself and practice it for thirty days. Keep it small enough to do on a bad day." },
    ],
    avenues: [
      { title: "Therapy with some structure", body: "Cognitive behavioral therapy, or CBT, looks at how your thoughts, feelings and actions connect, and it often comes with homework. Ask a counselor if they offer it." },
      { title: "A class", body: "NAMI, the National Alliance on Mental Illness, offers mental health education. Ask your local office what meets near you.", link: { label: "See NAMI's classes and support", href: "https://www.nami.org/support-education/" } },
      { title: "A Bible study that welcomes questions", body: "Look for a leader who's comfortable saying, \"I don't know.\"" },
      { title: "A book with a friend", body: "Read it together, and after each chapter tell each other one thing you'll do." },
    ],
    sayThis: "It helps me to understand what's happening and why. Explain it to me, and then ask me how I feel about it.",
    verse: { text: "But if any of you lacks wisdom, let him ask of God, who gives to all liberally and without reproach, and it will be given to him.", reference: "James 1:5" },
    prayer: "God, I've got questions, and I'm glad I can bring them to you. Give me wisdom, and give me the courage to live what I already know. Amen.",
    asSecond: "Part of you needs to understand it. Learn what you can, and then pick one thing to do with it.",
    ctaHeading: "Come practice what you've been learning.",
    ctaBody: "OvercomeHER has a healing theme each month, guided prompts and check-ins that help you use what you know.",
  },
  nature: {
    id: "nature",
    title: "The Nature-Based Healer",
    hook: "You come back to yourself when you step away from the noise.",
    intro: [
      "Your surroundings get to you. A loud house, a crowded week and a phone that won't stop can leave you feeling far from yourself. Then you get near some water or some trees, or even out on the porch, and your mind starts to settle.",
      "You don't need a trip for this. You need regular time in a place that's quieter than your life.",
    ],
    why: "You may have a place from childhood that still feels like peace, maybe a grandmother's yard or a lake. You may take care of so many people that the only way to hear yourself is to leave the room. Some women find this path after a long season of being stuck inside, at work, at home or in a hospital.",
    signs: [
      "Your mood changes when your surroundings do.",
      "You sit in the car for a few extra minutes before you go in the house.",
      "Too much noise and too many screens make you short with people.",
      "You get your best thoughts outside.",
    ],
    strengths: [
      "You know when you've had enough.",
      "You bring calm into a room.",
      "You notice small good things that other people rush past.",
    ],
    helps: [
      "Time outside on ordinary days, even ten minutes.",
      "A quiet corner at home with a window, a plant or a chair that's yours.",
      "Leaving your phone inside or in the car.",
      "Praying while you look at something God made.",
    ],
    getsInTheWay: [
      "Getting away can feel so good that it's hard to come back. If you leave every time things get tense, the problem will still be there when you get home.",
      "Before you go, decide when you'll come back and who you'll talk to when you do.",
    ],
    tryThis: [
      { when: "Tonight", title: "Step out for ten minutes", body: "Go stand on the porch or the balcony without your phone, or open a window if it's late. Name five things you can see and three you can hear." },
      { when: "This week", title: "Find your spot", body: "Choose a park, a trail or a bench near water that's close to home. Go in the daytime, and tell somebody where you'll be." },
      { when: "This month", title: "Take a half day", body: "Plan one morning outside, by yourself or with a quiet friend. Before you leave, write down one conversation you'll have when you get back." },
    ],
    avenues: [
      { title: "A counselor who works outdoors", body: "Some therapists offer walk-and-talk sessions. Ask how they protect your privacy outside." },
      { title: "A group that gets outside", body: "Outdoor Afro has local networks led by volunteers, and anyone is welcome to join.", link: { label: "Look for a local Outdoor Afro network", href: "https://outdoorafro.org/places/" } },
      { title: "A garden", body: "Ask about a community garden or a church garden near you. A few pots on the step count too." },
      { title: "A retreat", body: "Look for one with free time built in, because a packed schedule won't give you the rest you came for." },
    ],
    sayThis: "I think better outside and away from screens. Could we walk while we talk, or sit by a window?",
    verse: { text: "Come away into a deserted place, and rest awhile.", reference: "Mark 6:31" },
    prayer: "God, thank you for the sky and the water and the quiet. Meet me out there, and walk me back in when it's time. Amen.",
    asSecond: "Part of you needs some air and some distance before you answer anybody. Step outside first.",
    ctaHeading: "Come sit somewhere calmer.",
    ctaBody: "OvercomeHER is a quieter place than social media. Take what you need each month, step away when you need to and come back when you're ready.",
  },
};

/** Shown on every result and linked from the start. US numbers, checked Dec 30, 2026. */
export const CARE_NOTE = {
  heading: "When you need more than a quiz",
  body: "This quiz can help you notice how you heal. It can't tell you what's wrong, and it can't treat anything. If you've felt low, scared or shut down for two weeks or more, if you're having trouble getting through the day, or if something happened that you can't stop thinking about, please talk with a doctor or a licensed counselor. You can love God and get that kind of help too.",
  contacts: [
    { need: "You're thinking about suicide, or it's too much right now", action: "Call or text 988, any time", href: "tel:988", detail: "988 Suicide & Crisis Lifeline" },
    { need: "Someone is hurting you, or you're scared of them", action: "Call 800-799-7233", href: "tel:18007997233", detail: "National Domestic Violence Hotline. You can also text START to 88788. Use a phone they can't check if you can." },
    { need: "You've been sexually assaulted, recently or years ago", action: "Call 800-656-4673, any time", href: "tel:18006564673", detail: "RAINN's National Sexual Assault Hotline" },
    { need: "You're in danger right now", action: "Call 911", href: "tel:911", detail: "These numbers are for the United States." },
  ],
};

export type QuizOutcome =
  | { kind: "result"; primary: HealingStyle; second: HealingStyle | null }
  | { kind: "tie"; tied: HealingStyle[] };

export function countAnswers(answers: HealingStyle[]): Record<HealingStyle, number> {
  const counts = Object.fromEntries(HEALING_STYLES.map((s) => [s, 0])) as Record<HealingStyle, number>;
  for (const answer of answers) counts[answer]++;
  return counts;
}

/** A second path is only worth naming if she picked it at least this often. */
const SECOND_PATH_MINIMUM = 4;

/**
 * Every path is offered the same number of times, so the raw counts compare
 * fairly. A tie goes to the last question, where all seven paths are offered.
 * If she chose something else there, she picks between the tied paths herself
 * (pass that pick back in as `chosen`).
 */
export function scoreQuiz(answers: HealingStyle[], chosen?: HealingStyle): QuizOutcome {
  const counts = countAnswers(answers);
  const top = Math.max(...Object.values(counts));
  const tied = HEALING_STYLES.filter((s) => counts[s] === top);
  const last = answers[answers.length - 1];

  let primary: HealingStyle;
  if (tied.length === 1) primary = tied[0];
  else if (tied.includes(last)) primary = last;
  else if (chosen && tied.includes(chosen)) primary = chosen;
  else return { kind: "tie", tied };

  // For the second path, a tie goes to the one she picked most recently.
  const second = HEALING_STYLES.filter((s) => s !== primary && counts[s] >= SECOND_PATH_MINIMUM)
    .sort((a, b) => counts[b] - counts[a] || answers.lastIndexOf(b) - answers.lastIndexOf(a))[0];

  return { kind: "result", primary, second: second ?? null };
}
