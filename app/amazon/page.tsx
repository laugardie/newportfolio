"use client";

import { Tweet } from "react-tweet";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";

// `openable` cards have a sheet with more context behind them.
// The sheet opens with a quiet line of facts and, when the sections don't say it themselves, what the
// project is (`name` + `intro`). `link` points to where the work lives today.
type About = {
  name?: string;
  intro?: string;
  kind: string;
  meta: string[];
  link?: { label: string; href: string };
};
// A tile shows a piece of work on a grey card with a short caption under it, a light pass rather than
// a case study. Its images are 2x exports shown at their natural size; `wide` spans two columns, as
// tall as the others at 11:4. A `full` tile is a whole screen: it spans the row and sets the screen in
// the card at the row's width, with the frame and shadow it was exported with. A tile with no images yet shows a placeholder.
// An `embed` tile shows a live page, like a Figma file, filling the card instead of an image. A video plays
// once: a `phone` recording at a phone's height, any other at the card's width.
type Tile = {
  name: string;
  note?: string;
  images: string[];
  wide?: boolean;
  full?: boolean;
  bottom?: boolean;
  embed?: string;
  phone?: boolean;
};
// Every page reads the same way: a few short sections, each with an optional heading and paragraph of
// context followed by the work that shows it.
type Section = { heading?: string; body?: string; tiles: Tile[] };
// A story reads like a written case study, a lighter take on it: short passages of text in a narrow column,
// each followed by the work at full width or two side by side. `bleed` is for images that are finished
// compositions with their own background, so they fill the card instead of sitting on it. A figure with
// no image yet shows a placeholder with its `note`, saying what goes there. A `tweet` figure embeds the post
// at that URL instead of an image. `plain` is for images that already carry a frame and shadow, so they sit
// on the page with no card at all.
// A `table` figure sets a few numbers in the card, like how a tip splits. `chosen` rings the option that was built in green, the winner.
type Figure = {
  image?: string;
  tweet?: string;
  // `embed` shows a live page, like a Figma file, filling the card.
  embed?: string;
  table?: { head: string[]; rows: string[][] };
  caption: string;
  bleed?: boolean;
  plain?: boolean;
  note?: string;
  chosen?: boolean;
  // `cover` fills the slot's full width and crops the picture top and bottom, keeping its middle.
  cover?: boolean;
  // `whole` is the whole picture to open when the figure is expanded, when the slide shows a crop of it.
  whole?: string;
  // A crop with no frame of its own gets rounded corners, so it sits on the card as a piece.
  rounded?: boolean;
  // A `matte` is the colour of the screenshot's own page: the card takes it and drops its padding, so the
  // picture fills the card and any space left over reads as more of the page.
  matte?: string;
  // A `stat` is a tile with a big figure and what it stands for, instead of a picture.
  // With `quote`, `big` is what someone said and the tile reads it as a quote, two to a row.
  stat?: { big: string; label: string; note?: string; quote?: boolean };
};
// `label` is the part of the story it belongs to (situation, action, result); `quote` is the one line to remember.
type Passage = {
  label?: string;
  heading: string;
  quote?: string;
  body?: string[];
  // A third value of true puts the description on its own line under the lead.
  points?: [string, string, boolean?][];
  // `link` opens the work itself in a new tab, like a Figma file to show live if asked.
  link?: { label: string; href: string };
};
// `stack` sets the figures one above the other instead of side by side.
type Block = Passage | { figures: Figure[]; stack?: boolean };
type Card = {
  title: string;
  body: string;
  image?: string;
  openable?: boolean;
  about?: About;
  sections?: Section[];
  story?: Block[];
  // The closing page is just its icon and a thank-you, centred, without the structure of a project page.
  closing?: boolean;
  // A white thumbnail would vanish on the open page's white, so there it sits on the same grey as the chapter counter instead.
  greyWhenOpen?: boolean;
};

const CARDS: Card[] = [
  {
    title: "Gumroad",
    body: "Designing the tools creators use to sell their work online.",
    image: "/assets/resend-gumroad.jpg",
    openable: true,
    about: {
      name: "Tipping.",
      intro:
        "It added 4.5% to GMV in the first days, but creators didn't like how hard it pushed their buyers. Here's what I changed, and what I learned.",
      kind: "Gumroad",
      meta: ["Product Designer", "Designed end to end, working with the CEO", "Shipped August 2024, reworked January 2025"],
    },
    // Follows the talk: one slide per beat.
    story: [
      {
        figures: [
          {
            // The order summary, cropped from the checkout frame in Figma so the tip options read on a shared screen.
            image: "/assets/tipping/tip-crop.png",
            caption: "",
            matte: "var(--color-bg)",
          },
        ],
      },
      {
        heading: "Context",
        body: [
          "At Gumroad, creators sell digital products directly to their audiences: courses, templates, ebooks and so on.",
        ],
      },
      {
        // Gumroad's annual report to the SEC (Form C-AR, May 2024, three months before tipping):
        // "around 20,000 creators who sell their work with us every month", "Gumroad Discover ... drives around 4% of our GMV",
        // and "a flat percentage of each sale" (10% since February 2023).
        figures: [
          { stat: { big: "20,000", label: "Creators selling each month", note: "Active sellers, not sign-ups." }, caption: "" },
          { stat: { big: "96%", label: "Of sales", note: "From the creator's own fans." }, caption: "" },
          { stat: { big: "10%", label: "Gumroad's fee", note: "On every sale." }, caption: "" },
        ],
      },
      {
        heading: "Goal",
        points: [
          ["Grow GMV by 1–15%.", ""],
        ],
      },
      {
        figures: [
          {
            tweet: "https://twitter.com/gumroad/status/1822260682198311396",
            caption: "",
          },
        ],
      },
      {
        heading: "Constraints",
        body: ["I designed it end to end, within two constraints."],
      },
      {
        // The poll went out on August 7, 2024 and tipping shipped on the 10th.
        figures: [
          { stat: { big: "3 days", label: "Speed", note: "From poll to launch." }, caption: "" },
          {
            stat: { big: "1 → many", label: "Several creators", note: "One tip, one cart, many creators." },
            caption: "",
          },
        ],
      },
      {
        // Each option is named under its picture, so the slide needs no list.
        heading: "Exploring solutions",
      },
      {
        figures: [
          {
            image: "/assets/tipping/explore-coffee.png",
            caption: "Coffee product.",
          },
          {
            image: "/assets/tipping/explore-after-pay.png",
            caption: "Screen after Pay.",
          },
          {
            image: "/assets/tipping/explore-per-creator.png",
            caption: "A tip for each creator.",
          },
          {
            image: "/assets/tipping/explore-one-tip.png",
            caption: "One tip above Pay.",
            chosen: true,
          },
        ],
      },
      {
        heading: "One tip, split fairly",
        body: ["The buyer makes one choice. Behind the scenes, the tip is split by each creator's share of the cart."],
      },
      {
        figures: [
          {
            table: {
              head: ["Cart", "Creator A ($30)", "Creator B ($10)"],
              rows: [
                ["20% tip ($8)", "$6", "$2"],
                ["$10 custom tip", "$7.50", "$2.50"],
              ],
            },
            caption: "",
          },
        ],
      },
      {
        heading: "The default",
        points: [
          ["The CEO proposed 20% preselected,", "to grow GMV."],
          ["I raised a concern in a design review:", "buyers could pay a tip they never chose."],
          ["We shipped 20%.", ""],
        ],
      },
      {
        figures: [
          // The tip block from the checkout in Figma, its frame background cleared so it sits on the slide's grey.
          { image: "/assets/tipping/tip-20-preselected-v2.png", caption: "" },
        ],
      },
      {
        heading: "Results and feedback",
        body: [
          "In the first days after we launched, we tried two defaults at checkout. But the feedback told a different story:",
        ],
        points: [
          ["Pressured.", "Creators thought we were pressuring their customers."],
          ["Missed.", "Buyers didn't notice they were tipping."],
          ["Unclear.", "Buyers didn't know how much they were tipping."],
        ],
      },
      {
        figures: [
          {
            table: {
              head: ["Default", "GMV lift"],
              rows: [
                ["20%", "≈ +4.5%"],
                ["No tip", "≈ +0.7%"],
              ],
            },
            caption: "",
          },
        ],
      },
      {
        heading: "Fixing the experience",
        points: [
          ["I recommended dropping the default.", ""],
          ["The tip moved next to the order summary.", "Choose a tip, see it in the total, in that order.", true],
          ["“No tip” instead of 0%.", ""],
          ["15, 20 and 25%.", "20% moves to the middle."],
        ],
      },
      {
        stack: true,
        figures: [
          {
            // The launch checkout from Figma, cropped to the order summary and the tip beside it.
            image: "/assets/tipping/first-launch-figma.png",
            caption: "Before",
            matte: "var(--color-bg)",
          },
          {
            image: "/assets/tipping/after-figma.png",
            caption: "After",
            matte: "var(--color-bg)",
            chosen: true,
          },
        ],
      },
      {
        // The per-country averages (US 2.4%, India 0.7%) are left out: the CEO posted them on Jan 2, 2025,
        // before the default was dropped, so they describe the 20% default, not the fix.
        heading: "After the fix",
        body: ["Tips got smaller, but buyers chose to give them."],
      },
      {
        figures: [
          { stat: { big: "≈ 0", label: "Tipping tickets", note: "They almost disappeared after the fix." }, caption: "" },
        ],
      },
      {
        heading: "Looking back",
        body: ["Raise a concern with a plan, not just an opinion."],
      },
      {
        // The plan, as tiles like the constraints: what I'd bring next time.
        figures: [
          { stat: { big: "01", label: "Guardrail metrics", note: "Conversion, refunds, support tickets." }, caption: "" },
          { stat: { big: "02", label: "A date to check them", note: "Days after launch, not months." }, caption: "" },
        ],
      },
    ],
  },
  {
    title: "Flexile",
    body: "Alongside Gumroad, I helped design Flexile, a product to pay contractors and manage equity.",
    image: "/assets/flexile/card-blue.jpg",
    openable: true,
    about: {
      name: "GitHub integration.",
      intro: "Admins used to open every pull request before paying. Now they only look at the few that need it.",
      kind: "Flexile",
      meta: ["Product Designer", "The only designer in a team of 14", "Shipped January 2026"],
    },
    story: [
      {
        figures: [
          {
            image: "/assets/flexile/hero-3.png",
            whole: "/assets/flexile/hero-3-whole.png",
            caption: "",
            bleed: true,
          },
        ],
      },
      {
        heading: "Context",
        body: [
          "Gumroad's code is open source. Contributors from all over the world pick up an issue, and get a bounty when their pull request is merged. They're paid through Flexile.",
        ],
      },
      {
        // From Gumroad's 2026 annual meeting (27:09), a spoken estimate, so it's a range.
        figures: [
          { stat: { big: "100+", label: "Contributors", note: "From all over the world." }, caption: "" },
          // "At least 150k… 150, 200k", said from memory at the 2026 annual meeting: the total so far, not a monthly figure.
          { stat: { big: "$150–200K", label: "In bounties so far", note: "Paid through Flexile since the program began." }, caption: "" },
          { stat: { big: "100–170", label: "Pull requests a month", note: "Merged in the Gumroad repo." }, caption: "" },
        ],
      },
      {
        heading: "The problem",
        body: [
          "Flexile knew nothing about GitHub. A pull request was just a line of text, so admins opened every one to check it before paying.",
        ],
      },
      {
        // The same invoice as the hero, as it looked before the integration: each pull request typed as text.
        figures: [
          {
            image: "/assets/flexile/invoice-before.png",
            whole: "/assets/flexile/invoice-before-whole.png",
            caption: "",
            bleed: true,
          },
        ],
      },
      {
        heading: "Goal",
        body: ["Cut the manual checks, without paying the wrong person or paying twice."],
      },
      {
        // What "right" means, as tiles like Tipping's constraints: one word each, read at a glance.
        figures: [
          { stat: { big: "Who", label: "Right person", note: "They wrote it, and it's merged." }, caption: "" },
          { stat: { big: "$", label: "Right amount", note: "It matches the bounty on GitHub." }, caption: "" },
          { stat: { big: "1×", label: "Paid once", note: "Never on two invoices." }, caption: "" },
        ],
      },
      {
        heading: "Writing the invoice",
        body: [
          "Flexile now does these checks on its own. A contributor pastes a pull request link, and the line turns into the repo, the title and the bounty.",
        ],
      },
      {
        figures: [
          {
            image: "/assets/githubintegration.mp4",
            caption: "",
            bleed: true,
          },
        ],
      },
      {
        heading: "Connecting GitHub",
        body: [
          "Contributors don't go looking for the setting: the moment they paste a pull request, the invoice asks them to connect GitHub.",
        ],
      },
      {
        figures: [
          {
            image: "/assets/flexile/contractor-github-alert-closeup.png",
            whole: "/assets/flexile/contractor-github-alert-closeup-whole.png",
            caption: "",
            bleed: true,
          },
        ],
      },
      {
        heading: "Reviewing the invoice",
        body: [
          "On real invoices, almost every label said “Verified”, so the problems got lost. Now only the lines that need a look get a dot.",
        ],
      },
      {
        figures: [
          {
            image: "/assets/flexile/invoice-labels-wide.png",
            whole: "/assets/flexile/invoice-labels-whole.png",
            caption: "A label on every line.",
            bleed: true,
          },
          {
            image: "/assets/flexile/invoice-dots-wide.png",
            whole: "/assets/flexile/invoice-dots-whole.png",
            caption: "A dot only where it's needed.",
            bleed: true,
            chosen: true,
          },
        ],
        stack: true,
      },
      {
        heading: "The card behind the dot",
        body: [
          "Everything about the pull request, one hover away. It warns, but never blocks: the admin decides.",
        ],
      },
      {
        figures: [
          {
            image: "/assets/flexile/cards-7.png",
            whole: "/assets/flexile/cards-7-whole.png",
            caption: "The card in four states.",
            bleed: true,
          },
        ],
      },
      {
        // Ershad at Gumroad's 2026 annual meeting (50:59), trimmed from the auto-captions.
        heading: "Results and feedback",
        quote:
          "“Previously I had to open every invoice and go to the pull request. Now I just click the button and approve invoices much faster.”",
        body: [
          "Gumroad's CEO, at the 2026 annual meeting.",
        ],
      },
      {
        figures: [
          {
            tweet: "https://twitter.com/gumroad/status/2021356945542918313",
            caption: "",
          },
        ],
      },
      {
        heading: "Looking back",
        body: ["Two things I'd keep, and one I'd add."],
      },
      {
        // What I'd bring next time, as tiles like Tipping's.
        figures: [
          { stat: { big: "01", label: "Real data, early", note: "That's how I caught the labels." }, caption: "" },
          { stat: { big: "02", label: "Less is more", note: "A dot only where admins need to look." }, caption: "" },
          { stat: { big: "03", label: "Measure from day one", note: "Time per invoice and problems flagged." }, caption: "" },
        ],
      },
    ],
  },
  {
    title: "Gumroad design system",
    body: "Getting design and code to speak the same language.",
    image: "/assets/gumroad-ds/card-coin.jpg",
    greyWhenOpen: true,
    openable: true,
    about: {
      name: "Design system.",
      intro: "Design and code had drifted apart, and Gumroad was about to open its code. With a designer and an engineer, I got the system ready to be shared.",
      kind: "Gumroad",
      meta: ["Product Designer", "Published August 2024"],
    },
    // Shaped like Jason's write-up (jchang.cc/projects/gumroad-design-system): the problem, the two
    // designer/developer goals, each person's own area, then building in public. Mine is components, names and code.
    story: [
      {
        // The cover of the design system file in Figma (Cover page, frame 16631:33191).
        figures: [{ image: "/assets/gumroad-ds/ds-cover-pink.png", caption: "", bleed: true }],
      },
      {
        // Comment counts from the audit table in Notion (at least 133 across the pieces shown).
        heading: "The problem",
        body: [
          "Three gaps, and all of them cost us time.",
        ],
      },
      {
        // The three problems, as my portfolio write-up, Jason's post and Sahil's letter describe them.
        figures: [
          { stat: { big: "2", label: "Sources of truth", note: "Developers couldn't tell which component a design used." }, caption: "" },
          { stat: { big: "½", label: "Half a language", note: "Every handoff needed a conversation." }, caption: "" },
          { stat: { big: "Drift", label: "Inconsistencies", note: "The same component looked different from screen to screen." }, caption: "" },
        ],
      },
      {
        // One goal for each problem on the slide before, in the same order.
        heading: "Goal",
        body: ["Done meant all 26 pieces matching in Figma and code, documented, and ready to publish."],
        points: [
          ["One source of truth.", "Figma and code say the same thing.", true],
          ["One language.", "Names designers and developers both understand.", true],
          ["Consistency.", "Each component looks and works the same across the product.", true],
        ],
      },
      {
        // From the Notion audit: 26 rows; mine 16 done + 2 in review, 2 shared (colours, typography), 6 the other designer's.
        // My 10 design-system PRs, July–September 2024, in the old anti-work/gumroad repo (local: ~/projects/antiwork/old/gumroad-old):
        // #28365 promo sticker, #28397 button names, #28425 alert font sizes, #28457 tooltip alignment, #28483 pill x-icon,
        // #28485 pill names, #28741 placeholder styles, and the rich text toolbar: #28719, #28812, #28865.
        // My part: 16 pieces done, 2 shared on colours and typography, 2 in review. Threads, naming
        // discussions and PRs #28397, #28425, #28483, #28485 are behind each row.
        heading: "The audit",
        body: ["I audited 20 of its 26 pieces, Figma against code, and shipped 10 pull requests to bring the code in line."],
      },
      {
        figures: [
          {
            image: "/assets/gumroad-ds/notion-audit-names.png",
            caption: "",
          },
        ],
      },
      {
        heading: "From audit to code",
        body: ["Every fix followed the same path: agree on it, update Figma, ship the code, and document it."],
      },
      {
        stack: true,
        figures: [
          {
            image: "/assets/gumroad-ds/pr-button-names.png",
            whole: "/assets/gumroad-ds/pr-button-names-whole.png",
            caption: "Button colours in Storybook, before and after my pull request.",
          },
          {
            image: "/assets/gumroad-ds/doc-buttons.png",
            whole: "/assets/gumroad-ds/doc-buttons-whole.png",
            caption: "Its page in Figma.",
          },
        ],
      },
      {
        // Figma Community "used by", December 2026. antiwork/gumroad open source since April 2025;
        // CONTRIBUTING.md lists 31 shared UI components contributors must use. 112 human contributors on
        // GitHub (antiwork/gumroad, December 2026). 237K: views on the CEO's launch post, August 14, 2024. External PRs built from my checkout specs: #2458, #2301.
        heading: "Open to everyone",
        link: { label: "Open in Figma", href: "https://www.figma.com/design/WroHGgtYiePJNSh20J0G65/Gumroad-Design-System--Community-Beta-?node-id=16631-33088&t=7olOSJVybppJjym4-1" },
        body: ["In August 2024, we published it on the Figma Community, for anyone to use."],
      },
      {
        // The published file, live. The CEO announced it on X on August 14, 2024 (shl/status/1823746825783763439).
        figures: [
          {
            embed: "https://embed.figma.com/design/WroHGgtYiePJNSh20J0G65/Gumroad-Design-System--Community-Beta-?node-id=16631-33088&embed-host=share&page-selector=true&footer=false",
            caption: "",
          },
        ],
      },
      {
        heading: "Impact",
        body: ["People outside Gumroad didn't just look at it. They built with it."],
      },
      {
        figures: [
          { stat: { big: "3.6k", label: "Designers using it", note: "On the Figma Community." }, caption: "" },
          { stat: { big: "112", label: "Contributors", note: "Contributors to the open-source code, where the components live." }, caption: "" },
        ],
      },
      {
        heading: "Looking back",
        body: ["The hard part wasn't building the components. It was agreeing on them."],
      },
      {
        figures: [
          { stat: { big: "01", label: "Names before pixels", note: "A name both sides understand saves a meeting." }, caption: "" },
          { stat: { big: "02", label: "Keep Figma and code linked", note: "So they can't drift apart again." }, caption: "" },
          { stat: { big: "03", label: "Document the use", note: "So anyone joining knows when to use each component." }, caption: "" },
        ],
      },
    ],
  },
  {
    title: "Q&A",
    body: "Thank you! Happy to answer any questions.",
    image: "/assets/resend-qa-2.png",
    openable: true,
    about: { kind: "Q&A", meta: [] },
    closing: true,
  },
];

// Openable cards read as chapters: "01 / 03". The closing Q&A isn't one.
const CHAPTERS = CARDS.filter((c) => c.openable && !c.closing);

// Inside a project the page doesn't scroll: it's a run of slides, one idea each, stepped with ←/→.
// The first slide is the title, with the project's opening image beside it. After that, each passage
// takes the work that follows it; work that follows other work gets a slide of its own. Each tile of
// a section page is a slide.
type Slide = {
  title?: boolean;
  passage?: Passage;
  figures?: Figure[];
  stack?: boolean;
  tile?: Tile;
};
function slidesOf(card: Card): Slide[] {
  if (card.closing) return [{}];
  const out: Slide[] = [{ title: true }];
  const bare = (s: Slide) => !s.figures && !s.tile;
  for (const b of card.story ?? []) {
    const last = out[out.length - 1];
    if (!("figures" in b)) out.push({ passage: b });
    else if (bare(last)) Object.assign(last, { figures: b.figures, stack: b.stack });
    else out.push({ figures: b.figures, stack: b.stack });
  }
  for (const sec of card.sections ?? []) {
    sec.tiles.forEach((tile, i) => {
      const last = out[out.length - 1];
      const passage =
        i === 0 && sec.heading ? { heading: sec.heading, body: sec.body ? [sec.body] : undefined } : undefined;
      if (last.title && bare(last) && !passage) last.tile = tile;
      else out.push({ passage, tile });
    });
  }
  return out;
}

const EASE = [0.215, 0.61, 0.355, 1] as const;

// Where a card sits relative to the active one: 0 is centre, ±1 beside it, ±2 at the edges, the rest hidden.
// The deck reads in order and doesn't wrap: before the first card the left is empty, after the last the right.
function offsetOf(i: number, active: number) {
  return i - active;
}

// The card's side, matching h/w-[min(24rem,60vw)].
function cardSize(vw: number) {
  return Math.min(384, vw * 0.6);
}

// How wide a turned card looks, as a share of the focused one's side. Measured in the browser: the
// turn foreshortens it but the perspective brings its near edge forward again, about the same for both.
const TURNED_SEEN = 0.76;

// Positions are in px from the centre; `vw` is the viewport width. The visible gaps between cards
// are all the same, sized so the outer cards land on the edge of the screen, cut in half, so it
// reads as more to come. On narrow screens the gap keeps a minimum and the outer cards come in.
function placement(offset: number, vw: number) {
  const d = Math.abs(offset);
  const side = Math.sign(offset);
  const card = cardSize(vw);
  const near = card * TURNED_SEEN;
  const far = card * TURNED_SEEN;
  const gap = Math.max(16, (vw / 2 - card / 2 - near - far / 2) / 2);
  const x1 = card / 2 + gap + near / 2;
  if (d === 0)
    return {
      x: 0,
      scale: 1,
      rotateY: 0,
      opacity: 1,
      filter: "blur(0px)",
      zIndex: 3,
    };
  if (d === 1)
    return {
      x: side * x1,
      scale: 0.74,
      rotateY: side * -32,
      opacity: 0.9,
      filter: "blur(1.5px)",
      zIndex: 2,
    };
  if (d === 2)
    return {
      x: side * (x1 + near / 2 + gap + far / 2),
      scale: 0.6,
      rotateY: side * -52,
      opacity: 0.55,
      filter: "blur(6px)",
      zIndex: 1,
    };
  // Anything further out is tucked away past the edges.
  return {
    x: side * (vw / 2 + card),
    scale: 0.5,
    rotateY: side * -60,
    opacity: 0,
    filter: "blur(8px)",
    zIndex: 0,
  };
}

function RoundButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink transition-colors duration-200 hover:bg-[color:var(--color-row-hover)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-surface"
    >
      {children}
    </button>
  );
}

// Tweets render from data our own /api/tweet route fetches, not Twitter's widget script, which Brave
// and ad blockers block.
function TweetEmbed({ url }: { url: string }) {
  const id = url.split("/").pop() ?? "";
  return (
    <div data-theme="light" className="flex w-full justify-center [&_.react-tweet-theme]:!my-0">
      <Tweet id={id} apiUrl={`/api/tweet/${id}`} />
    </div>
  );
}

// A video in a story waits on its first frame until it's played, so it starts when the talk gets to
// it. Its button plays or pauses it; clicking the video does too, or opens it large when it can `expand`.
// It loops, muted.
// A picture that sits narrower than its slot is centred in it, while the caption under it sits at the slot's
// left edge. This tells the figure where the picture starts, so the caption can line up under it.
function AnchoredImg(props: React.ComponentProps<typeof motion.img>) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = ref.current;
    const figure = img?.closest("figure");
    if (!img || !figure) return;
    const measure = () => {
      if (!img.complete) return;
      const left =
        img.offsetParent === figure.offsetParent
          ? img.offsetLeft - figure.offsetLeft
          : img.getBoundingClientRect().left - figure.getBoundingClientRect().left;
      figure.style.setProperty("--media-left", `${left}px`);
    };
    measure();
    img.addEventListener("load", measure);
    const ro = new ResizeObserver(measure);
    ro.observe(img);
    ro.observe(figure);
    return () => {
      img.removeEventListener("load", measure);
      ro.disconnect();
    };
  }, []);
  return <motion.img ref={ref} {...props} />;
}

function StoryVideo({ src, className, expand }: { src: string; className: string; expand?: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // The video is contained, so the picture can be smaller than its element. `box` is where the picture
  // actually shows, so the button sits in its corner instead of out in the letterbox.
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const measure = useCallback(() => {
    const v = ref.current;
    if (!v || !v.videoWidth || !v.videoHeight) return;
    const scale = Math.min(v.clientWidth / v.videoWidth, v.clientHeight / v.videoHeight);
    const width = v.videoWidth * scale;
    const height = v.videoHeight * scale;
    // The caption sits outside, in the figure: tell it where the picture starts and how much empty
    // space is under it, so it lines up under the picture rather than under the empty box.
    const figure = v.closest("figure");
    if (figure) {
      figure.style.setProperty("--media-left", `${v.offsetLeft + (v.clientWidth - width) / 2}px`);
      figure.style.setProperty("--media-gap", `${(v.clientHeight - height) / 2}px`);
    }
    setBox({
      left: v.offsetLeft + (v.clientWidth - width) / 2,
      top: v.offsetTop + (v.clientHeight - height) / 2,
      width,
      height,
    });
  }, []);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const ro = new ResizeObserver(measure);
    ro.observe(v);
    return () => ro.disconnect();
  }, [measure]);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play();
    else v.pause();
  };
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <video
        ref={ref}
        src={src}
        preload="auto"
        muted
        loop
        playsInline
        onClick={() => {
          if (!expand) return toggle();
          ref.current?.pause();
          expand();
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={measure}
        className={`cursor-pointer ${className}`}
      />
      <button
        type="button"
        aria-label={playing ? "Pause video" : "Play video"}
        onClick={toggle}
        style={
          box
            ? {
                left: box.left + box.width - 40 - 24,
                top: box.top + box.height - 40 - 24,
              }
            : { visibility: "hidden" }
        }
        className="absolute flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-[0_2px_8px_rgba(0,0,0,0.12)] backdrop-blur transition-colors duration-200 hover:bg-white"
      >
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden>
            <rect x="2.5" y="1.5" width="3" height="11" rx="1" />
            <rect x="8.5" y="1.5" width="3" height="11" rx="1" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden>
            <path d="M3.5 2.2v9.6a.8.8 0 0 0 1.2.7l7.6-4.8a.8.8 0 0 0 0-1.4L4.7 1.5a.8.8 0 0 0-1.2.7Z" />
          </svg>
        )}
      </button>
    </div>
  );
}

// Opening a card is one movement: the page grows out of the card while its logo travels into the
// page's header, then the content settles in. Closing, the page fades out while the logo grows back
// into the card. Both ride a spring with no bounce, so they arrive and leave like something
// physical. The rest thresholds are tight because the logo swaps with the real card when it settles.
const OPEN_S = 0.5;
const CLOSE_S = 0.4;
const spring = (s: number) => ({
  type: "spring" as const,
  visualDuration: s,
  bounce: 0,
  restDelta: 0.0005,
  restSpeed: 0.001,
});
// On the way in the logo holds its size for a moment, so it reads as the card lifting off the page,
// then lands ahead of the page so the content never comes in under it.
const LOGO_HOLD = 0.08;
const LOGO_LAND = 0.8;

type Rect = { x: number; y: number; size: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Moving between projects on the page: the old one leaves the way you're going, the new one comes in.
const slide = {
  enter: (dir: number) => ({ x: 48 * dir, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { duration: 0.3, ease: EASE } },
  exit: (dir: number) => ({
    x: -48 * dir,
    opacity: 0,
    transition: { duration: 0.16, ease: "easeIn" as const },
  }),
};

// The page's content follows the page in, one block after another, so it's never empty for long.
const content = {
  hidden: { opacity: 0, y: 12, transition: { duration: 0.12 } },
  shown: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: EASE, delay: OPEN_S * 0.4 + i * 0.05 },
  }),
};

export default function AmazonDeck() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  // `entered` sends the other cards away; `paged` keeps the page up until it has shrunk back.
  const [entered, setEntered] = useState(false);
  const [paged, setPaged] = useState(false);
  // The logo has reached the header: the in-page copy takes over, so it scrolls with the page.
  const [landed, setLanded] = useState(false);
  // Going home straight from a page: the page fades away while the avatar grows back, and the
  // carousel behind it leaves at once, unseen.
  const [homing, setHoming] = useState(false);
  // The closing page is black, so the name over it turns white the moment the black reaches it.
  const dark = !homing && !!CARDS[active].closing;
  const nameRef = useRef<HTMLSpanElement>(null);
  const [vw, setVw] = useState(1440);
  // The intro stagger should only play once, not on every step.
  const [introDone, setIntroDone] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLElement>(null);
  // Which way the slides are moving, so the next one comes in from that side.
  const [dir, setDir] = useState(1);
  // The edge strip under the mouse, so the arrow on that side can show which way a click goes.
  const [hoverSide, setHoverSide] = useState(0);
  // Which edge strip a point is in: -1 left, 1 right, 0 the middle. About an eighth of the width each.
  const edgeOf = (x: number) => {
    const strip = Math.max(96, window.innerWidth * 0.125);
    return x < strip ? -1 : x > window.innerWidth - strip ? 1 : 0;
  };
  // The slide shown inside the open project.
  const [slideAt, setSlideAt] = useState(0);
  // The image opened full screen from a page, to see the work up close.
  const [zoom, setZoom] = useState<string | null>(null);
  // Once ←/→ has moved off the image that was opened, the zoom fades out rather than settling into a
  // card that may be off screen.
  const [zoomMoved, setZoomMoved] = useState(false);
  const openZoom = (src: string) => {
    setZoomMoved(false);
    setZoom(src);
  };
  // After the first project, the content comes in with the slide rather than its own stagger.
  const switched = useRef(false);
  const reduce = useReducedMotion();
  // A zoomed image grows out of its place on the page and settles back into it, like a photo in Photos.
  const zoomMotion = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 300, damping: 34 };

  // One progress value drives the page's clip and the travelling logo, so they always move together.
  const progress = useMotionValue(0);
  const from = useRef<Rect>({ x: 0, y: 0, size: 0 });
  const to = useRef<Rect>({ x: 0, y: 0, size: 0 });
  // Closing, the page holds its full size and fades; only the logo travels.
  const closing = useRef(false);
  const clipPath = useTransform(progress, (t) => {
    if (typeof window === "undefined") return "none";
    if (closing.current) return "inset(0px round 0px)";
    const f = from.current;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const top = lerp(f.y, 0, t);
    const left = lerp(f.x, 0, t);
    const right = lerp(w - f.x - f.size, 0, t);
    const bottom = lerp(h - f.y - f.size, 0, t);
    return `inset(${top}px ${right}px ${bottom}px ${left}px round ${lerp(f.size * 0.22, 0, t)}px)`;
  });
  // Opening, the page dissolves in near the card so it never shows a white rim around it; closing,
  // it stays full size and fades out in the first half while the logo travels the whole way back.
  const pageOpacity = useTransform(progress, (t) =>
    closing.current ? Math.min(1, Math.max(0, (t - 0.5) / 0.5)) : Math.min(1, t / 0.3),
  );
  const onBlack = useTransform(progress, (t) => {
    const name = nameRef.current?.getBoundingClientRect();
    if (!name || t === 0) return false;
    if (closing.current) return t > 0.75;
    const f = from.current;
    return t >= 0.15 && lerp(f.y, 0, t) <= name.top + name.height / 2 && lerp(f.x, 0, t) <= name.left;
  });
  const nameInk = useTransform(onBlack, (b) => (b ? "#fff" : "var(--color-ink)"));
  const nameBody = useTransform(onBlack, (b) => (b ? "rgba(255, 255, 255, 0.6)" : "var(--color-body)"));
  const logoT = useTransform(progress, (t) =>
    closing.current ? t : Math.min(1, Math.max(0, (t - LOGO_HOLD) / (LOGO_LAND - LOGO_HOLD))),
  );
  const logoX = useTransform(logoT, (t) => lerp(from.current.x, to.current.x, t));
  const logoY = useTransform(logoT, (t) => lerp(from.current.y, to.current.y, t));
  const logoSize = useTransform(logoT, (t) => lerp(from.current.size, to.current.size, t));
  const logoRadius = useTransform(logoSize, (s) => s * 0.22);
  const logoShadow = useTransform(logoT, (t) => `0 30px 60px -24px rgba(0, 0, 0, ${0.25 * (1 - t)})`);

  const canEnter = !!CARDS[active].openable;
  const chapter = CHAPTERS.indexOf(CARDS[active]);
  const about = CARDS[active].about;
  const sections = CARDS[active].sections;
  const story = CARDS[active].story;
  const slides = useMemo(() => slidesOf(CARDS[active]), [active]);
  const current = slides[Math.min(slideAt, slides.length - 1)];
  // A passage that is only a heading keeps just the title's width beside the work, so the work gets the rest.
  const bare = !!current.passage && !current.passage.body && !current.passage.points && !current.passage.quote && !current.passage.link;
  // Zoomed in, ←/→ step through the page's images in the order they appear, each with its caption.
  const zoomables = useMemo(() => {
    const all: { src: string; name?: string; note?: string; whole?: string }[] = [
      ...(sections ?? []).flatMap((sec) => sec.tiles.flatMap((t) => t.images.map((src) => ({ src, ...t })))),
      ...(story ?? []).flatMap((b) =>
        "figures" in b ? b.figures.flatMap((f) => (f.image ? [{ src: f.image, note: f.caption, whole: f.whole }] : [])) : [],
      ),
    ];
    return all.filter((z, i) => all.findIndex((o) => o.src === z.src) === i);
  }, [sections, story]);
  const zoomed = zoomables.find((z) => z.src === zoom);
  const stepZoom = useCallback(
    (delta: number) => {
      if (!zoom || zoomables.length < 2) return;
      const i = zoomables.findIndex((z) => z.src === zoom);
      setZoomMoved(true);
      setZoom(zoomables[(i + delta + zoomables.length) % zoomables.length].src);
    },
    [zoom, zoomables],
  );

  // The focused card sits centred in the stage at full size.
  const measureCard = useCallback(() => {
    const stage = stageRef.current?.getBoundingClientRect();
    if (!stage) return;
    from.current = {
      x: stage.left + (stage.width - stage.height) / 2,
      y: stage.top,
      size: stage.height,
    };
  }, []);
  const measureIcon = useCallback(() => {
    const icon = iconRef.current?.getBoundingClientRect();
    // A page with no header icon (the closing one) takes the logo into the middle of the screen until it's gone.
    to.current = icon
      ? { x: icon.left, y: icon.top, size: icon.width }
      : { x: window.innerWidth / 2, y: window.innerHeight / 2, size: 0 };
  }, []);

  const enter = useCallback(() => {
    if (!CARDS[active].openable) return;
    measureCard();
    switched.current = false;
    setSlideAt(0);
    progress.set(0);
    setLanded(false);
    setEntered(true);
    setPaged(true);
  }, [active, measureCard, progress]);

  // Once the page is mounted its header icon can be measured, and the growth can start.
  useLayoutEffect(() => {
    if (!paged || !entered) return;
    measureIcon();
    const controls = animate(progress, 1, {
      ...(reduce ? { duration: 0 } : spring(OPEN_S)),
      onComplete: () => setLanded(true),
    });
    return () => controls.stop();
  }, [paged, entered, measureIcon, progress, reduce]);

  const leave = useCallback(() => {
    if (!landed || homing) return;
    // The page may have scrolled: the logo starts back from wherever the header icon is now.
    measureIcon();
    measureCard();
    closing.current = true;
    setLanded(false);
    setEntered(false);
    animate(progress, 0, {
      ...(reduce ? { duration: 0 } : spring(CLOSE_S)),
      onComplete: () => {
        closing.current = false;
        setPaged(false);
      },
    });
  }, [landed, homing, measureIcon, measureCard, progress, reduce]);

  // ←/→ step through the slides, and stop at either end: a project is left only by closing it.
  const turn = useCallback(
    (delta: number) => {
      if (!landed || homing) return;
      const to = slideAt + delta;
      if (to < 0 || to >= slides.length) return;
      switched.current = true;
      setDir(delta);
      setSlideAt(to);
    },
    [landed, homing, slideAt, slides.length],
  );
  // A strip down each edge of the slide turns it: the right one forward, the left one back. The middle is
  // left to the content, so a click there never turns the page by accident. Anything that does its own thing
  // on click keeps it: images zoom, videos play, links and tweets open, buttons press. A click that ends a
  // text selection doesn't turn the page either.
  const clickTurn = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("a, button, img, video, iframe, [data-theme]")) return;
    if (window.getSelection()?.toString()) return;
    const side = edgeOf(e.clientX);
    if (side) turn(side);
  };
  const canTurn = hoverSide < 0 ? slideAt > 0 : hoverSide > 0 && slideAt < slides.length - 1;
  const jump = (to: number) => {
    if (to === slideAt) return;
    switched.current = true;
    setDir(to > slideAt ? 1 : -1);
    setSlideAt(to);
  };

  const close = useCallback(() => {
    if (paged) setHoming(true);
    setOpen(false);
  }, [paged]);

  const homed = useCallback(() => {
    if (!homing) return;
    progress.set(0);
    setLanded(false);
    setEntered(false);
    setPaged(false);
    setHoming(false);
  }, [homing, progress]);

  useEffect(() => {
    if (!open) {
      setIntroDone(false);
      return;
    }
    const t = setTimeout(() => setIntroDone(true), 1200);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const step = useCallback((delta: number) => setActive((a) => Math.min(CARDS.length - 1, Math.max(0, a + delta))), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (zoom) {
        if (e.key === "Escape") setZoom(null);
        else if (e.key === "ArrowRight") stepZoom(1);
        else if (e.key === "ArrowLeft") stepZoom(-1);
        return;
      }
      if (!open) return;
      if (paged) {
        // Presentation clickers send PageDown/PageUp.
        if (e.key === "Escape") leave();
        else if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
          e.preventDefault();
          turn(1);
        } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
          e.preventDefault();
          turn(-1);
        }
        return;
      }
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Enter") enter();
      else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, paged, step, enter, leave, turn, zoom, stepZoom]);

  return (
    <main className="relative flex h-[100dvh] flex-col items-center overflow-hidden select-none">
      <motion.div
        ref={headerRef}
        layout
        transition={{ duration: 0.6, ease: EASE }}
        className={`z-20 flex items-center ${open ? "fixed left-6 top-6 flex-row gap-3 text-left" : "relative flex-1 flex-col justify-center gap-10 px-4 text-center"}`}
      >
        {/* Black and white until hovered, then colour. */}
        <motion.button
          layout
          type="button"
          aria-label={open ? "Back to start" : "Open"}
          onClick={() => (open ? close() : setOpen(true))}
          transition={{ duration: 0.6, ease: EASE }}
          style={{ borderRadius: open ? "50%" : "22%" }}
          className={`group shrink-0 overflow-hidden shadow-[0_30px_60px_-24px_rgba(0,0,0,0.25)] ${open ? "h-10 w-10" : "h-[min(26rem,48vh)] w-[min(26rem,48vh)]"}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/laura-square.jpg"
            alt="Laura"
            className="h-full w-full object-cover grayscale transition-[filter] duration-500 ease-out group-hover:grayscale-0"
          />
        </motion.button>
        {/* popLayout lifts the outgoing text out of the flow so it fades in place;
            layout="position" stops the container's move from stretching the text. */}
        <AnimatePresence mode="popLayout" initial={false}>
          {open ? (
            <motion.span
              key="name"
              layout="position"
              initial={{ opacity: 0, y: 4 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.3, ease: "easeOut", delay: 0.4 },
              }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              className="flex flex-col leading-tight"
            >
              <motion.span
                ref={nameRef}
                style={dark ? { color: nameInk } : undefined}
                className="text-base font-semibold text-ink"
              >
                Laura
              </motion.span>
              <motion.span style={dark ? { color: nameBody } : undefined} className="text-sm text-body">
                Lagos, Portugal
              </motion.span>
            </motion.span>
          ) : (
            <motion.span
              key="hello"
              layout="position"
              initial={{ opacity: 0, y: 4 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.3, ease: "easeOut", delay: 0.4 },
              }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              className="flex flex-col gap-1"
            >
              <span className="text-lg font-semibold text-ink">Hello, I’m Laura.</span>
              <span className="text-base text-body">I love designing and building things.</span>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence custom={homing}>
        {open && (
          <motion.div
            key="carousel"
            variants={{
              gone: (h: boolean) => ({
                opacity: 0,
                transition: { duration: h ? 0 : 0.25 },
              }),
            }}
            exit="gone"
            className="absolute inset-0 flex items-center justify-center"
          >
            {/* Centred on the page; the controls and text hang below it. */}
            <div className="relative w-full">
              <div ref={stageRef} className="relative h-[min(24rem,60vw)] w-full [perspective:1600px]">
                {CARDS.map((c, i) => {
                  const offset = offsetOf(i, active);
                  const { zIndex, ...base } = placement(offset, vw);
                  // Opened: the focused card stays put for the page to grow from; the rest drift aside and fade.
                  // While the page is up, its travelling logo stands in for the opened card.
                  const target =
                    offset === 0
                      ? { ...base, y: 0, opacity: paged ? 0 : 1 }
                      : !entered
                        ? { ...base, y: 0 }
                        : {
                            ...base,
                            x: base.x + Math.sign(offset) * cardSize(vw) * 0.25,
                            opacity: 0,
                          };
                  return (
                    <motion.button
                      key={c.title}
                      type="button"
                      aria-label={offset === 0 && c.openable ? `Open ${c.title}` : c.title}
                      tabIndex={entered ? -1 : 0}
                      onClick={() => (entered ? undefined : offset === 0 ? enter() : setActive(i))}
                      initial={{
                        ...base,
                        opacity: 0,
                        y: 40,
                        scale: base.scale * 0.9,
                      }}
                      animate={target}
                      // Leaving for a page, the other cards clear out quickly so only the opened one is left.
                      transition={
                        entered && offset !== 0
                          ? { duration: 0.25, ease: "easeOut" }
                          : {
                              duration: 0.7,
                              ease: EASE,
                              delay: introDone ? 0 : 0.25 + Math.abs(offset) * 0.08,
                              // The opened card swaps with its logo in place, so it must not fade.
                              ...(offset === 0 && introDone && { opacity: { duration: 0 } }),
                            }
                      }
                      style={{
                        zIndex,
                        pointerEvents: entered ? "none" : "auto",
                      }}
                      className={`absolute inset-0 m-auto h-[min(24rem,60vw)] w-[min(24rem,60vw)] ${offset === 0 && !c.openable ? "cursor-default" : "cursor-pointer"} overflow-hidden rounded-[22%] bg-surface shadow-[0_30px_60px_-24px_rgba(0,0,0,0.25)]`}
                    >
                      {c.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.image} alt="" className="h-full w-full object-cover" draggable={false} />
                      )}
                    </motion.button>
                  );
                })}
              </div>
              {/* Hangs below the stage so the cards sit in the middle of the page. */}
              <div className="absolute inset-x-0 top-full mt-10 flex flex-col items-center gap-8">
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={entered ? { opacity: 0, y: 8 } : { opacity: 1, y: 0 }}
                  transition={{
                    duration: entered ? 0.25 : 0.5,
                    ease: EASE,
                    delay: introDone ? 0 : 0.6,
                  }}
                  style={{ pointerEvents: entered ? "none" : "auto" }}
                  className="flex items-center gap-5"
                >
                  <RoundButton label="Previous" onClick={() => step(-1)} disabled={active === 0}>
                    <span aria-hidden>←</span>
                  </RoundButton>
                  <RoundButton label="Open" onClick={enter} disabled={!canEnter}>
                    <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-ink" />
                  </RoundButton>
                  <RoundButton label="Next" onClick={() => step(1)} disabled={active === CARDS.length - 1}>
                    <span aria-hidden>→</span>
                  </RoundButton>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={entered ? { opacity: 0, y: 8 } : { opacity: 1, y: 0 }}
                  transition={{
                    duration: entered ? 0.25 : 0.5,
                    ease: EASE,
                    delay: introDone ? 0 : 0.7,
                  }}
                  className="h-28 px-4"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={active}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.25, ease: "easeOut" },
                      }}
                      exit={{
                        opacity: 0,
                        y: -4,
                        transition: { duration: 0.15 },
                      }}
                      className="flex max-w-sm flex-col gap-4 text-center select-text"
                    >
                      <p className="text-base text-ink">{CARDS[active].title}</p>
                      <p className="text-base leading-relaxed text-faint [text-wrap:balance]">{CARDS[active].body}</p>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* The role shares the corner with the close button, so it gives way to the page. */}
      <motion.div
        initial={false}
        animate={{ opacity: paged ? 0 : 1, transition: { duration: 0.2 } }}
        className="pointer-events-none fixed right-6 top-6 z-30"
      >
        <motion.p
          initial={false}
          animate={{
            opacity: open ? 1 : 0,
            transition: {
              duration: 0.3,
              ease: "easeOut",
              delay: open ? 0.4 : 0,
            },
          }}
          className="flex h-10 items-center text-sm text-body"
        >
          Product Designer
        </motion.p>
      </motion.div>

      {/* On the white page the usual light hover would vanish, so this one darkens instead. */}
      <AnimatePresence>
        {open && entered && (
          <motion.button
            key="close"
            type="button"
            aria-label="Close"
            onClick={() => leave()}
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: 0.2, delay: OPEN_S * 0.7 },
            }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            // The closing page is black, so its close button turns white.
            className={`fixed right-6 top-6 z-30 flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 ${CARDS[active].closing ? "text-white hover:bg-white/10" : "text-ink hover:bg-surface"}`}
          >
            <span aria-hidden>✕</span>
          </motion.button>
        )}
      </AnimatePresence>

      {paged && (
        // The page that gives context to the focused card, grown out of it.
        <motion.div
          initial={false}
          animate={{ opacity: homing ? 0 : 1 }}
          transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
          onAnimationComplete={homed}
          className="relative z-10"
        >
          <motion.section
            ref={pageRef}
            onClick={clickTurn}
            onMouseMove={(e) => setHoverSide(edgeOf(e.clientX))}
            onMouseLeave={() => setHoverSide(0)}
            style={{ clipPath, opacity: pageOpacity, cursor: landed && canTurn ? "pointer" : undefined }}
            // The carousel behind is dragged, so it can't be selected; this page is read, so it can.
            className={`fixed inset-0 z-10 overflow-hidden select-text transition-colors duration-300 ${CARDS[active].closing ? "bg-[#000]" : "bg-white"}`}
          >
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div
                key={`${active}:${slideAt}`}
                custom={dir}
                variants={slide}
                initial={switched.current ? "enter" : false}
                animate="center"
                exit="exit"
                className="absolute inset-0 px-24 pb-24 pt-[88px]"
              >
                {CARDS[active].closing ? (
                  <div className="flex h-full flex-col items-center justify-center gap-10 text-center">
                    <motion.div
                      custom={0}
                      variants={content}
                      initial="hidden"
                      animate={landed ? "shown" : "hidden"}
                      className="flex flex-col gap-2"
                    >
                      <p className="text-2xl text-white">Thank you!</p>
                      <p className="text-base text-white/60">Happy to answer any questions.</p>
                    </motion.div>
                  </div>
                ) : (
                  <div
                    className={`mx-auto flex h-full max-w-7xl items-center gap-16 ${current.figures || current.tile ? "" : "justify-center"}`}
                  >
                    {current.title && about && (
                      <header className="flex w-[min(26rem,32%)] shrink-0 flex-col gap-6">
                        <div
                          ref={iconRef}
                          style={{ opacity: landed ? 1 : 0 }}
                          className={`h-20 w-20 overflow-hidden rounded-[22%] ${CARDS[active].greyWhenOpen ? "bg-surface" : ""}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={CARDS[active].image}
                            alt=""
                            className={`h-full w-full object-cover ${CARDS[active].greyWhenOpen ? "mix-blend-multiply" : ""}`}
                            draggable={false}
                          />
                        </div>
                        <motion.div
                          custom={0}
                          variants={content}
                          initial={switched.current ? false : "hidden"}
                          animate={entered ? "shown" : "hidden"}
                          className="flex items-center gap-3 text-sm text-body"
                        >
                          <span className="rounded-full bg-surface px-3 py-1 tabular-nums">
                            {String(chapter + 1).padStart(2, "0")} / {String(CHAPTERS.length).padStart(2, "0")}
                          </span>
                        </motion.div>
                        <motion.div
                          custom={1}
                          variants={content}
                          initial={switched.current ? false : "hidden"}
                          animate={entered ? "shown" : "hidden"}
                          className="flex flex-col gap-4"
                        >
                          {/* The project's name is the slide's title, and its one line is what to read first. */}
                          {about.name && <h1 className="text-2xl text-ink">{about.name.replace(/\.$/, "")}</h1>}
                          {about.intro && (
                            <p className="text-base leading-relaxed text-ink [text-wrap:pretty]">{about.intro}</p>
                          )}
                          {about.meta.length > 0 && (
                            <div className="mt-2 flex flex-col gap-1 text-sm text-faint">
                              {about.meta.map((m) => (
                                <p key={m}>{m}</p>
                              ))}
                            </div>
                          )}
                          {about.link && (
                            <a
                              href={about.link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group flex w-fit items-center gap-1 text-base text-ink"
                            >
                              <span className="underline decoration-divider underline-offset-4 transition-colors duration-200 group-hover:decoration-ink">
                                {about.link.label}
                              </span>
                              <span aria-hidden>↗</span>
                            </a>
                          )}
                        </motion.div>
                      </header>
                    )}
                    {current.passage && (
                      // Beside the work the text keeps a narrow column; on its own it sits in the middle.
                      <div
                        className={`flex flex-col gap-4 ${current.figures || current.tile ? (bare ? "shrink-0" : "w-[min(26rem,32%)] shrink-0") : "max-w-md"}`}
                      >
                        <h2 className="text-base font-semibold text-ink">{current.passage.heading}</h2>
                        {current.passage.quote && (
                          <p className="text-base leading-relaxed text-ink">{current.passage.quote}</p>
                        )}
                        {current.passage.body?.map((para) => (
                          <p key={para} className="text-base leading-relaxed text-body">
                            {para}
                          </p>
                        ))}
                        {current.passage.points && (
                          <ul className="flex list-disc flex-col gap-2 pl-5 text-base leading-relaxed text-body">
                            {current.passage.points.map(([lead, text, below]) => (
                              <li key={lead}>
                                {text ? (
                                  <>
                                    <span className="font-semibold text-ink">{lead}</span>
                                    {below ? <br /> : " "}
                                    {text}
                                  </>
                                ) : (
                                  lead
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                        {current.passage.link && (
                          <a
                            href={current.passage.link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex w-fit items-center gap-1 text-base text-ink"
                          >
                            <span className="underline decoration-divider underline-offset-4 transition-colors duration-200 group-hover:decoration-ink">
                              {current.passage.link.label}
                            </span>
                            <span aria-hidden>↗</span>
                          </a>
                        )}
                      </div>
                    )}
                    {(current.figures || current.tile) && (
                      <motion.div
                        custom={2}
                        variants={content}
                        initial={switched.current ? false : "hidden"}
                        animate={entered ? "shown" : "hidden"}
                        className="flex h-full min-w-0 flex-1"
                      >
                        {current.figures?.every((f) => f.stat) && (
                          // Tiles sit in a row, square, centred on the slide rather than stretched to its height.
                          // Each keeps a third of the row, so two tiles keep the size of three and sit on the right; a lone tile sits centred.
                          <div className={`flex w-full gap-6 self-center ${current.figures.length === 1 ? "justify-center" : "justify-end"}`}>
                            {current.figures.map((f) => (
                              <div
                                key={f.stat!.label}
                                className={`flex flex-col justify-between rounded-[32px] bg-bg p-8 ${f.stat!.quote ? "w-[calc((100%-1.5rem)/2)] max-w-[22rem] gap-10" : "aspect-square w-[calc((100%-3rem)/3)]"}`}
                              >
                                {/* The figure at the top and the words at the bottom, the note kept two lines tall, so everything lines up across tiles. */}
                                <p className={f.stat!.quote ? "text-lg leading-snug text-ink [text-wrap:pretty]" : "text-2xl text-ink"}>{f.stat!.big}</p>
                                <div className="flex flex-col gap-1">
                                  <p className="text-base text-ink">{f.stat!.label}</p>
                                  <p className="min-h-[2.5rem] text-sm text-faint">{f.stat!.note}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        {current.figures && !current.figures.every((f) => f.stat) && (
                          <div
                            // Two figures sit side by side; four make a 2×2 grid, all fitted to the slide.
                            // Stacked, they sit one above the other, each a row of its own.
                            className={`grid h-full w-full gap-6 ${current.figures.length > 1 && !current.stack ? "grid-cols-2" : ""}`}
                            style={{
                              gridTemplateRows: `repeat(${current.stack ? current.figures.length : Math.ceil(current.figures.length / 2)}, minmax(0, 1fr))`,
                            }}
                          >
                            {current.figures.map((f, fi) => {
                              // A table on its own gets a box sized to it, not a screenshot-sized one.
                              const lone = current.figures!.length === 1;
                              return (
                                <figure
                                  key={fi}
                                  // A lone table's figure shrinks to the table's box and centres, so the caption lines up under it.
                                  className={`flex min-h-0 flex-col justify-center gap-4 ${lone && f.table ? "justify-self-center" : ""}`}
                                >
                                  <div
                                    style={f.matte ? { background: f.matte } : undefined}
                                    className={`flex min-h-0 items-center justify-center ${f.tweet ? "overflow-y-auto" : "overflow-hidden"} ${f.embed ? "h-full flex-1 rounded-[32px] bg-bg" : f.cover ? "flex-1" : f.bleed ? "" : f.plain ? "flex-1" : f.matte ? "flex-1 rounded-[32px]" : lone && f.table ? "self-center rounded-[32px] bg-bg px-16 py-14" : `flex-1 rounded-[32px] bg-bg ${current.figures!.length > 2 ? "p-6" : "p-10"}`} ${f.chosen && !f.bleed && !f.plain ? "ring-2 ring-emerald-500" : ""}`}
                                  >
                                    {f.table ? (
                                      <table
                                        className={`text-left tabular-nums ${lone ? "text-lg" : "w-full max-w-md text-base"}`}
                                      >
                                        <thead>
                                          <tr className="border-b border-divider">
                                            {f.table.head.map((h) => (
                                              <th
                                                key={h}
                                                className={`font-semibold text-ink ${lone ? "pb-4 pr-24 last:pr-0" : "pb-3 pr-4"}`}
                                              >
                                                {h}
                                              </th>
                                            ))}
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {f.table.rows.map((row) => (
                                            <tr key={row[0]} className="border-b border-divider last:border-0">
                                              {row.map((cell, ci) => (
                                                <td
                                                  key={ci}
                                                  className={`${lone ? "py-4 pr-24 last:pr-0" : "py-3 pr-4"} ${ci === 0 ? "text-body" : "text-ink"}`}
                                                >
                                                  {cell}
                                                </td>
                                              ))}
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    ) : f.embed ? (
                                      <iframe src={f.embed} title="Figma file" allowFullScreen className="h-full w-full" />
                                    ) : f.tweet ? (
                                      <div className="max-h-full w-full">
                                        <TweetEmbed url={f.tweet} />
                                      </div>
                                    ) : !f.image ? (
                                      <span className="text-center text-sm text-faint">{f.note ?? "Image"}</span>
                                    ) : f.image.endsWith(".mp4") ? (
                                      <StoryVideo
                                        src={f.image}
                                        expand={() => openZoom(f.image!)}
                                        className={`max-h-full max-w-full object-contain ${f.bleed ? "rounded-[32px]" : ""}`}
                                      />
                                    ) : (
                                      <AnchoredImg
                                        layoutId={`zoom:${f.image}`}
                                        transition={zoomMotion}
                                        src={f.image}
                                        alt=""
                                        draggable={false}
                                        onClick={() => f.image && openZoom(f.image)}
                                        // With no card to ring, the chosen image wears the ring itself.
                                        className={`min-h-0 cursor-pointer ${f.cover ? "h-full w-full object-cover" : "max-h-full max-w-full object-contain"} ${f.bleed ? "rounded-[32px]" : f.rounded || (f.plain && f.chosen) ? "rounded-2xl" : ""} ${f.chosen && (f.bleed || f.plain) ? "outline outline-2 -outline-offset-2 outline-emerald-500" : ""}`}
                                      />
                                    )}
                                  </div>
                                  {f.caption && (
                                    // The winner's caption turns green with a tick, matching its ring.
                                    <figcaption
                                      // A video or a card-less picture sets where it starts; the caption lines up under it.
                                      style={
                                        f.image?.endsWith(".mp4")
                                          ? {
                                              paddingLeft: "var(--media-left, 0px)",
                                              marginTop: "calc(-1 * var(--media-gap, 0px))",
                                            }
                                          : f.image && (f.bleed || f.plain)
                                            ? { paddingLeft: "var(--media-left, 0px)" }
                                            : undefined
                                      }
                                      className={`flex items-center gap-2 text-base ${f.chosen ? "text-emerald-600" : "text-faint"}`}
                                    >
                                      {f.chosen && (
                                        <svg
                                          width="16"
                                          height="16"
                                          viewBox="0 0 16 16"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          aria-label="Chosen"
                                        >
                                          <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                                        </svg>
                                      )}
                                      {f.caption}
                                    </figcaption>
                                  )}
                                </figure>
                              );
                            })}
                          </div>
                        )}
                        {current.tile && (
                          <figure className="flex h-full w-full min-h-0 flex-col gap-4">
                            <div
                              className={`flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-[32px] bg-bg ${current.tile.embed ? "" : "p-12"}`}
                            >
                              {current.tile.embed && (
                                <iframe
                                  src={current.tile.embed}
                                  title={current.tile.name}
                                  allowFullScreen
                                  className="h-full w-full"
                                />
                              )}
                              {current.tile.images.length === 0 && !current.tile.embed && (
                                <span className="text-sm text-faint">Image</span>
                              )}
                              {current.tile.images.map((src) =>
                                src.endsWith(".mp4") ? (
                                  <StoryVideo
                                    key={src}
                                    src={src}
                                    className="max-h-full max-w-full object-contain"
                                    expand={() => openZoom(src)}
                                  />
                                ) : (
                                  <motion.img
                                    key={src}
                                    layoutId={`zoom:${src}`}
                                    transition={zoomMotion}
                                    src={src}
                                    alt=""
                                    draggable={false}
                                    onClick={() => openZoom(src)}
                                    className="max-h-full min-h-0 max-w-full cursor-pointer object-contain"
                                  />
                                ),
                              )}
                            </div>
                            <figcaption className="flex flex-col gap-1 text-base">
                              <span className="text-ink">{current.tile.name}</span>
                              {current.tile.note && <span className="text-faint">{current.tile.note}</span>}
                            </figcaption>
                          </figure>
                        )}
                      </motion.div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Hovering an edge strip of the slide brings up its arrow by that edge, level with the avatar and the ✕,
                and only where there's a slide to go to. The arrow itself can be clicked too. */}
            {!CARDS[active].closing &&
              ([-1, 1] as const).map((d) => {
                const shown = landed && hoverSide === d && (d < 0 ? slideAt > 0 : slideAt < slides.length - 1);
                return (
                  <motion.button
                    key={d}
                    type="button"
                    aria-label={d < 0 ? "Previous slide" : "Next slide"}
                    tabIndex={-1}
                    onClick={() => turn(d)}
                    initial={false}
                    style={{ y: "-50%" }}
                    animate={{ opacity: shown ? 1 : 0, x: shown ? 0 : d * 6 }}
                    transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                    className={`absolute top-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-[0_2px_8px_rgba(0,0,0,0.12)] backdrop-blur transition-colors duration-200 hover:bg-white ${d < 0 ? "left-6" : "right-6"} ${shown ? "" : "pointer-events-none"}`}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d={d < 0 ? "M8.5 3 4.5 7l4 4" : "M5.5 3l4 4-4 4"} />
                    </svg>
                  </motion.button>
                );
              })}

            {/* Where you are in the project: its icon and name once the title has gone, and a dot per slide.
                It mirrors the header: the icon sits under the avatar, the name under "Laura", and the count ends
                under the close button's ✕. */}
            {!CARDS[active].closing && slides.length > 1 && (
              <motion.div
                initial={false}
                animate={{ opacity: landed ? 1 : 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-x-0 bottom-0 flex h-[88px] items-center justify-between pl-6 pr-[38px]"
              >
                <div className="flex items-center gap-3 text-sm text-faint">
                  {slideAt > 0 && (
                    <>
                      <div ref={iconRef} className="h-10 w-10 overflow-hidden rounded-[22%]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={CARDS[active].image}
                          alt=""
                          className="h-full w-full object-cover"
                          draggable={false}
                        />
                      </div>
                      <span>
                        {about?.kind}
                        {about?.name && ` · ${about.name.replace(/\.$/, "")}`}
                      </span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center">
                    {slides.map((_, si) => (
                      <button
                        key={si}
                        type="button"
                        aria-label={`Slide ${si + 1}`}
                        onClick={() => jump(si)}
                        className="group flex h-6 w-4 items-center justify-center"
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full transition-colors duration-200 ${si === slideAt ? "bg-ink" : "bg-divider group-hover:bg-faint"}`}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="w-12 text-right text-sm tabular-nums text-faint">
                    {slideAt + 1} / {slides.length}
                  </span>
                </div>
              </motion.div>
            )}
          </motion.section>
        </motion.div>
      )}

      {/* The card's logo, travelling between the card and the page's header. */}
      {paged && !landed && CARDS[active].image && (
        <motion.img
          src={CARDS[active].image}
          alt=""
          aria-hidden
          draggable={false}
          style={{
            x: logoX,
            y: logoY,
            width: logoSize,
            height: logoSize,
            borderRadius: logoRadius,
            boxShadow: logoShadow,
          }}
          className="pointer-events-none fixed left-0 top-0 z-20 object-cover"
        />
      )}
      <AnimatePresence>
        {zoom && (
          <motion.div
            key="zoom-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            // It lets the pointer through as soon as it starts fading, so the ✕ cursor leaves at once.
            exit={{ opacity: 0, pointerEvents: "none" }}
            transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
            onClick={() => setZoom(null)}
            className="fixed inset-0 z-50 bg-bg"
          />
        )}
        {zoom && (
          <motion.div
            key="zoom"
            exit={zoomMoved ? { opacity: 0, transition: { duration: reduce ? 0 : 0.2 } } : { opacity: 1 }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-10 pb-28 pt-10"
          >
            {zoom.endsWith(".mp4") ? (
              // A video opens large from its start, looping; clicking it closes it like an image.
              <motion.video
                key={zoom}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: reduce ? 0 : 0.2 }}
                src={zoom}
                autoPlay
                loop
                muted
                playsInline
                onClick={() => setZoom(null)}
                className="pointer-events-auto max-h-full max-w-full cursor-pointer object-contain"
              />
            ) : (
              <motion.img
                key={zoom}
                layoutId={zoomMoved ? undefined : `zoom:${zoom}`}
                initial={zoomMoved ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                transition={zoomMoved ? { duration: reduce ? 0 : 0.2 } : zoomMotion}
                src={zoomed?.whole ?? zoom}
                alt=""
                draggable={false}
                onClick={() => setZoom(null)}
                className="pointer-events-auto max-h-full max-w-full cursor-pointer object-contain"
              />
            )}
          </motion.div>
        )}
        {zoomed && (zoomed.name || zoomed.note) && (
          <motion.div
            key="zoom-caption"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
            className="pointer-events-none fixed inset-x-0 bottom-10 z-50 flex flex-col items-center gap-1 text-base"
          >
            {zoomed.name && <span className="text-ink">{zoomed.name}</span>}
            {zoomed.note && <span className="text-faint">{zoomed.note}</span>}
          </motion.div>
        )}
        {zoom && (
          // An opened image closes from the same corner as the deck itself.
          <motion.button
            key="zoom-close"
            type="button"
            aria-label="Close image"
            onClick={() => setZoom(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.1 } }}
            transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
            className="fixed right-6 top-6 z-50 flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors duration-200 hover:bg-surface"
          >
            <span aria-hidden>✕</span>
          </motion.button>
        )}
        {zoom && zoomables.length > 1 && (
          <motion.div
            key="zoom-nav"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
            className="pointer-events-none fixed inset-0 z-50"
          >
            {[-1, 1].map((d) => (
              <button
                key={d}
                type="button"
                aria-label={d < 0 ? "Previous image" : "Next image"}
                onClick={() => stepZoom(d)}
                className={`pointer-events-auto absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-[0_2px_8px_rgba(0,0,0,0.12)] backdrop-blur transition-colors duration-200 hover:bg-white ${d < 0 ? "left-5" : "right-5"}`}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d={d < 0 ? "M8.5 3 4.5 7l4 4" : "M5.5 3l4 4-4 4"} />
                </svg>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
