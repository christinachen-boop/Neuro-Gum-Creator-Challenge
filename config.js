// ============================================================
//  CHALLENGE SETTINGS — edit this file to change the poster rules.
//  Everything on the page (dates, tiers, rewards, spots, links)
//  comes from here. No other file needs to change.
// ============================================================
window.CHALLENGE = {
  brand: "Neuro",
  title: "Creator Challenge",
  product: "Energy & Focus Gum",

  // Challenge window (Pacific Time). Format: YYYY-MM-DD
  startDate: "2026-12-01",
  endDate: "2026-12-30",

  // Tiers, highest first. A creator must hit BOTH videos AND gmv.
  tiers: [
    { name: "Tier 5", videos: 12, gmv: 50000, reward: 1000, spots: 1 },
    { name: "Tier 4", videos: 10, gmv: 40000, reward: 500,  spots: 2 },
    { name: "Tier 3", videos: 8,  gmv: 30000, reward: 200,  spots: 3 },
    { name: "Tier 2", videos: 6,  gmv: 20000, reward: 100,  spots: 5 },
    { name: "Tier 1", videos: 4,  gmv: 10000, reward: 50,   spots: 30 }
  ],

  // Links — leave "" to hide the button.
  sampleRequestUrl: "",   // TODO: paste the sample request link
  briefUrl: "",           // TODO: paste the creator brief link
  contactEmail: "christina.chen@pattern.com", // TODO: confirm

  dos: [
    "Tag @Neuro in all content",
    "Show the gum and your honest first reaction on camera",
    "Make organic, engaging content",
    "Use only the approved claims in the creator brief"
  ],
  donts: [
    "Make medical or health claims not in the brief",
    "Speak negatively about Neuro or the brand",
    "Show any other brand's product, packaging, or logo",
    "Include young children (under 13) in content"
  ]
};
