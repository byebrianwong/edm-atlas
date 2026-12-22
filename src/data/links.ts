/**
 * Every connection between two genres, with the reason it exists.
 *
 * This is the source of truth for the lines on the map and for the Connections
 * tab in the panel. A link must have a real explanation: if you can't write the
 * `why`, the link should not be here.
 *
 * Kinds:
 *  - "branch": `to` grew directly out of `from` (parent → child).
 *  - "fed":    `from` gave `to` a key ingredient, but was not its main parent.
 *  - "kin":    the two sound alike or share a scene. Neither came from the other,
 *              so the order of `from` and `to` means nothing.
 *
 * `why` has to read correctly from either genre's page, so name both genres
 * instead of writing "it" or "this".
 */

export type LinkKind = "branch" | "fed" | "kin";

export type GenreLink = {
  from: string;
  to: string;
  kind: LinkKind;
  why: string;
};

export const LINKS: GenreLink[] = [
  // ---------- out of house ----------
  {
    from: "house",
    to: "techno",
    kind: "fed",
    why: "Detroit producers like Derrick May drove to Chicago to hear Frankie Knuckles and Ron Hardy, and both cities used the same Roland drum machines. Techno kept house's steady kick but swapped the disco warmth for a colder, more futuristic sound.",
  },
  {
    from: "house",
    to: "deep",
    kind: "branch",
    why: "Larry Heard kept the house kick and changed everything above it. Jazz chords and soft pads replaced the party vocals on “Can You Feel It” (1986), and deep house grew from there.",
  },
  {
    from: "house",
    to: "acidhouse",
    kind: "branch",
    why: "Acid house is a Chicago house beat with one new part. The group Phuture twisted the knobs of a Roland TB-303 bass machine while it played, and the squelching line became the whole track.",
  },
  {
    from: "house",
    to: "tech",
    kind: "branch",
    why: "House is one of tech house's two parents. British DJs in the 1990s kept house's groove and swing, then stripped out most of the vocals and chords.",
  },
  {
    from: "house",
    to: "prog",
    kind: "branch",
    why: "Progressive house began as British producers stretching house out. Tracks got longer, and layers were added and removed slowly instead of looping one hook.",
  },
  {
    from: "house",
    to: "frenchhouse",
    kind: "branch",
    why: "Early Chicago house was built on looped disco records. French house went back to that idea in the 1990s and pushed the loops through sweeping filters and heavy compression.",
  },
  {
    from: "house",
    to: "electrohouse",
    kind: "branch",
    why: "Electro house keeps house's tempo and four-on-the-floor kick. It replaces the warm bass and chords with one loud, distorted synth riff.",
  },
  {
    from: "house",
    to: "futurehouse",
    kind: "branch",
    why: "Future house is a house beat with a metallic, sliding bass as the hook. Tchami used the name as a tag for his own house remixes in 2013.",
  },
  {
    from: "house",
    to: "ukg",
    kind: "branch",
    why: "London DJs played American garage house records sped up in the 1990s. British producers then made their own faster versions, and later removed kicks from the pattern to create 2-step.",
  },
  {
    from: "house",
    to: "amapiano",
    kind: "fed",
    why: "Imported house records are at the root of South African club music. Kwaito slowed them down in the 1990s, and amapiano later drew on both kwaito and local house.",
  },
  {
    from: "house",
    to: "phonk",
    kind: "fed",
    why: "Phonk began as slow, sample-based hip-hop. Drift phonk, the version that spread from Russia in the late 2010s, added house drums: a hard kick on every beat with claps and hats.",
  },

  // ---------- within the house family ----------
  {
    from: "deep",
    to: "tropical",
    kind: "branch",
    why: "Tropical house is deep house slowed down and brightened. The soft kick and warm chords stay, while marimba, flute or steel-pan melodies replace the late-night mood.",
  },
  {
    from: "deep",
    to: "melodic",
    kind: "fed",
    why: "Melodic house takes its warm pads, rounded bass and unhurried tempo from deep house. It then adds a long lead melody, which deep house usually leaves out.",
  },
  {
    from: "deep",
    to: "amapiano",
    kind: "branch",
    why: "Deep house was already huge in South Africa when amapiano appeared there in the 2010s. The jazzy piano chords and soft pads come from it; the gliding log drum bass is the new part.",
  },
  {
    from: "deep",
    to: "futurehouse",
    kind: "fed",
    why: "Future house started from deep house's groove and short, rounded bass notes. Producers made that bass brighter and more metallic, and turned it into the main hook.",
  },
  {
    from: "prog",
    to: "melodic",
    kind: "branch",
    why: "Melodic house & techno carries on progressive house's slow builds and layered synths. It is usually a few BPM slower, moodier, and less focused on one big drop.",
  },
  {
    from: "prog",
    to: "bigroom",
    kind: "branch",
    why: "Around 2010, festival progressive house was built from a huge melodic breakdown and a drop. Big room kept that shape and cut the drop down to a giant kick and a few notes.",
  },
  {
    from: "prog",
    to: "tropical",
    kind: "fed",
    why: "Kygo has said Avicii was the reason he started producing. Tropical house keeps that singable, piano-led progressive house songwriting at a much slower tempo.",
  },
  {
    from: "electrohouse",
    to: "bigroom",
    kind: "fed",
    why: "Dutch electro house supplied big room's short, shouty lead riffs and hard drops. Afrojack and Hardwell worked in both styles.",
  },
  {
    from: "bigroom",
    to: "futurehouse",
    kind: "kin",
    why: "Dutch producers and labels such as Spinnin' Records pushed both sounds in the mid-2010s. They share festival-sized builds, but future house drops into a bouncing bassline where big room drops into a kick.",
  },
  {
    from: "futurehouse",
    to: "basshouse",
    kind: "kin",
    why: "Both arrived around 2013–2014 and use a bass sound as the main hook over a house beat. Future house bass is clean and metallic; bass house is distorted and growling.",
  },
  {
    from: "tech",
    to: "basshouse",
    kind: "kin",
    why: "Both are groove-first house styles built on a short, repeating bass riff, so DJs mix them together easily. Bass house is louder and more distorted, with a clearer build and drop.",
  },
  {
    from: "frenchhouse",
    to: "electrohouse",
    kind: "fed",
    why: "Paris label Ed Banger took French house's chopped loops and distorted them in the mid-2000s. Justice are the clearest example, and they became a model for electro house.",
  },

  // ---------- acid house outward ----------
  {
    from: "acidhouse",
    to: "techno",
    kind: "fed",
    why: "The TB-303 squelch moved straight into techno, and a whole acid techno strain is built on it. Both styles rely on one short loop that changes through its filter rather than its notes.",
  },
  {
    from: "acidhouse",
    to: "trance",
    kind: "fed",
    why: "German producers stretched the acid line into long, hypnotic builds. Hardfloor's “Acperience 1” (1992) layers several 303s for about nine minutes and sits right where acid turns into trance.",
  },
  {
    from: "acidhouse",
    to: "psytrance",
    kind: "fed",
    why: "The squelching, filter-swept leads in psytrance come from the acid house bass machine. Psytrance plays them much faster and buries them in delay.",
  },
  {
    from: "acidhouse",
    to: "bigbeat",
    kind: "fed",
    why: "Big beat producers put acid house's 303 lines on top of hip-hop breakbeats. Fatboy Slim even named a single “Everybody Needs a 303”.",
  },
  {
    from: "acidhouse",
    to: "jungle",
    kind: "fed",
    why: "Acid house started Britain's rave scene in 1988. At those raves DJs began speeding up breakbeats over the house kick, and that hardcore sound turned into jungle a few years later.",
  },

  // ---------- techno + trance ----------
  {
    from: "techno",
    to: "tech",
    kind: "branch",
    why: "Techno is tech house's other parent. It supplied the dry percussion, the repetition and the sparse arrangements, while house supplied the groove.",
  },
  {
    from: "techno",
    to: "trance",
    kind: "branch",
    why: "Trance grew in early-1990s German clubs that were already playing techno. Producers kept the driving kick and added long melodies, breakdowns and big emotional peaks.",
  },
  {
    from: "techno",
    to: "melodic",
    kind: "branch",
    why: "The “& techno” half of the name covers acts like Tale Of Us and Stephan Bodzin. They set emotive melodies against techno's darker drums and hypnotic repetition.",
  },
  {
    from: "techno",
    to: "gabber",
    kind: "branch",
    why: "Rotterdam DJs in the early 1990s played the hardest techno they could find, then made it faster. The drum machine kick was overdriven until it became a distorted note, and that is gabber.",
  },
  {
    from: "techno",
    to: "dnb",
    kind: "fed",
    why: "Drum & bass got one of its main bass sounds from Detroit techno. Kevin Saunderson made the “Reese” bass in 1988, and jungle producers sampled it, as on Renegade's “Terrorist” (1994). Ed Rush, Trace and Nico later added colder sounds from Belgian techno and called the style techstep.",
  },
  {
    from: "trance",
    to: "prog",
    kind: "kin",
    why: "Trance and progressive house grew up side by side in the 1990s, and DJs like Sasha and John Digweed were linked with both. Both rely on long builds and layered synths; trance is faster and more openly euphoric.",
  },
  {
    from: "trance",
    to: "psytrance",
    kind: "branch",
    why: "Psytrance comes from the Goa trance played at beach parties in India in the early 1990s. It kept trance's hypnotic drive and replaced the big chords with a rolling bass and strange, twisting sounds.",
  },
  {
    from: "trance",
    to: "bigroom",
    kind: "fed",
    why: "Trance acts such as W&W switched to big room in the early 2010s. They brought supersaw leads, snare-roll builds and long breakdowns with them.",
  },
  {
    from: "trance",
    to: "hardstyle",
    kind: "branch",
    why: "Hardstyle grew mainly out of hard trance. It took the offbeat “reverse” bass, the soaring lead melodies and the long breakdown before the kick returns.",
  },
  {
    from: "trance",
    to: "meldubstep",
    kind: "fed",
    why: "Seven Lions got into trance before dubstep, then blended the two. Melodic dubstep's long melodies and emotional build-ups come partly from trance.",
  },

  // ---------- hard dance ----------
  {
    from: "gabber",
    to: "hardstyle",
    kind: "fed",
    why: "As gabber lost popularity in the late 1990s, hard dance in the Netherlands slowed to about 140 BPM. Hardstyle kept gabber's distorted kick drum. It has since sped up again, to about 150 BPM.",
  },
  {
    from: "gabber",
    to: "happyhardcore",
    kind: "fed",
    why: "Gabber pioneer Paul Elstak turned towards bright, sung melodies in 1995 with hits such as “Luv U More” and “Rainbow in the Sky”. Dutch happy hardcore is gabber's speed and kick with a cheerful tune on top.",
  },
  {
    from: "hardstyle",
    to: "happyhardcore",
    kind: "kin",
    why: "Both pair a hard four-on-the-floor kick with big, uplifting melodies, and they share festival bills. Happy hardcore is faster, with a lighter kick and sped-up vocals.",
  },
  {
    from: "hardstyle",
    to: "bigroom",
    kind: "fed",
    why: "Big room borrowed the pitched kick from hardstyle, so the kick plays the drop along with the lead. Showtek crossed over directly, moving from hardstyle to big room around 2012.",
  },

  // ---------- breaks ----------
  {
    from: "jungle",
    to: "dnb",
    kind: "branch",
    why: "Drum & bass is what jungle became around 1995. Producers cleaned up the chopped breaks into a tighter kick-snare pattern, cut back the ragga samples, and put more work into the bass sound.",
  },
  {
    from: "jungle",
    to: "happyhardcore",
    kind: "kin",
    why: "Both came out of breakbeat hardcore, which began to split in late 1992. Jungle added reggae bass and samples. Happy hardcore kept the pianos and uplifting vocals, and over time swapped the breaks for a straight kick.",
  },
  {
    from: "jungle",
    to: "ukg",
    kind: "fed",
    why: "Speed garage, UK garage's first big sound, borrowed jungle's heavy sub-bass and ragga vocal samples. Many London DJs and pirate stations moved from one to the other.",
  },
  {
    from: "jungle",
    to: "bigbeat",
    kind: "kin",
    why: "Both chop up breaks from old funk records instead of using a four-on-the-floor kick. Jungle speeds them up to about 160 BPM; big beat keeps them slow, loud and closer to hip-hop.",
  },
  {
    from: "bigbeat",
    to: "electrohouse",
    kind: "kin",
    why: "Both give dance music a rock attitude, with distorted riffs that work like guitar parts. Big beat puts them over breakbeats; electro house puts them over a straight kick.",
  },
  {
    from: "ukg",
    to: "dubstep",
    kind: "branch",
    why: "South London producers stripped UK garage down in the early 2000s. They removed the vocals and most of the drums, raised the tempo slightly to about 140 BPM, and filled the space with sub-bass and dub echo.",
  },
  {
    from: "ukg",
    to: "basshouse",
    kind: "fed",
    why: "Bass house takes its warped, bouncing basslines partly from UK garage and its northern offshoot, bassline. AC Slater's Night Bass label was set up around that British influence.",
  },
  {
    from: "ukg",
    to: "futurehouse",
    kind: "fed",
    why: "Future house mixes deep house with UK garage. Tchami has named Todd Edwards, whose chopped vocals shaped UK garage, as an inspiration.",
  },
  {
    from: "dnb",
    to: "dubstep",
    kind: "fed",
    why: "Some UK garage producers added drum & bass ideas to 2-step, and those experiments helped start dubstep. Both are built around the sub-bass and share sounds like the detuned “Reese”. Drum & bass runs at about 174 BPM, while dubstep's drums feel like 70.",
  },

  // ---------- bass music ----------
  {
    from: "dubstep",
    to: "meldubstep",
    kind: "branch",
    why: "Melodic dubstep keeps dubstep's 140 BPM half-time drums. It replaces most of the growling bass with wide, emotional chords, so the drop feels uplifting rather than aggressive.",
  },
  {
    from: "dubstep",
    to: "basshouse",
    kind: "fed",
    why: "Bass house drops use dubstep's growling, filter-modulated bass sounds. The difference is underneath: a house kick on every beat instead of half-time drums.",
  },
  {
    from: "electrohouse",
    to: "dubstep",
    kind: "fed",
    why: "American dubstep around 2010 took on electro house's bright, distorted mid-range. Skrillex put both styles on the same EP, “Scary Monsters and Nice Sprites”.",
  },
  {
    from: "dubstep",
    to: "glitchhop",
    kind: "fed",
    why: "When dubstep became popular in the US in the late 2000s, many glitch hop producers started using its heavy, distorted bass. KOAN Sound began as dubstep producers before moving to glitch hop.",
  },
  {
    from: "dubstep",
    to: "trap",
    kind: "fed",
    why: "EDM trap took off in 2012 with the same American crowds that had just discovered dubstep. It kept the half-time drop and heavy sub, and replaced the wobble with an 808.",
  },
  {
    from: "dubstep",
    to: "futurebass",
    kind: "fed",
    why: "Future bass took dubstep's wobble and used it on bright chords instead of a growling bass.",
  },
  {
    from: "trap",
    to: "futurebass",
    kind: "fed",
    why: "Future bass often sits on trap drums: a snare on beat three, 808 bass and fast hi-hat rolls. Bright, wobbling chords take the place of trap's sparse, menacing hook.",
  },
  {
    from: "futurebass",
    to: "meldubstep",
    kind: "kin",
    why: "Both put huge detuned chords over half-time drums, and Illenium makes both. Future bass chords wobble and bounce; melodic dubstep is heavier and more dramatic.",
  },
  {
    from: "trap",
    to: "glitchhop",
    kind: "kin",
    why: "Both bring hip-hop drums into bass music, with the snare landing half as often as in house. Glitch hop is slower and swings more, with bass chopped into small edits.",
  },
  {
    from: "trap",
    to: "phonk",
    kind: "kin",
    why: "Both descend from Southern hip-hop and are led by an 808. Trap draws on Atlanta's clean, modern sound; phonk draws on the lo-fi Memphis tapes of the 1990s.",
  },
  {
    from: "trap",
    to: "moombahton",
    kind: "kin",
    why: "The same people pushed both in the early 2010s, including Diplo's label Mad Decent. DJ Snake and Dillon Francis's “Get Low” shows the overlap: a moombahton rhythm with trap's sparse, heavy drop.",
  },

  // ---------- global + retro ----------
  {
    from: "electrohouse",
    to: "moombahton",
    kind: "branch",
    why: "Moombahton began as a slowed-down record. In 2009 Dave Nada pitched a Dutch house remix (a squeaky branch of electro house) down to 108 BPM so it would fit with reggaeton.",
  },
  {
    from: "moombahton",
    to: "tropical",
    kind: "kin",
    why: "Both sit between 100 and 115 BPM, slow for club music, and both fed into mid-2010s pop. Moombahton moves to reggaeton's dembow rhythm; tropical house keeps a soft, even kick.",
  },
  {
    from: "moombahton",
    to: "amapiano",
    kind: "kin",
    why: "Both slow house to about 110 BPM and give the groove to a syncopated regional rhythm. In moombahton that is the Caribbean dembow; in amapiano it is the South African log drum.",
  },
  {
    from: "frenchhouse",
    to: "synthwave",
    kind: "fed",
    why: "Synthwave's first star, Kavinsky, came out of the French house scene. “Nightcall” was co-produced by Guy-Manuel de Homem-Christo of Daft Punk.",
  },
  {
    from: "electrohouse",
    to: "synthwave",
    kind: "fed",
    why: "Carpenter Brut, one of the best-known dark synthwave acts, set out to mix Justice's distorted electro house with John Carpenter's horror-film music.",
  },
  {
    from: "melodic",
    to: "synthwave",
    kind: "kin",
    why: "Both lean on arpeggiated, analogue-style synths and minor-key pads. Synthwave frames them as 1980s film music with a live-sounding snare; melodic house keeps a steady club kick.",
  },
];
