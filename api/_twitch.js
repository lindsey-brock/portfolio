// Legacy CMS seed. Keep unpublished slides out of the public template catalog.
module.exports = {
  "id": "twitch-case-study",
  "legacy": true,
  "title": "HARASSMENT ON TWITCH",
  "description": "132,409 enforcement actions made visible. Platform accountability data transformed into a public-facing visualization — donut chart, bar chart, tabbed navigation, fully responsive.",
  "tech": "JavaScript · SVGD3-free · GitHub Pages",
  "tags": [
    "Accountability",
    "Data Viz",
    "Platform Policy"
  ],
  "categories": [
    "data-viz",
    "journalism"
  ],
  "status": "hidden",
  "layout": "split",
  "cardFields": [
    {
      "kind": "media",
      "tag": "iframe",
      "attr": "data-src",
      "value": "https://lindsey-brock.github.io/twitch-preview.html/",
      "label": "iframe ",
      "id": "0"
    }
  ],
  "cover": {
    "type": "none",
    "url": ""
  },
  "slides": [
    {
      "id": "legacy-0",
      "legacyIndex": 0,
      "label": "Opening slide",
      "fields": [
        {
          "kind": "text",
          "tag": "span",
          "value": "Data Visualization",
          "label": "case tag",
          "id": "0"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "Reported Journalism",
          "label": "case tag",
          "id": "1"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "Platform Accountability",
          "label": "case tag muted",
          "id": "2"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "The Parlor",
          "label": "case tag purple",
          "id": "3"
        },
        {
          "kind": "text",
          "tag": "h1",
          "value": "STREAMINGON HARDMODE",
          "label": "case title",
          "id": "4"
        },
        {
          "kind": "text",
          "tag": "p",
          "value": "A data visualization built to accompany original reporting on what female and queer streamers actually face on Twitch — harassment, unpaid moderation labor, algorithmic invisibility, and a platform that frames its own failure as progress. The chart uses Twitch's numbers to say what Twitch won't.",
          "label": "case intro text",
          "id": "5"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Role",
          "label": "case meta label",
          "id": "6"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Data Journalism · Visualization Design · Frontend Development",
          "label": "case meta value",
          "id": "7"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Publication",
          "label": "case meta label",
          "id": "8"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "The Parlor Magazine",
          "label": "case meta value",
          "id": "9"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Data Source",
          "label": "case meta label",
          "id": "10"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Twitch Transparency Report 2024 (H1 + H2 combined)",
          "label": "case meta value",
          "id": "11"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Stack",
          "label": "case meta label",
          "id": "12"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "JavaScript · SVG · D3-free · GitHub Pages",
          "label": "case meta value",
          "id": "13"
        }
      ],
      "blocks": []
    },
    {
      "id": "legacy-1",
      "legacyIndex": 1,
      "label": "01 — The Editorial Argument",
      "fields": [
        {
          "kind": "text",
          "tag": "span",
          "value": "01 — The Editorial Argument",
          "label": "slide label",
          "id": "0"
        },
        {
          "kind": "text",
          "tag": "h2",
          "value": "TWITCH'SDATA.OUR ARGUMENT.",
          "label": "slide heading",
          "id": "1"
        },
        {
          "kind": "text",
          "tag": "p",
          "value": "\"Streaming on Hard Mode\" is reported journalism — interviews with female and queer streamers, firsthand accounts of harassment, stalking, and real-world danger, and a structural analysis of why the platform fails the people who power it. The reporting is the story. The visualization is the evidence.",
          "label": "body text",
          "id": "2"
        },
        {
          "kind": "text",
          "tag": "p",
          "value": "Twitch released its 2024 Transparency Report in two halves and framed a 27% decline in sexual harassment enforcements in H2 as early signs of progress. The visualization reframes that number: 132,409 documented actions isn't progress — it's a partial count of a problem the platform's own moderation system consistently underreaches.",
          "label": "body text",
          "id": "3"
        },
        {
          "kind": "text",
          "tag": "p",
          "value": "The 4% figure doesn't show how common harassment is. It shows how little of it the platform actually sees. Female and queer streamers rely on volunteer mods or self-moderate entirely — meaning a significant share of harassment never enters Twitch's enforcement system at all. The gap between actions taken and documented incidents is the story.",
          "label": "callout text",
          "id": "4"
        },
        {
          "kind": "text",
          "tag": "p",
          "value": "As BrieBello, a female streamer interviewed for the piece, put it: \"I try not to give my mods too much of a job — they work for free, after all.\" Lydbutton, another interviewee, was more direct: \"I wish I could pay my mods — one of them literally uses social work training for free in my space.\"",
          "label": "body text",
          "id": "5"
        },
        {
          "kind": "text",
          "tag": "p",
          "value": "This is what the enforcement data doesn't capture: the unpaid emotional labor that keeps women safe on a platform that profits from their visibility without adequately protecting it. The visualization puts Twitch's own numbers in context so the reader understands what 132,409 means — and what it doesn't.",
          "label": "body text",
          "id": "6"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "WHAT THE REPORTING FOUND",
          "label": "arch title",
          "id": "7"
        },
        {
          "kind": "text",
          "tag": "li",
          "value": "→Harassment is structural — not isolated incidents but a documented pattern across the platform",
          "label": "arch item",
          "id": "8"
        },
        {
          "kind": "text",
          "tag": "li",
          "value": "→Women self-moderate — volunteer mods, blocked word lists, follower-only chat reduce Twitch's enforcement burden and their own visibility",
          "label": "arch item",
          "id": "9"
        },
        {
          "kind": "text",
          "tag": "li",
          "value": "→Underreporting is structural — harassment that never reaches Twitch's system doesn't appear in the transparency data",
          "label": "arch item",
          "id": "10"
        },
        {
          "kind": "text",
          "tag": "li",
          "value": "→Twitch framed decline as progress — the visualization challenges that framing with context",
          "label": "arch item",
          "id": "11"
        }
      ],
      "blocks": []
    },
    {
      "id": "legacy-2",
      "legacyIndex": 2,
      "label": "02 — The Dataset",
      "fields": [
        {
          "kind": "text",
          "tag": "span",
          "value": "02 — The Dataset",
          "label": "slide label",
          "id": "0"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "132,409",
          "label": "stat num",
          "id": "1"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Documented actions",
          "label": "stat label",
          "id": "2"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "−27%",
          "label": "stat num",
          "id": "3"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "H2 decline (Twitch's framing)",
          "label": "stat label",
          "id": "4"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "28,760",
          "label": "stat num",
          "id": "5"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Appeals filed",
          "label": "stat label",
          "id": "6"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "~4%",
          "label": "stat num",
          "id": "7"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Of all enforcement actions",
          "label": "stat label",
          "id": "8"
        },
        {
          "kind": "text",
          "tag": "p",
          "value": "The dataset uses Twitch's own Transparency Report 2024, published in two halves. H1 and H2 figures are combined for annual totals. Twitch publishes these reports voluntarily — they are not legally required, and the methodology for counting actions is not fully disclosed. That opacity is itself part of the story.",
          "label": "body text",
          "id": "9"
        },
        {
          "kind": "text",
          "tag": "p",
          "value": "The visualization doesn't claim the data is complete. It claims that even Twitch's own partial accounting — 132,409 documented sexual harassment actions in a single year — is not a number a platform should frame as evidence of improvement. When Twitch cited the H2 decline as progress, they were describing fewer documented incidents on a platform where documentation depends on how much women are willing to report, and how much the system is willing to act.",
          "label": "body text",
          "id": "10"
        },
        {
          "kind": "text",
          "tag": "p",
          "value": "As GameHuntaD, a male streamer, observed in the piece: \"Twitch can't be everywhere. You have to build a community that doesn't tolerate that behavior.\" That sentence describes the failure perfectly — Twitch has offloaded its safety responsibility onto its creators.",
          "label": "callout text",
          "id": "11"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "DATA DECISIONS",
          "label": "arch title",
          "id": "12"
        },
        {
          "kind": "text",
          "tag": "li",
          "value": "→Source — Twitch Transparency Report 2024, H1 + H2 combined",
          "label": "arch item",
          "id": "13"
        },
        {
          "kind": "text",
          "tag": "li",
          "value": "→Scope — 8 enforcement categories, sexual harassment as focal metric",
          "label": "arch item",
          "id": "14"
        },
        {
          "kind": "text",
          "tag": "li",
          "value": "→No external API — data is inline JSON; static, no ongoing updates needed",
          "label": "arch item",
          "id": "15"
        },
        {
          "kind": "text",
          "tag": "li",
          "value": "→Appeals included — 28,760 total (18,565 H1 + 10,195 H2) shown in source note",
          "label": "arch item",
          "id": "16"
        },
        {
          "kind": "text",
          "tag": "li",
          "value": "→Framing is editorial — the visualization presents Twitch's numbers, not independent verification",
          "label": "arch item",
          "id": "17"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "Twitch Transparency Report",
          "label": "tech pill",
          "id": "18"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "H1 + H2 2024",
          "label": "tech pill",
          "id": "19"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "8 categories",
          "label": "tech pill",
          "id": "20"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "Inline JSON",
          "label": "tech pill",
          "id": "21"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "No external API",
          "label": "tech pill",
          "id": "22"
        }
      ],
      "blocks": []
    },
    {
      "id": "legacy-3",
      "legacyIndex": 3,
      "label": "03 — The Visualization",
      "fields": [
        {
          "kind": "text",
          "tag": "span",
          "value": "03 — The Visualization",
          "label": "slide label",
          "id": "0"
        },
        {
          "kind": "text",
          "tag": "h2",
          "value": "TWO CHARTS.ONE ARGUMENT.",
          "label": "slide heading",
          "id": "1"
        },
        {
          "kind": "text",
          "tag": "p",
          "value": "The donut shows proportion — sexual harassment as a share of all enforcement. The bar chart shows rank — where sexual harassment sits relative to other policy categories. Together they make the same point from two angles: this is not a marginal problem.",
          "label": "body text",
          "id": "2"
        },
        {
          "kind": "media",
          "tag": "iframe",
          "attr": "src",
          "value": "https://lindsey-brock.github.io/twitch-preview.html/",
          "label": "iframe Harassment on Twitch visualization",
          "id": "3"
        }
      ],
      "blocks": []
    },
    {
      "id": "legacy-4",
      "legacyIndex": 4,
      "label": "04 — Interaction & Design",
      "fields": [
        {
          "kind": "text",
          "tag": "span",
          "value": "04 — Interaction & Design",
          "label": "slide label",
          "id": "0"
        },
        {
          "kind": "text",
          "tag": "h2",
          "value": "ANIMATIONAS ARGUMENT.",
          "label": "slide heading",
          "id": "1"
        },
        {
          "kind": "text",
          "tag": "p",
          "value": "Both charts animate on load. The donut draws in over 1.4 seconds with a cubic-bezier easing curve — the gold segment filling first, the percentage counter ticking up simultaneously. The bar chart animates on tab switch, bars drawing in staggered at 80ms intervals.",
          "label": "body text",
          "id": "2"
        },
        {
          "kind": "text",
          "tag": "p",
          "value": "These aren't decorative choices. Animation draws the eye to the data as it appears, making the reveal feel like a discovery rather than a static display. The reader watches the number arrive. It lands differently than reading a number that was already there.",
          "label": "body text",
          "id": "3"
        },
        {
          "kind": "text",
          "tag": "p",
          "value": "The gold highlight on \"Sexual Harassment\" in the bar chart is the only use of the accent color in that panel. Everything else is muted. The eye goes there first — which is the point.",
          "label": "callout text",
          "id": "4"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Donut Chart",
          "label": "method label",
          "id": "5"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "SVG ANIMATION",
          "label": "method title",
          "id": "6"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "stroke-dasharray and stroke-dashoffset drive the draw-in. No D3 — pure SVG with CSS transitions and a JS counter.",
          "label": "method desc",
          "id": "7"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Bar Chart",
          "label": "method label",
          "id": "8"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "STAGGERED FILL",
          "label": "method title",
          "id": "9"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "CSS width transition on each bar-fill div, triggered via setTimeout with 80ms stagger per bar on tab activation.",
          "label": "method desc",
          "id": "10"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Color",
          "label": "method label",
          "id": "11"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "SINGLE ACCENT",
          "label": "method title",
          "id": "12"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Gold for sexual harassment only. All other bars muted at 20–50% opacity. The hierarchy is immediate and unambiguous.",
          "label": "method desc",
          "id": "13"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Typography",
          "label": "method label",
          "id": "14"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "PORTFOLIO SYSTEM",
          "label": "method title",
          "id": "15"
        },
        {
          "kind": "text",
          "tag": "div",
          "value": "Bebas Neue for numbers and labels. DM Sans for UI. Matches the LBM editorial design system throughout.",
          "label": "method desc",
          "id": "16"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "Pure SVG",
          "label": "tech pill",
          "id": "17"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "No D3",
          "label": "tech pill",
          "id": "18"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "CSS transitions",
          "label": "tech pill",
          "id": "19"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "JS counter",
          "label": "tech pill",
          "id": "20"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "Tab navigation",
          "label": "tech pill",
          "id": "21"
        },
        {
          "kind": "text",
          "tag": "span",
          "value": "GitHub Pages",
          "label": "tech pill",
          "id": "22"
        }
      ],
      "blocks": []
    }
  ],
  "modalFields": [
    {
      "id": "0",
      "modalId": "twitchModal",
      "value": "https://lindsey-brock.github.io/twitch-user-data/",
      "label": "Expanded visualization"
    }
  ]
};
