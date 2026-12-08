/**
 * The free AI Starter Pack on /ai-starter-pack: 10 copy-and-paste Claude
 * prompts for nail techs, in four parts. The wording matches the PDF
 * (owner-files/AI Starter Pack for Nail Techs.pdf, 7 Dec 2026), so keep the
 * two in step if either changes. Parts in [square brackets] are for the
 * reader to fill in, and the page highlights them.
 */

export interface AIPackPrompt {
  number: string;
  title: string;
  useIt: string;
  prompt: string;
  tip: string;
  /** A link shown after the tip. */
  tipLink?: { label: string; href: string };
}

export interface AIPackPart {
  id: "setup" | "content" | "clients" | "business";
  number: string;
  label: string;
  title: string;
  titleItalic: string;
  intro: string;
  /** The part's short video. Not filmed yet, so the page says "coming soon". */
  video: { title: string; length: string };
  prompts: AIPackPrompt[];
}

export const AI_PACK_STEPS = [
  "Make a free account at claude.ai, or download the Claude app on your phone.",
  "Start a new chat and paste in prompt 1 with your own details. This teaches Claude your prices, your policies and how you talk.",
  "Use that same chat for every other prompt, so every answer sounds like you.",
  "Read every answer before you use it, and change anything that isn’t right. You’re the boss.",
];

export const AI_PACK_RULES = [
  "Check every answer before it goes to a client.",
  "Never paste clients’ phone numbers, addresses or health details into any AI. Take names out of DMs before you paste them.",
  "AI can get facts and maths wrong, so double-check prices and numbers.",
  "For anything legal or tax, ask a professional.",
];

export const AI_PACK_PARTS: AIPackPart[] = [
  {
    id: "setup",
    number: "01",
    label: "Part one · Set up",
    title: "Your business",
    titleItalic: "assistant.",
    intro: "Do this once. It teaches Claude your prices, your policies and how you talk.",
    video: { title: "Set Claude up as your business assistant", length: "About 3 min" },
    prompts: [
      {
        number: "01",
        title: "Set up your business assistant",
        useIt: "Once, at the very start, in a new chat.",
        prompt:
          "I’m a nail tech and I want you to be my business assistant. My business: [name], in [suburb]. My services and prices: [paste your menu]. My booking, deposit and cancellation policy: [paste]. What I’m known for: [for example Gel-X, 3D art, chrome]. My ideal client: [describe]. How I talk: [for example warm, casual, Aussie]. Three captions I wrote that sound like me: [paste]. Use all of this for everything I ask you. Ask me if anything is missing.",
        tip: "Keep using this same chat for every other prompt in this pack. That’s how every answer knows your prices and sounds like you.",
      },
    ],
  },
  {
    id: "content",
    number: "02",
    label: "Part two · Content",
    title: "Captions and",
    titleItalic: "Reel ideas.",
    intro: "A month of content ideas in about ten minutes.",
    video: { title: "A month of captions and Reel ideas in 10 minutes", length: "About 3 min" },
    prompts: [
      {
        number: "02",
        title: "Captions for a set",
        useIt: "Every time you post a set.",
        prompt:
          "Write 5 Instagram captions for this set: [upload the photo or describe it]. Under 40 words each, in my voice, ending with a reason to book. Add 5 hashtags for nail clients in [suburb].",
        tip: "Close but not quite? Reply “make number 3 shorter” or “more casual”. You don’t need to start again.",
      },
      {
        number: "03",
        title: "A month of Reel ideas",
        useIt: "At the start of each month.",
        prompt:
          "Give me 30 Reel ideas for my nail business for [month]. For each one: a hook for the first 2 seconds, what to film, and the on-screen text. Mix before-and-afters, tips for clients, behind the scenes and trends.",
        tip: "Pick the 3 ideas you’re most excited about and film them all in one session.",
      },
    ],
  },
  {
    id: "clients",
    number: "03",
    label: "Part three · Clients",
    title: "DMs, quotes and",
    titleItalic: "policies.",
    intro: "Replies that sound like you, written in seconds.",
    video: { title: "DMs, quotes and policies that sound like you", length: "About 4 min" },
    prompts: [
      {
        number: "04",
        title: "DM replies",
        useIt: "When the same questions keep landing in your inbox.",
        prompt:
          "Write short replies in my voice to these DMs: ‘How much for this set?’, ‘Do you have anything Saturday?’, ‘Can you do this design?’ and ‘My nails lifted after 5 days.’ Use my prices and policies. Under 50 words each. Don’t promise anything my policies don’t allow.",
        tip: "Save the replies you like as saved replies in Instagram, so they’re one tap away.",
      },
      {
        number: "05",
        title: "A quote from an inspo photo",
        useIt: "When a client sends a photo and asks “how much?”",
        prompt:
          "A client sent me this inspo photo: [upload it]. Using my price list, which service is it closest to, how long will it take, and what should I quote? Explain in 3 lines. I’ll check it before I send anything.",
        tip: "You know your work best. Always check the time and price yourself before you reply.",
      },
      {
        number: "06",
        title: "Your booking policy",
        useIt: "Once, then again whenever your rules change.",
        prompt:
          "Write a clear, friendly booking policy covering deposits, cancellations, lateness, no-shows and fixes. My rules: [list them]. Make one short version for an Instagram highlight and one for my booking page.",
        tip: "Pin the short version as a story highlight so clients see it before they book.",
      },
      {
        number: "07",
        title: "Aftercare text",
        useIt: "Once. Then send it after every appointment.",
        prompt:
          "Write a Gel-X aftercare message I can text clients after their appointment: what to do, what to avoid and when to rebook. Under 80 words, warm and friendly.",
        tip: "Save it in your phone’s notes so you can send it before the client has left the car park.",
      },
    ],
  },
  {
    id: "business",
    number: "04",
    label: "Part four · Your business",
    title: "Slow weeks, prices and",
    titleItalic: "numbers.",
    intro: "Fill your book, charge what you’re worth and know where you stand.",
    video: { title: "Fill slow weeks, raise prices, know your numbers", length: "About 3 min" },
    prompts: [
      {
        number: "08",
        title: "Fill a slow week",
        useIt: "As soon as you see gaps in next week.",
        prompt:
          "I have [number] empty spots next week on [days]. Give me 3 ways to fill them without discounting, a story post, and a message for clients who haven’t booked in 6 weeks or more.",
        tip: "Do it the Thursday before the quiet week, not on the Monday of it.",
      },
      {
        number: "09",
        title: "Raise your prices",
        useIt: "A few weeks before a price rise.",
        prompt:
          "I’m raising my Gel-X price from [old price] to [new price] on [date]. Write a short, confident message for my regulars and a story post for everyone else. What’s better now: [products, training, retention]. No apologising.",
        tip: "Give your regulars a few weeks’ notice. People rarely mind a price rise; they mind a surprise.",
      },
      {
        number: "10",
        title: "Your weekly numbers",
        useIt: "Every Sunday night.",
        prompt:
          "This week in dollars: takings [amount], product spend [amount]. Clients [number], hours worked [number], new clients [number], rebookings [number]. Last week: [same numbers]. Work out my average per client and what I earned per hour, compare the two weeks, and give me one thing to improve next week.",
        tip: "Check the maths yourself. Not sure what you should be charging?",
        tipLink: { label: "Try my free Pricing Calculator.", href: "/pricing-calculator" },
      },
    ],
  },
];
