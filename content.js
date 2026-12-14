/* =====================================================================
   Wangshu Xiang — website content. The only file to edit.
   Filled from her materials (Dec 2026): Bio doc (short + long), résumé, "link for project" doc,
   photos folder. Nothing here is invented. Empty "" = still to be provided (see TODO notes).
   Field guide: README.md · Versions: docs/THEMES.md
   ===================================================================== */

window.SITE = {

  /* ---- LOOK -------------------------------------------------------- */
  /* Launch confirmations: set to true only once Wangshu has said yes. `npm run ready` checks these. */
  launch: { emailPublicOk: true, photoRightsOk: true },   // both confirmed by Wangshu, Dec 14 2026

  theme: "silver",            // chosen direction (Dec 2026). The other looks live in the Musician Site Kit
  languages: ["en"],
  accent: "",
  palette: "",                // "photo" = colours from the home photo
  labels: {
    projects: "Performances & projects",
    teaching: "Teaching & lectures",
    trial: "Ask about lessons"
  },

  meta: {
    siteUrl: "https://wangshuxiang.com",
    title: "Wangshu Xiang — Cellist",
    description: "Wangshu Xiang is a New York City-based cellist whose career spans solo, chamber, and orchestral performance.",
    shareImage: ""
  },

  /* ---- PERSON ------------------------------------------------------ */
  person: {
    name: "Wangshu Xiang",
    title: "Cellist",
    statement: "",            // TODO: one sentence in her own words (her stance, not a credential)
    wordmark: "",             // optional: her name in her own handwriting
    location: "New York",
    tagline: "",
    portrait: "assets/wangshu-xiang-studio-portrait.jpg",
    heroImage: "assets/wangshu-xiang-studio-landscape.jpg",
    heroFocus: "62% 30%",
    heroAlt: "Wangshu Xiang with her cello",
    heroCredit: ""            // TODO: photographer's name (MSM 2025 headshots)
  },

  /* ---- PROJECTS / SELECTED PERFORMANCES (newest first) -------------- */
  projects: [
    { title: "History of the Cello", dates: "2027", with: "DOROT University Without Walls", description: "Lecture." },
    { featured: true, title: "Concerts for Compassion", dates: "2026–27", with: "Season Artist",
      description: "Teaching and performing for newly arrived refugees and local communities in New York City." },
    { title: "Lillian Fuchs Chamber Music Competition, Winners' Concert", dates: "December 2026", with: "Manhattan School of Music",
      description: "Winner, 2026.", link: "https://www.msmnyc.edu/livestream/fuchs-winners-concert-2026-12-09/" },
    { featured: true, title: "Faust in Music: The Devil, the Deal, and the Soundtrack of the Soul", dates: "2026", with: "DOROT University Without Walls",
      description: "Lecture." },
    { title: "Solo Project 2026", dates: "2026", with: "Saariaho, Debussy, Brahms, J.S. Bach" },
    { title: "Chamber Music Project 2026", dates: "2026", with: "Barrière, Ravel, Montgomery, Zemlinsky" },
    { title: "Cellobration!", dates: "March 2026", with: "Camerata Nova, Manhattan School of Music",
      description: "Program notes by Wangshu Xiang.", link: "https://www.msmnyc.edu/livestream/camerata-nova-2026-03-25-730/" },
    { featured: true, title: "Schumann Cello Concerto", dates: "2025", with: "Westside Chamber Players, DiMenna Center", description: "Soloist.",
      link: "https://youtu.be/NbBFrJMNOZg" },
    { title: "WQXR Young Artist Showcase", dates: "2025", with: "Westside Chamber Players",
      link: "https://www.wqxr.org/story/westside-chamber-players/" },
    { title: "Princeton Symphony Orchestra Chamber Series at Trinity", dates: "2024", with: "Princeton, NJ",
      link: "https://www.princetonsymphony.org/performances/music-piano-trio/2024-10-10-0" },
    { title: "Juilliard ChamberFest", dates: "2023", with: "With the Ivalas Quartet and Misha Amory",
      link: "https://www.juilliard.edu/sites/default/files/chamberfest_2023_1.pdf" },
    { title: "17th Saint Paul String Quartet Competition", dates: "2022", with: "Gold Prize",
      link: "https://www.spsqc.org/2022" }
  ],

  /* ---- PERFORMANCE: videos (grouped) and programmes ----------------- */
  performance: {
    intro: "",
    programs: [
      { title: "Solo Project 2026", forces: "Cello", works: ["Saariaho — Sept Papillons", "Debussy — Cello Sonata", "Brahms — Cello Sonata in F major", "J.S. Bach — Cello Suite No. 5 in C minor"] },
      { title: "Chamber Music Project 2026", forces: "Chamber music", works: ["Barrière — Sonata for Two Cellos", "Ravel — Sonata for Violin and Cello", "Montgomery — Duo for Violin and Cello", "Zemlinsky — Clarinet Trio"] },
      { title: "Solo Project 2025", forces: "Cello and piano", works: ["Shostakovich — Sonata for Cello and Piano in D minor", "Beethoven — Sonata for Cello and Piano No. 5 in D major", "Huang Ruo — Four Fragments", "J.S. Bach — Cello Suite No. 6 in D major"] },
      { title: "Solo Project 2024", forces: "Cello and piano", works: ["William Grant Still — Summerland", "J.S. Bach — Cello Suite No. 2 in D minor, BWV 1008", "Schubert — Arpeggione Sonata"] }
    ],
    media: [
      { group: "Latest", title: "Haydn — Cello Concerto No. 2 in D major, I. Allegro moderato", url: "https://youtu.be/dgbv2oklkV4" },
      { group: "Latest", title: "Beethoven — String Quartet Op. 18 No. 6, I. Allegro con brio", url: "https://youtu.be/3IWQOYWO3xI" },
      { group: "Westside Chamber Players", title: "Schumann — Cello Concerto, Op. 129", url: "https://youtu.be/NbBFrJMNOZg" },
      { group: "Westside Chamber Players", title: "Nina Shekhar — Three Fridas (2015)", url: "https://youtu.be/AIL3FY_srHU" },
      { group: "Solo Project 2026", title: "Saariaho — Sept Papillons", url: "https://youtu.be/8GbQsMAcGyA" },
      { group: "Solo Project 2026", title: "Debussy — Cello Sonata", url: "https://youtu.be/hD1JsU36gFs" },
      { group: "Solo Project 2026", title: "Brahms — Cello Sonata in F major", url: "https://youtu.be/Z5r_aZgdTVo" },
      { group: "Solo Project 2026", title: "J.S. Bach — Cello Suite No. 5 in C minor", url: "https://youtu.be/K7sEJGBvjDI" },
      { group: "Chamber Music Project 2026", title: "Barrière — Sonata for Two Cellos", url: "https://youtu.be/IVtksepYVaI" },
      { group: "Chamber Music Project 2026", title: "Ravel — Sonata for Violin and Cello", url: "https://youtu.be/bllZXeMwP2g" },
      { group: "Chamber Music Project 2026", title: "Montgomery — Duo for Violin and Cello", url: "https://youtu.be/Ua4TvQCKxC4" },
      { group: "Chamber Music Project 2026", title: "Zemlinsky — Clarinet Trio", url: "https://youtu.be/her5FOe1nnY" },
      { group: "Solo Project 2025", title: "Shostakovich — Sonata for Cello and Piano in D minor", url: "https://youtu.be/KvgQOZ4rZ88" },
      { group: "Solo Project 2025", title: "Beethoven — Sonata for Cello and Piano No. 5 in D major", url: "https://youtu.be/PtWN4ZN1JuE" },
      { group: "Solo Project 2025", title: "Huang Ruo — Four Fragments", url: "https://youtu.be/uPDFUSVAUzU" },
      { group: "Solo Project 2025", title: "J.S. Bach — Cello Suite No. 6 in D major", url: "https://youtu.be/6YBbeg2s-ng" },
      { group: "Solo Project 2024", title: "William Grant Still — Summerland", url: "https://youtu.be/1BXmavthDVs" },
      { group: "Solo Project 2024", title: "J.S. Bach — Cello Suite No. 2 in D minor, BWV 1008", url: "https://youtu.be/0ItjYhvdFQw" },
      { group: "Solo Project 2024", title: "Schubert — Arpeggione Sonata", url: "https://youtu.be/Q7_YVHSCi-4" },
      { group: "Chamber Music Project 2024", title: "Britten — String Quartet No. 1", url: "https://youtu.be/0Hz2CgWGYMU" },
      { group: "Bach Week 2024", title: "J.S. Bach — “Zerfließe, mein Herze”, St John Passion, BWV 245", url: "https://youtu.be/rp0oiz1aia8" },
      { group: "Bach Week 2024", title: "J.S. Bach — “Ich hatte viel Bekümmernis”, BWV 21", url: "https://youtu.be/MssXYWwoSWg" },
      { group: "Bach Week 2024", title: "J.S. Bach — “Ich will dir mein Herze schenken”, St Matthew Passion, BWV 244", url: "https://youtu.be/34d1uZIWctk" },
      { group: "Bach Week 2024", title: "J.S. Bach — “Christe eleison”, Mass in B minor, BWV 232", url: "https://youtu.be/jRIQ2kD1dvs" }
    ],
    listen: [],               // optional: one self-hosted MP3 she's proud of (used by the resonance / lamina players)
    venues: [],
    riderLink: ""
  },

  events: [],                 // TODO: upcoming concerts (date, time, city, venue, title, with, works, link)

  recordings: [],

  repertoire: [],

  press: {
    quotes: [],
    photos: [
      { src: "assets/wangshu-xiang-studio-landscape.jpg", credit: "", alt: "Wangshu Xiang with her cello, studio portrait" },
      { src: "assets/wangshu-xiang-studio-portrait.jpg", credit: "", alt: "Wangshu Xiang holding her cello, studio portrait" },
      { src: "assets/wangshu-xiang-with-orchestra.jpg", credit: "", alt: "Wangshu Xiang performing with an orchestra", focus: "23% 57%" },
      { src: "assets/wangshu-xiang-orchestra.jpg", credit: "", alt: "Wangshu Xiang performing with an orchestra", focus: "45% 35%" },
      { src: "assets/wangshu-xiang-on-stage-1.jpg", credit: "", alt: "Wangshu Xiang performing with an orchestra", focus: "50% 21%" },
      { src: "assets/wangshu-xiang-rooftop.jpg", credit: "", alt: "Wangshu Xiang with her cello on a New York rooftop" }
    ],
    photoGrid: false,         // no photo grid on Biography; presenters get all photos in one ZIP below
    files: [ { label: "Press photos (high resolution, ZIP)", file: "assets/wangshu-xiang-press-photos.zip" } ],
    kit: ""
  },

  testimonials: [],

  /* ---- ABOUT (her own text) ----------------------------------------- */
  about: {
    intro: "",                // optional: 1–2 sentences for the home page (default: first two sentences of the short bio)
    bio: "Wangshu Xiang is a New York City-based cellist whose career spans solo, chamber, and orchestral performance. As a soloist, she has performed Schumann's Cello Concerto with the Westside Chamber Players, and as an orchestral musician, has appeared with the Princeton Symphony Orchestra, New Manhattan Sinfonietta, and Pegasus the Orchestra.\n\nHer chamber music appearances include Music@Menlo, Taipei Music Festival, Strings Music Festival, and Colorado Music Festival. She has collaborated with distinguished musicians including Frank Huang, Misha Amory, and Thomas Mesa, and is the winner of the 2026 Lillian Fuchs Chamber Music Competition and the Gold Prize at the 17th Saint Paul String Quartet Competition.\n\nBeyond the concert stage, Wangshu is passionate about making music accessible to diverse communities. She is a Season Artist with Concerts for Compassion and has worked with Arts Ignite and the International Rescue Committee's Newcomer Youth Summer Academy, bringing music and educational activities to newly arrived refugee and immigrant youth.\n\nShe holds a Bachelor of Music from The Juilliard School and a Master of Music and Professional Performance Diploma from the Manhattan School of Music, where she is currently pursuing her Doctor of Musical Arts degree.",
    bioLong: "Wangshu Xiang is a New York City-based cellist whose musical career spans solo, chamber, and orchestral performance. Born in Shenzhen, China, she began studying the cello at the age of eight, inspired by recordings of Jian Wang and Jacqueline du Pré. With a deep appreciation for the expressive possibilities of music and its ability to transcend cultural boundaries, she is passionate about creating meaningful musical experiences both on and beyond the concert stage.\n\nAs a soloist, Wangshu has performed Schumann's Cello Concerto with the Westside Chamber Players at the DiMenna Center in New York City. As an orchestral cellist, she has performed with the Princeton Symphony Orchestra, New Manhattan Sinfonietta, and Pegasus the Orchestra, and previously served as principal cellist of the Manhattan School of Music Symphony Orchestra. Her chamber music engagements include performances in the Princeton Symphony Orchestra Chamber Series and appearances at Music@Menlo, Taipei Music Festival, Strings Music Festival, and Colorado Music Festival. She has collaborated with distinguished musicians including violinist Frank Huang, violist Misha Amory, and cellist Thomas Mesa. She was named the winner of the Lillian Fuchs Chamber Music Competition in 2026 and won the Gold Prize at the 17th Saint Paul String Quartet Competition in 2022.\n\nA dedicated advocate for bringing music into communities beyond the concert hall, Wangshu is a Season Artist with Concerts for Compassion (CFC), a New York City-based nonprofit that uses music and education to foster cross-cultural connections and support displaced communities. Through CFC, she has taught and performed for newly arrived refugees and local communities, creating opportunities for people of diverse backgrounds to connect through music. She has also presented music and led educational activities in community engagement initiatives through The Juilliard School and the Manhattan School of Music, including the Young People's Concert Series Tour, \"Music & Storytelling,\" at New York City public schools. Alongside her performing career, she maintains a private cello studio, teaches at Opus One Music, and serves as a guest lecturer for DOROT University Without Walls.\n\nWangshu holds a Bachelor of Music from The Juilliard School, where she studied with Timothy Eddy, and a Master of Music and Professional Performance Diploma from the Manhattan School of Music, where she studied with Julia Lichten. She is currently pursuing her Doctor of Musical Arts degree at the Manhattan School of Music with Thomas Mesa and Qiang Tu. Her other former teachers include Allison Eldredge and Zhang Yihao.",
    bioUpdated: "2026-12",
    photo: "assets/wangshu-xiang-studio-portrait.jpg",
    photoAlt: "Wangshu Xiang holding her cello",
    photoCredit: "",          // TODO
    downloads: [],            // bio PDFs (short / long) go here
    credentials: [
      { heading: "Education", items: [
        "Doctor of Musical Arts, cello performance — Manhattan School of Music (in progress)",
        "Professional Performance Diploma — Manhattan School of Music, 2025",
        "Master of Music — Manhattan School of Music, 2023",
        "Bachelor of Music — The Juilliard School, 2021" ] },
      { heading: "Orchestra", items: [
        "Princeton Symphony Orchestra (substitute), 2026",
        "Pegasus the Orchestra (substitute), 2026",
        "New Manhattan Sinfonietta, 2026",
        "Principal cello, MSM Symphony Orchestra, 2025",
        "Taipei Music Academy Festival Orchestra, 2024",
        "Colorado Music Festival Orchestra, 2023" ] },
      { heading: "Chamber music", items: [
        "Season Artist, Concerts for Compassion, 2026–27",
        "Princeton Symphony Orchestra Chamber Series at Trinity, 2024",
        "Marian String Quartet, 2021–23",
        "Strings Music Festival · Colorado Music Festival (fellowship)" ] },
      { heading: "Awards", items: [
        "Winner, Lillian Fuchs Chamber Music Competition, 2026",
        "Gold Prize, 17th Saint Paul String Quartet Competition, 2022",
        "Fellowship, Green Mountain Chamber Music Festival, 2024" ] }
    ],
    resume: ""
  },

  /* ---- TEACHING ------------------------------------------ */
  teaching: {
    intro: "Alongside her performing career, Wangshu maintains a private cello studio in New York, teaches at Opus One Music, and lectures for DOROT University Without Walls.",
    offers: [
      { name: "Private cello studio", format: "New York" },
      { name: "Opus One Music", who: "Cello faculty", format: "New York" },
      { name: "DOROT University Without Walls", who: "Guest lecturer", format: "“Faust in Music” (2026) · “History of the Cello” (2027)" },
      { name: "Community programs", who: "Concerts for Compassion · Arts Ignite · IRC Newcomer Youth Summer Academy", format: "Music & Storytelling, NYC public schools" }
    ],
    trialNote: "",
    approach: [],
    faq: []
  },

  /* ---- CONTACT ------------------------------------------------------ */
  contact: {
    email: "xwscello@gmail.com",
    phone: "",
    responseTime: "",
    management: [],
    pressEmail: "",
    formEndpoint: "https://formsubmit.co/xwscello@gmail.com",   // messages go to her email; the first one asks her to click Activate
    social: [
      { label: "Instagram", url: "https://www.instagram.com/wangshuxx/" },
      { label: "YouTube", url: "https://www.youtube.com/@wangshuxiang" }
    ]
  }
};
