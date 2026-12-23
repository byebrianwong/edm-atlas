/**
 * The musical detail behind each genre: what the drums, bass, harmony and hook
 * do, how a track is laid out, what gear made the sound, and how to recognise it.
 *
 * Written for someone who likes music but doesn't make it, so terms are explained
 * the first time they matter. `born` is a single year used to place the genre on
 * the timeline; `era` is the honest, fuzzier version shown to people.
 */

/** The basic drum feel. Used to work out what two linked genres have in common. */
export type Beat =
  | "four" // kick on every beat
  | "break" // chopped or programmed breakbeat
  | "twostep" // skipping garage beat with kicks removed
  | "half" // snare on 3 only, so it feels half as fast
  | "dembow" // reggaeton rhythm
  | "backbeat"; // rock/pop kick-snare

export const BEAT_LABEL: Record<Beat, string> = {
  four: "Four-on-the-floor",
  break: "Breakbeat",
  twostep: "2-step",
  half: "Half-time",
  dembow: "Dembow",
  backbeat: "Backbeat",
};

export const BEAT_HINT: Record<Beat, string> = {
  four: "A kick on every beat",
  break: "Broken, syncopated drums",
  twostep: "Skipping drums with kicks left out",
  half: "One snare per bar, on beat 3",
  dembow: "The reggaeton rhythm",
  backbeat: "Kick on 1 and 3, snare on 2 and 4",
};

export type Profile = {
  born: number;
  era: string;
  place: string;
  beat: Beat;
  /** What each layer of the music does. Shown next to that layer's pattern. */
  drums: string;
  bass: string;
  harmony: string;
  hook: string;
  vocals: string;
  structure: string;
  /** Instruments and techniques that made the sound. */
  tools: string[];
  /** Quick ways to recognise it by ear. */
  spot: [string, string, string];
  /** One track to start with. Must match a track in the genre's examples. */
  start: { title: string; year: number; note: string };
};

export const PROFILES: Record<string, Profile> = {
  // ---------- HOUSE ----------
  house: {
    born: 1984,
    era: "Early 1980s",
    place: "Chicago",
    beat: "four",
    drums:
      "The kick lands on all four beats. A clap marks 2 and 4, and an open hi-hat fills the gap between every kick. Hats and percussion are pushed slightly late, which gives the beat its swing.",
    bass: "A short, round bassline plays around the kick instead of on top of it. It usually repeats every one or two bars.",
    harmony:
      "Piano or organ stabs hit off the beat, often minor 7th chords that move up and down in parallel.",
    hook: "A chopped vocal line or a piano riff. Older records borrow both from disco, soul and gospel.",
    vocals: "Gospel-style singing or one short phrase repeated through the track.",
    structure:
      "Six to eight minutes, built in blocks of 8 or 16 bars. The opening and ending are mostly drums so DJs can blend records.",
    tools: ["Roland TR-909", "Roland TR-707", "Korg M1 piano and organ", "Disco samples"],
    spot: [
      "You can count a steady 1-2-3-4 on the kick",
      "The hi-hat answers every kick: boom-tss, boom-tss",
      "Piano or organ chords land between the beats",
    ],
    start: {
      title: "Move Your Body",
      year: 1986,
      note: "One of the first house records with piano. Listen for the chords pushing against the kick.",
    },
  },
  tech: {
    born: 1995,
    era: "Mid-1990s",
    place: "United Kingdom",
    beat: "four",
    drums:
      "A tight, dry kick under a lot of small percussion: shakers, rims, congas and off-beat hats. The interest comes from tiny changes every 4 or 8 bars.",
    bass: "A rolling, syncopated bassline is the main hook. It uses one to three notes and leaves a gap for each kick.",
    harmony: "Very little. Often a single stab or one chord, repeated and filtered.",
    hook: "A short spoken phrase or a one-note synth blip, dropped in and out with delay.",
    vocals: "Spoken or shouted one-liners, usually a sample looped until it works like percussion.",
    structure:
      "Long groove sections with short breakdowns. The drop is just the bass and kick coming back.",
    tools: ["Swung 16th-note percussion", "Filtered noise risers", "Vocal chops", "Sidechained bass"],
    spot: [
      "You remember the bassline, not a melody",
      "Busy percussion, almost no chords",
      "A talking vocal instead of a sung chorus",
    ],
    start: {
      title: "Losing It",
      year: 2018,
      note: "One bass riff and one spoken line carry the track. Notice how little else there is.",
    },
  },
  deep: {
    born: 1986,
    era: "Mid-1980s",
    place: "Chicago",
    beat: "four",
    drums:
      "The same pattern as house, played softer. The kick is rounder, the hats are quieter, and a rimshot or light clap often replaces the big clap.",
    bass: "A warm, low bassline that moves slowly and melodically, often following the chord changes.",
    harmony:
      "This is the center of the style: minor 7th, 9th and 11th chords borrowed from jazz and soul, held on electric piano or pads.",
    hook: "A mood more than a hook. Small keyboard phrases drift in and out over the chords.",
    vocals: "Soulful, intimate and often sparse. Many tracks have none.",
    structure: "Slow changes with no obvious drop. Elements fade in over 16 or 32 bars.",
    tools: ["Roland Juno-60", "Fender Rhodes", "Roland TR-909", "Plate reverb"],
    spot: [
      "Chords that sound jazzy rather than triumphant",
      "Nothing in the mix is harsh or loud",
      "It never quite drops; it just deepens",
    ],
    start: {
      title: "Can You Feel It",
      year: 1986,
      note: "The blueprint. Listen to how the bassline sings under the soft pad chords.",
    },
  },
  prog: {
    born: 1992,
    era: "Early 1990s",
    place: "United Kingdom",
    beat: "four",
    drums:
      "A steady kick with clean, layered hats. Percussion is added one piece at a time, so the beat keeps growing for minutes.",
    bass: "A simple, driving bass on or just after the beat. It holds one note while the synths change above it.",
    harmony:
      "Long chord progressions, usually four chords over 8 bars, played by layered synths that slowly open up.",
    hook: "A repeating arpeggio (a chord played one note at a time) that gets brighter as its filter opens.",
    vocals: "Often instrumental. The festival style of the 2010s adds a sung verse and a big chorus.",
    structure:
      "One long rise. A breakdown removes the drums, the melody builds alone, and the kick returns at the peak. Tracks can run past ten minutes.",
    tools: ["Low-pass filter sweeps", "Layered sawtooth synths", "Sidechain compression", "Long reverb"],
    spot: [
      "It sounds different at minute six than at minute two",
      "Synths go from muffled to bright over a long stretch",
      "The payoff is melodic, not aggressive",
    ],
    start: {
      title: "Strobe",
      year: 2009,
      note: "The melody plays for several minutes before the beat arrives. The whole track is one long build.",
    },
  },
  melodic: {
    born: 2014,
    era: "2010s",
    place: "Germany, UK and US",
    beat: "four",
    drums:
      "A soft, deep kick with light percussion. The drums stay in the background and leave room for the synths.",
    bass: "A rounded, pulsing bass, often in steady off-beat 8th notes that match the synth pattern.",
    harmony:
      "Minor-key progressions on wide, warm pads. Chords change slowly, often one per bar or two.",
    hook: "An arpeggio or a long, singing synth lead with plenty of delay, so each note trails into the next.",
    vocals: "Breathy and emotional when present. Many tracks are instrumental.",
    structure:
      "A long build into a breakdown where the lead melody takes over, then a drop that is warm instead of loud.",
    tools: ["Moog and Prophet-style synths", "Tape-style delay", "Long reverb", "Analogue arpeggiators"],
    spot: [
      "A synth melody you could hum",
      "Echoes that become part of the rhythm",
      "Sad and danceable at the same time",
    ],
    start: {
      title: "Innerbloom",
      year: 2015,
      note: "Nearly ten minutes long. Synth layers join one at a time around a slow, sung melody.",
    },
  },
  futurehouse: {
    born: 2013,
    era: "2013–2014",
    place: "France and the Netherlands",
    beat: "four",
    drums:
      "Clean, punchy house drums with a crisp clap on 2 and 4. The groove swings, but every hit is polished and tight.",
    bass: "The bass is the lead. It is a metallic, hollow tone that slides between notes and seems to say “wow” as its filter moves.",
    harmony: "Bright chord stabs in the verse, cut back almost completely in the drop.",
    hook: "A bouncing, syncopated bass riff, two or four bars long.",
    vocals: "Pitched and chopped vocal samples, often from R&B.",
    structure: "Verse, build, drop, repeat. It has the shape of a pop song at house tempo.",
    tools: ["FM bass synthesis", "Pitch slides", "Formant (vowel) filters", "Heavy sidechain compression"],
    spot: [
      "A bassline that sounds like metal being struck",
      "Notes that slide up into place",
      "A bouncy drop instead of a pounding one",
    ],
    start: {
      title: "Gecko (Overdrive)",
      year: 2014,
      note: "The hollow, sliding riff in the drop is the sound that defined the genre.",
    },
  },
  bigroom: {
    born: 2012,
    era: "Early 2010s",
    place: "Netherlands",
    beat: "four",
    drums:
      "One enormous kick with a long, tuned tail. In the drop it is often the only drum, with claps saved for the build.",
    bass: "There is no separate bassline. The tail of the kick is the bass, tuned to match the lead.",
    harmony: "Epic minor-key chords in the breakdown, then almost none in the drop.",
    hook: "A short, simple lead of three to five notes, played by a wide synth soaked in reverb.",
    vocals: "Shouted commands before the drop, or an anthem-style chorus in the breakdown.",
    structure:
      "Breakdown, snare roll that doubles in speed, a beat of silence, drop. Everything serves that moment.",
    tools: ["Layered, tuned kick", "Supersaw synths", "Snare rolls and risers", "Large hall reverb"],
    spot: [
      "A snare roll that speeds up, then a gap, then the drop",
      "A drop made of kick and a few notes",
      "A reverb that sounds like an empty stadium",
    ],
    start: {
      title: "Animals",
      year: 2013,
      note: "The drop is a pitched knock, a kick and almost nothing else.",
    },
  },
  basshouse: {
    born: 2014,
    era: "Mid-2010s",
    place: "United States and UK",
    beat: "four",
    drums:
      "House drums with extra weight: a hard kick, a snappy clap and shuffling garage-style hats.",
    bass: "Several distorted bass sounds trade phrases, as if answering each other. A filter opens and closes on them to make a growl.",
    harmony: "Minimal and dark. Usually one minor chord or a siren-like stab.",
    hook: "The bass conversation itself, usually changing on every fourth bar.",
    vocals: "Rap phrases or a pitched-down spoken sample right before the drop.",
    structure: "Short build, heavy drop, then a second drop with a new bass pattern.",
    tools: ["Wavetable synths such as Serum", "Distortion", "LFO filter movement", "Resampling"],
    spot: [
      "A dubstep-style growl over a house beat",
      "Bass sounds that change every bar or two",
      "Dark and funky rather than euphoric",
    ],
    start: {
      title: "Feel The Volume",
      year: 2014,
      note: "Hear how the growling bass leaves a hole exactly where each kick lands.",
    },
  },
  electrohouse: {
    born: 2004,
    era: "Early to mid-2000s",
    place: "Europe",
    beat: "four",
    drums:
      "A hard, compressed kick and a big clap. Drums drop out for half a bar here and there to make the riff hit harder.",
    bass: "Bass and lead are often one sound: a thick, buzzing sawtooth wave that covers both the low and middle range.",
    harmony: "Power-chord style, close to rock. Riffs matter more than chord progressions.",
    hook: "A distorted synth riff with gaps and stutters, played like a guitar line.",
    vocals: "Robotic or vocoded lines, or a short sampled phrase.",
    structure:
      "Riff-based: the hook is introduced filtered, taken away, then brought back at full volume.",
    tools: ["Distortion and bitcrushing", "Sawtooth synths", "Sidechain compression", "Vocoder"],
    spot: [
      "A synth that buzzes like an overdriven guitar",
      "The whole mix ducks with every kick",
      "Riffs that stop and start suddenly",
    ],
    start: {
      title: "Satisfaction",
      year: 2002,
      note: "One buzzing riff and a robot voice. Much of the genre comes from this record.",
    },
  },
  frenchhouse: {
    born: 1996,
    era: "Mid-1990s",
    place: "Paris",
    beat: "four",
    drums:
      "A punchy kick with disco-style open hats. The whole mix is compressed so it seems to breathe in time with the kick.",
    bass: "Funky, busy basslines taken from disco and funk records, or played to sound that way.",
    harmony: "Bright major and minor 7th chords from a sampled disco loop, often only one or two bars long.",
    hook: "The loop itself. A filter slowly removes its high end and then lets it back in.",
    vocals: "A short vocal repeated for the whole track, or a robotic vocoder voice.",
    structure:
      "Built on one loop. The arrangement comes from opening and closing the filter, not from adding new parts.",
    tools: ["Disco and funk samples", "Low-pass filter sweeps", "Heavy compression", "Vocoder", "Phaser"],
    spot: [
      "The music sounds underwater, then suddenly clear",
      "A sampled disco guitar, string or horn part",
      "A pumping mix that swells between kicks",
    ],
    start: {
      title: "Music Sounds Better with You",
      year: 1998,
      note: "A short guitar sample from Chaka Khan's “Fate” loops for nearly the whole track. The filter does the arranging.",
    },
  },
  acidhouse: {
    born: 1987,
    era: "Mid-1980s",
    place: "Chicago",
    beat: "four",
    drums:
      "Bare drum machine house: kick, clap, hats and maybe a cowbell or tom. It stays simple because the bassline is so busy.",
    bass: "A Roland TB-303 plays a looping 16-step line. Some notes slide into the next and some are accented, and the filter turns it from a mumble into a scream.",
    harmony: "Usually none. The track sits on one key and the 303 circles around it.",
    hook: "The changing tone of the 303. The notes stay the same while the sound keeps moving.",
    vocals: "Spoken, eerie or absent.",
    structure:
      "One loop for the length of the track. The performance is someone turning the knobs live.",
    tools: ["Roland TB-303", "Roland TR-909", "Roland TR-707", "Resonant filter", "Distortion"],
    spot: [
      "A rubbery, squelching bass that seems to talk",
      "Notes that slide into each other",
      "Same notes throughout, always a different tone",
    ],
    start: {
      title: "Acid Tracks",
      year: 1987,
      note: "Just over twelve minutes of one bassline, with its tone changed by hand the whole way through.",
    },
  },
  tropical: {
    born: 2013,
    era: "Mid-2010s",
    place: "Norway, Australia and Belgium",
    beat: "four",
    drums:
      "A soft kick with finger snaps or a light clap. Shakers and bongos replace sharp hi-hats.",
    bass: "A gentle, rounded bass that follows the root of each chord and bounces lightly off the beat.",
    harmony: "Bright, simple four-chord pop progressions on piano or soft plucked synths.",
    hook: "A short melody on marimba, pan flute, saxophone or steel pan, often made from a chopped vocal.",
    vocals: "Full pop songs, sung softly. Many hits are remixes of existing songs.",
    structure:
      "Verse, build, then a melodic “drop” where the instrument hook replaces the chorus.",
    tools: ["Marimba and flute samples", "Piano", "Light sidechain compression", "Vocal chops"],
    spot: [
      "It is slow for house, close to walking pace",
      "The drop is a melody, not a bassline",
      "Beach instruments: marimba, flute, steel pan",
    ],
    start: {
      title: "Firestone",
      year: 2014,
      note: "The drop is a plucked melody with a light bounce. Nothing gets louder.",
    },
  },

  // ---------- TECHNO ----------
  techno: {
    born: 1985,
    era: "Mid-1980s",
    place: "Detroit",
    beat: "four",
    drums:
      "A heavy, unswung kick on every beat, with ticking 16th-note hats and metallic percussion. Precision is the point: it should feel like a machine.",
    bass: "A low rumble or a single repeated note between the kicks. In modern techno it is often the reverb of the kick itself.",
    harmony: "Almost none. A single minor chord stab, run through delay, may be the only pitched sound.",
    hook: "Texture and rhythm. A short sequence repeats for minutes while its tone shifts slightly.",
    vocals: "Rare. A whispered or processed phrase at most.",
    structure:
      "Very gradual. Sounds enter and leave every 16 or 32 bars, and tracks are made to be layered by a DJ.",
    tools: ["Roland TR-909", "Roland TR-808", "Kick reverb rumble", "Tape and dub delay", "Modular synths"],
    spot: [
      "Straight, mechanical drums with no swing",
      "No verse, no chorus and hardly any melody",
      "You notice a change only after it has happened",
    ],
    start: {
      title: "Energy Flash",
      year: 1990,
      note: "A dark, looping riff and a whispered word. It still fills techno floors.",
    },
  },

  // ---------- TRANCE ----------
  trance: {
    born: 1992,
    era: "Early 1990s",
    place: "Germany",
    beat: "four",
    drums:
      "A crisp kick on every beat with a bright open hat between kicks. Snare rolls lead into each new section.",
    bass: "A rolling bass fills the three 16th notes after each kick, so the low end gallops.",
    harmony:
      "Emotional four-chord progressions, mostly minor, played on supersaws (many slightly detuned saw waves stacked together).",
    hook: "A long, soaring lead melody, often first heard alone over pads in the breakdown.",
    vocals: "Airy, emotional singing in vocal trance. Classic tracks are instrumental.",
    structure:
      "A drum intro, a long breakdown with no kick, a build, then the full melody and drums together at the climax.",
    tools: ["Roland JP-8000 supersaw", "Access Virus", "Gated pads", "Long delay and reverb"],
    spot: [
      "The drums disappear for a minute or more in the middle",
      "A bright wall of synth chords at the peak",
      "A fast, rolling bass that never stops",
    ],
    start: {
      title: "For An Angel",
      year: 1998,
      note: "A simple lead over rolling bass. This is the 1998 remix; the original came out in 1994.",
    },
  },
  psytrance: {
    born: 1996,
    era: "Mid-1990s",
    place: "Goa, India and Israel",
    beat: "four",
    drums:
      "A short, clicky kick on every beat at about 145 BPM, with tight off-beat hats. The kick ends quickly to leave room for the bass.",
    bass: "The signature part: three short bass notes after every kick, all the same pitch. Kick and bass lock into one galloping line.",
    harmony: "Stays on one root note for minutes. Scales often include a flattened second, which sounds tense and Eastern.",
    hook: "Twisting, squelching synth lines that change constantly and pan across the stereo field.",
    vocals: "Sampled speech about space, science or altered states, usually just before a drop.",
    structure:
      "Continuous motion for seven to nine minutes, with new sounds every 8 bars and short breaks to reset.",
    tools: ["Tight sawtooth bass", "Resonant acid leads", "FM effects", "Triplet delays"],
    spot: [
      "Kick-bass-bass-bass, kick-bass-bass-bass",
      "Alien, liquid sound effects in every gap",
      "A voice sample before everything stops",
    ],
    start: {
      title: "Becoming Insane",
      year: 2007,
      note: "The rolling bass never lets go, even while a flamenco-style guitar plays over it.",
    },
  },

  // ---------- BREAKBEAT & JUNGLE ----------
  dnb: {
    born: 1995,
    era: "Mid-1990s",
    place: "London and Bristol",
    beat: "break",
    drums:
      "A fast two-step break: kick on 1, snare on 2, kick halfway between 3 and 4, snare on 4. Quiet ghost notes and quick hats fill the spaces.",
    bass: "Moves at half the speed of the drums. A clean sub sits under a Reese, a growling bass made from detuned saw waves.",
    harmony:
      "Ranges from none (neurofunk) to lush jazz and soul chords (liquid). Pads change slowly against the fast drums.",
    hook: "The bass sound itself in darker tracks, or a vocal and piano line in liquid tracks.",
    vocals: "An MC over the top in clubs. Liquid and pop tracks use full sung vocals.",
    structure:
      "An atmospheric intro, a drop at around a minute, 32 bars of groove, a breakdown, then a second drop.",
    tools: ["Processed breakbeats", "Reese bass", "Layered snares", "Sub-bass", "Resampling"],
    spot: [
      "Drums twice as fast as you'd nod your head",
      "A sharp snare on 2 and 4 at about 174 BPM",
      "A slow, heavy bass under fast drums",
    ],
    start: {
      title: "Tarantula",
      year: 2005,
      note: "Fast, tightly programmed drums with a bass that moves far more slowly underneath.",
    },
  },
  ukg: {
    born: 1996,
    era: "Mid-1990s",
    place: "London",
    beat: "twostep",
    drums:
      "In 2-step, the kicks on beats 2 and 4 are removed, so the beat skips. Hats and rimshots are heavily swung, and the snare stays on 2 and 4.",
    bass: "Bouncy, rounded bass that plays in the gaps the kick leaves. It is often warped or slid between notes.",
    harmony: "Smooth R&B chords on organ or electric piano, stabbed off the beat.",
    hook: "Vocal samples cut into syllables and played like an instrument.",
    vocals: "R&B singing, pitched up and chopped, or an MC.",
    structure: "Radio-length songs with verses and choruses, plus long DJ mixes built on the groove.",
    tools: ["MPC-style swing", "Time-stretched vocals", "Korg M1 organ", "Warped sub-bass"],
    spot: [
      "The beat stumbles forward instead of marching",
      "Tiny vocal snippets used as rhythm",
      "Shuffling hats that never sit straight on the grid",
    ],
    start: {
      title: "Flowers",
      year: 2000,
      note: "The Sunship remix is the hit version: skipping drums, sweet chords and a chopped vocal.",
    },
  },
  bigbeat: {
    born: 1996,
    era: "Mid-1990s",
    place: "Brighton and London",
    beat: "break",
    drums:
      "Loud, heavily compressed breakbeats sampled from funk and rock records. They swing like hip-hop but hit much harder.",
    bass: "Distorted electric or synth bass playing simple rock and funk riffs.",
    harmony: "Mostly riffs and samples from old records. Few real chord progressions.",
    hook: "A sampled vocal phrase or guitar lick, repeated until it sticks.",
    vocals: "Sampled shouts and spoken lines. Sometimes a guest rock singer.",
    structure:
      "Big build-ups with filtered drums and snare rolls, then the break crashes back. It is made for crowds rather than DJs.",
    tools: ["Akai samplers", "Funk breaks", "Roland TB-303", "Distortion", "Compression"],
    spot: [
      "Drums that sound like a rock drummer turned up too loud",
      "A sampled voice repeating one phrase",
      "Rock attitude at dance tempo",
    ],
    start: {
      title: "Block Rockin' Beats",
      year: 1997,
      note: "A huge break and a funk bass riff. It won a Grammy for rock instrumental, which says a lot.",
    },
  },
  jungle: {
    born: 1992,
    era: "Early 1990s",
    place: "London",
    beat: "break",
    drums:
      "The seven-second “Amen” drum break is sped up, cut into single hits and rearranged. Snares roll, stutter and change pitch, and no two bars are quite alike.",
    bass: "Deep, slow sub-bass taken from reggae and dub. It moves at half the drum speed and is felt more than heard.",
    harmony: "Moody pads, or short stabs sampled from rave and soul records.",
    hook: "The drum edits. The breaks do the job that a melody does elsewhere.",
    vocals: "Ragga and dancehall MCs, sampled or live, plus soul samples.",
    structure: "An ambient intro, then the breaks drop in and keep changing until the end.",
    tools: ["The Amen break", "Akai S950 and S1000 samplers", "Time-stretching", "808 sub-bass"],
    spot: [
      "Drums that tumble and roll instead of looping",
      "Reggae bass under drums at double speed",
      "Jamaican MC samples",
    ],
    start: {
      title: "Original Nuttah",
      year: 1994,
      note: "UK Apache's ragga vocal rides over chopped Amen breaks and a deep sub. The player has the artists' 2019 anniversary release.",
    },
  },

  // ---------- BASS MUSIC ----------
  dubstep: {
    born: 2002,
    era: "Early 2000s",
    place: "South London",
    beat: "half",
    drums:
      "The tempo is 140 BPM, but the snare lands only on beat 3, so it feels like 70. The space between hits is part of the rhythm.",
    bass: "A sub-bass you feel, plus a mid-range bass whose filter opens and closes in time. That movement is the “wobble”, and its speed changes from phrase to phrase.",
    harmony: "Dark and minimal in the original style. Later tracks use dramatic minor chords in the intro.",
    hook: "The bass phrases. Each bar has a different sound or wobble speed, like a sentence.",
    vocals: "Reggae samples in early tracks. Later, a sung intro or a shouted line before the drop.",
    structure: "A long, quiet intro, a build, then a drop that lasts 16 or 32 bars.",
    tools: ["LFO on a low-pass filter", "Native Instruments Massive", "FM synthesis", "Sub-bass", "Dub delay"],
    spot: [
      "One big snare in the middle of each bar",
      "Bass that goes wub-wub or growls",
      "Slow and heavy even though the tempo is fast",
    ],
    start: {
      title: "Night",
      year: 2007,
      note: "The original London style: a bouncing bass melody, half-time drums and a lot of empty space.",
    },
  },
  futurebass: {
    born: 2012,
    era: "Early 2010s",
    place: "Australia, UK and US",
    beat: "half",
    drums:
      "Half-time trap drums: a kick on 1, a big snare on 3 and quick hat rolls. The drums are bright and snappy.",
    bass: "A simple 808 or sub that follows the root of each chord. It supports the chords and rarely has its own line.",
    harmony:
      "The main event. Rich major 7th and 9th chords on detuned saw waves, with volume and pitch wobbling in time.",
    hook: "Chopped, pitched vocals or a bright pluck playing over the chords.",
    vocals: "Sung pop verses, then the same voice cut up into a melody for the drop.",
    structure: "Verse, build, drop. The drop is a burst of chords instead of a bassline.",
    tools: ["Supersaw chords", "LFO on volume and pitch", "Vocal chops", "Sidechain compression", "Serum"],
    spot: [
      "Chords that wobble and swell like breathing",
      "Bright and emotional, close to video game music",
      "A cut-up voice carrying the tune",
    ],
    start: {
      title: "Never Be Like You",
      year: 2016,
      note: "A slow pop song whose drop is made of swaying, detuned chords.",
    },
  },
  trap: {
    born: 2012,
    era: "Early 2010s",
    place: "United States",
    beat: "half",
    drums:
      "A snare or clap on beat 3 and fast hi-hats that break into rolls. The rolls switch between 16ths, 32nds and triplets.",
    bass: "The 808 is both kick and bass: a long, booming note that slides between pitches.",
    harmony: "Sparse and minor. Often just a two-note brass stab or an eerie bell line.",
    hook: "A loud brass or lead synth riff with a lot of silence around it.",
    vocals: "Pitched-down hype phrases right before the drop.",
    structure: "Tense build, one-line vocal, then a drop based on the 808 and one lead sound.",
    tools: ["Roland TR-808", "Hi-hat rolls", "Brass stabs", "Pitch slides", "Snare rolls"],
    spot: [
      "Hi-hats that rattle and speed up",
      "A bass note that bends as it rings out",
      "Hip-hop swagger with a festival drop",
    ],
    start: {
      title: "Core",
      year: 2014,
      note: "Notice how empty the drop is: an 808, a snare and one screaming lead.",
    },
  },
  meldubstep: {
    born: 2010,
    era: "Around 2010",
    place: "North America and UK",
    beat: "half",
    drums:
      "Dubstep's half-time beat with a softer kick and a wide, roomy snare on beat 3. Live-sounding cymbals add lift.",
    bass: "A sub under the chords, with occasional growls used as fills between phrases.",
    harmony:
      "Big four-chord progressions on stacked saw synths, often with real piano or guitar underneath.",
    hook: "A soaring lead or a vocal line that carries straight through the drop.",
    vocals: "Central. Full, emotional songs about love and loss.",
    structure:
      "Built like a power ballad: quiet verse, rising build, wall-of-chords drop, then a bigger second drop.",
    tools: ["Layered supersaws", "Piano and guitar", "Orchestral swells", "Sidechain compression"],
    spot: [
      "A drop that makes you emotional rather than angry",
      "One slow, huge snare per bar",
      "Growls used as punctuation, not as the main part",
    ],
    start: {
      title: "Crawl Outta Love",
      year: 2017,
      note: "The vocal melody carries into the drop, where wide chords replace the growls.",
    },
  },
  glitchhop: {
    born: 2000,
    era: "Late 1990s to early 2000s",
    place: "US, later centered on Los Angeles",
    beat: "half",
    drums:
      "Hip-hop drums at 100–110 BPM with a heavy swing. Hits are sliced, reversed and repeated to create stutters.",
    bass: "Gated, distorted bass that switches on and off in 16th notes, leaving clean gaps.",
    harmony: "Funk and soul samples in the older style. Dark, single-note drones in the midtempo style.",
    hook: "The edits: tiny cuts, stutters and pitch jumps that decorate each bar.",
    vocals: "Rap samples, scratched phrases, or none.",
    structure: "Hip-hop style loops with a build and drop added on top.",
    tools: ["Stutter edits", "Bitcrushing", "Gated bass", "Funk samples", "Talk-box synths"],
    spot: [
      "Slow head-nod tempo with robotic detail",
      "Sounds that skip like a scratched CD",
      "Bass that cuts to silence between notes",
    ],
    start: {
      title: "Edge",
      year: 2016,
      note: "The dark midtempo side: a slow march with a gated, hypnotic bass.",
    },
  },

  // ---------- HARD DANCE ----------
  hardstyle: {
    born: 2001,
    era: "Around 2000",
    place: "Netherlands",
    beat: "four",
    drums:
      "The kick is the center of everything: a hard punch followed by a long, distorted tail with a clear pitch. Producers build it from several layers.",
    bass: "Early hardstyle has a “reverse bass” that swells up between the kicks. Today the kick's own tail does the job and changes note with the melody.",
    harmony: "Euphoric tracks use anthem-like minor chord progressions. Raw tracks drop them for darker tones.",
    hook: "A screeching or soaring lead that follows the pitch of the kick.",
    vocals: "Epic sung breakdowns in euphoric hardstyle, or menacing speech in raw hardstyle.",
    structure: "Intro, long melodic breakdown, then a climax where kick and melody hit together.",
    tools: ["Distorted, tuned kick", "Reverse bass", "Screech leads", "Supersaws", "Heavy EQ and clipping"],
    spot: [
      "A kick that sounds like it is tearing",
      "The kick plays the tune along with the lead",
      "A movie-trailer breakdown before the climax",
    ],
    start: {
      title: "Imaginary",
      year: 2013,
      note: "Euphoric hardstyle at its clearest: a singing lead over a kick that follows the melody.",
    },
  },
  happyhardcore: {
    born: 1994,
    era: "Early to mid-1990s",
    place: "UK and Netherlands",
    beat: "four",
    drums:
      "A pounding kick at around 170 BPM. Early British tracks also kept a sped-up breakbeat running on top.",
    bass: "A bouncing off-beat bass that answers every kick.",
    harmony: "Major-key piano and synth chords, usually the kind of progression found in pop songs.",
    hook: "Fast piano riffs and simple, singable melodies.",
    vocals: "Pop choruses sped up until the voice sounds childlike.",
    structure: "Piano breakdown with the vocal, short build, then full-speed chorus.",
    tools: ["Rave piano", "Hoover synth", "Sped-up vocals", "Sampled breakbeats"],
    spot: [
      "Chipmunk-style vocals",
      "Bright piano at a sprinting tempo",
      "Cheerful to the point of being silly",
    ],
    start: {
      title: "Rainbow in the Sky",
      year: 1995,
      note: "A hardcore kick with a sweet sung chorus. It was a chart hit in the Netherlands.",
    },
  },
  gabber: {
    born: 1992,
    era: "Early 1990s",
    place: "Rotterdam",
    beat: "four",
    drums:
      "A drum machine kick driven so hard into distortion that it becomes a tone. It pounds on every beat at 160–200 BPM, with little else around it.",
    bass: "The kick's distorted tail is the bass. Nothing else is needed.",
    harmony: "Very little: a dark rave stab or a horror-film chord.",
    hook: "The kick, plus a screaming “hoover” synth or a shouted sample.",
    vocals: "Aggressive shouted phrases, often from films or hip-hop.",
    structure: "Relentless. Short breaks exist only so the kick can come back.",
    tools: ["Roland TR-909", "Overdriven mixer channels", "Roland Alpha Juno “hoover”", "Film samples"],
    spot: [
      "The kick is distorted into a solid block of noise",
      "Too fast to count comfortably",
      "Angry, repetitive and proud of it",
    ],
    start: {
      title: "Raise Your Fist",
      year: 2004,
      note: "Modern hardcore: a crushing kick with a shouted hook on top.",
    },
  },

  // ---------- GLOBAL ----------
  phonk: {
    born: 2013,
    era: "Early 2010s",
    place: "US South, then Russia",
    beat: "four",
    drums:
      "Drift phonk uses a hard, clipped kick, often on every beat, with fast hats. Older phonk uses slow, dusty hip-hop drums.",
    bass: "An 808 distorted until it buzzes, sliding between notes under the cowbell.",
    harmony: "None, or a dark sampled loop from a 1990s Memphis tape.",
    hook: "A melody played on a tuned 808 cowbell. It is the clearest sign of drift phonk.",
    vocals: "Chopped, pitched-down verses from old Memphis rap cassettes.",
    structure: "Short tracks, two to three minutes, that reach the hook almost at once.",
    tools: ["808 cowbell", "Heavy clipping", "Memphis rap samples", "Tape hiss", "Pitch shifting"],
    spot: [
      "A cowbell playing the tune",
      "Everything sounds distorted on purpose",
      "A low, slowed-down rap voice in the background",
    ],
    start: {
      title: "Murder In My Mind",
      year: 2022,
      note: "A cowbell riff over a blown-out 808. It went viral on TikTok.",
    },
  },
  amapiano: {
    born: 2014,
    era: "Early to mid-2010s",
    place: "Gauteng, South Africa",
    beat: "four",
    drums:
      "Shakers carry the rhythm. The kick is soft and often drops out completely, with rims and snares scattered off the beat.",
    bass: "The log drum: a hollow, wooden bass tone that plays syncopated phrases and slides in pitch. It is bass, drum and lead at once.",
    harmony: "Jazzy piano and organ chords, 7ths and 9ths, with airy pads behind them.",
    hook: "The log drum pattern when it finally arrives, often after several minutes.",
    vocals: "Relaxed singing, chants and ad-libs, often in Zulu, Sotho or Tswana.",
    structure: "Patient. Tracks run six to eight minutes, and the log drum enters late for effect.",
    tools: ["Log drum (FL Studio DX10)", "Shakers", "Piano and organ", "Soft pads", "Whistles"],
    spot: [
      "A deep, wooden “dum” that bends in pitch",
      "Constant shakers, sometimes with no kick",
      "Slow and roomy at about 112 BPM",
    ],
    start: {
      title: "Adiwele",
      year: 2021,
      note: "Shakers and voices set the mood, then the log drum takes over the low end.",
    },
  },
  moombahton: {
    born: 2009,
    era: "2009",
    place: "Washington, DC",
    beat: "dembow",
    drums:
      "A kick on every beat with reggaeton's dembow snare on top: boom-ch-boom-chick. The snare pattern is 3+3+2, not an even split.",
    bass: "A heavy sub that follows the kick, with short slides at the end of phrases.",
    harmony: "Simple minor stabs. Early tracks are edits of Dutch house records.",
    hook: "Squeaky, pitch-bent Dutch house leads, slowed to a grind.",
    vocals: "Dancehall and reggaeton toasting, crowd chants and air horns.",
    structure: "House-style builds and drops at a much slower tempo.",
    tools: ["Dembow loop", "Pitch-bent saw leads", "Dancehall samples", "Sirens and air horns"],
    spot: [
      "The reggaeton beat with a rave synth over it",
      "Slow enough to grind to, loud enough for a festival",
      "High, squealing leads that bend between notes",
    ],
    start: {
      title: "Watch Out For This (Bumaye)",
      year: 2013,
      note: "Horns, dancehall vocals and the dembow rhythm at full volume.",
    },
  },

  // ---------- RETRO ----------
  synthwave: {
    born: 2006,
    era: "Mid to late 2000s",
    place: "France and US",
    beat: "backbeat",
    drums:
      "Drum machine beats like 1980s pop: kick on 1 and 3, a huge snare on 2 and 4. The snare has a big reverb that is cut off suddenly.",
    bass: "A steady analogue bass in 8th or 16th notes, jumping between octaves. It sounds like driving at night.",
    harmony: "Minor-key film-score chords on warm, slightly out-of-tune analogue pads.",
    hook: "A clean, nostalgic synth lead with slow vibrato, or a wailing guitar solo.",
    vocals: "Either none or a dreamy 1980s pop vocal.",
    structure: "Song form with verses and a big chorus, or a slow cinematic build.",
    tools: ["Roland Juno-106", "Yamaha DX7", "LinnDrum-style drums", "Gated reverb", "Chorus"],
    spot: [
      "It could be from a 1980s film you half remember",
      "A snare that explodes, then stops dead",
      "A pulsing bass that never changes speed",
    ],
    start: {
      title: "Nightcall",
      year: 2010,
      note: "A slow, pulsing bass and a vocoder voice, made famous by the film “Drive”.",
    },
  },
};
