/* Public website copy — English. Same structure as content/ru.js. */
window.SITE = {
  nav: { project: "Project", about: "About us", news: "News", gallery: "Gallery", contacts: "Contacts", login: "Log in", start: "Start for free", menu: "Menu" },
  foot: { about: "We help school and university students in Kazakhstan choose a profession thoughtfully, before they apply.", site: "Website", docs: "Documents", offer: "Public offer", privacy: "Privacy policy" },

  home: {
    newsEyebrow: "News", newsTitle: "What's new", allNews: "All news →"
  },

  about: {
    meta: "About us — BolashaqMaman", eyebrow: "About us", h1: "The BolashaqMaman team",
    lead: "We are students from Kazakhstan. We are building a service that brings everything you need to choose a profession into one place, in plain language.",
    teamTitle: "Who builds the project",
    team: [
      { name: "Abay", role: "Product", text: "Decides which features users need and is responsible for how the service grows.", tg: "abay_yy" },
      { name: "Bauyrzhan", role: "Marketing", text: "Tells people about the project, talks to users and handles requests.", tg: "Bauka_33" },
      { name: "Arnur", role: "Development", text: "Responsible for the website: tests, personal account, database and analytics.", tg: "Kaaray05" }
    ],
    valuesTitle: "What we believe in",
    values: [["Honesty", "We show the downsides of professions, not only the upsides."], ["Access", "The tests and the catalogue are free for everyone, in three languages."], ["Proven methods", "We use Holland's model and the Big Five instead of random questions."]],
    missionTitle: "Our mission", mission: "Every school student in Kazakhstan should choose a profession thoughtfully, before applying and not after.",
    write: "Write to us →"
  },

  project: {
    meta: "About the project — BolashaqMaman", eyebrow: "About the project", h1: "Business idea, video and presentation",
    lead: "BolashaqMaman is a career guidance service with the whole journey in one place: understand yourself, choose a profession, learn how to get in.",
    toc: ["Business idea", "Video", "Presentation"],
    ideaTitle: "Business idea",
    idea: [
      ["Problem", "School students pick UNT subjects and a degree by guessing. Tests, scores, salaries and job descriptions are scattered across different websites."],
      ["Solution", "Two tests based on established research, a catalogue of 100 professions, 32 universities and 12 countries in one service, in three languages."],
      ["Customers", "School students in grades 9–12, their parents, university students and graduates."],
      ["Value", "A thoughtful choice in one evening instead of months of doubt and searching."],
      ["Revenue", "Career Pack 9,900 ₸, mentor session 4,990 ₸, support with applying abroad 29,900 ₸."],
      ["Channels", "Schools and class hours, parent chats, Instagram and TikTok, word of mouth."],
      ["Advantage", "Data for Kazakhstan, a specialist's \"day in the life\" and honest downsides for every profession."],
      ["Costs", "Hosting is free. The main costs are consultants' and mentors' time, and promotion."]
    ],
    videoTitle: "Video", videoText: "A short demo, from the home page to comparing professions and the profile. No sound, with captions.",
    deckTitle: "Presentation", deckText: "Use the buttons or the arrow keys on your keyboard.", download: "Download PDF", full: "Full screen", prev: "Back", next: "Next"
  },

  deck: [
    { kind: "cover", title: "BolashaqMaman", sub: "Choose a profession before you apply, not after", note: "bolashaqmaman.pages.dev" },
    { kind: "list", title: "Professions are often chosen blindly", items: ["UNT subjects have to be picked before you know who you want to become", "Tests, scores, salaries and job descriptions sit on different websites", "People notice the mistake at university, when changing course is costly"] },
    { kind: "cols", title: "The whole journey in one service", items: [["Understand yourself", "Personality and career tests in 7 minutes"], ["Choose a profession", "100 professions, match percentage, comparison"], ["Get in", "UNT subjects, 32 universities, 12 countries, scholarships"]] },
    { kind: "cols", title: "A distinct value for each segment", items: [["School students", "Find out who to become and pick UNT subjects"], ["Parents", "Get an admission plan and a specialist's advice"], ["University students", "Check their choice and find a master's"]] },
    { kind: "nums", title: "What already works", items: [["100", "professions with a \"day in the life\""], ["32", "universities in Kazakhstan"], ["12", "countries to study in"], ["3", "languages: Kazakh, Russian, English"]] },
    { kind: "list", title: "The tests rest on well-known methods", items: ["Interests: J. Holland's model (RIASEC), 15 situations", "Character: the Big Five, adapted from TIPI (Gosling et al., 2003)", "The result is a guide to which fields to explore first, not a diagnosis"] },
    { kind: "nums", title: "Tests are free, personal services bring revenue", items: [["0 ₸", "tests, catalogue, universities"], ["4,990 ₸", "mentor session"], ["9,900 ₸", "Career Pack"], ["29,900 ₸", "applying abroad"]] },
    { kind: "list", title: "We make decisions from data", items: ["Funnel: sign-up → profession → comparison → request", "User activity is visible in the admin panel and a Google Sheet", "Visits and sign-ups are counted separately for each landing page"] },
    { kind: "cols", title: "What's next", items: [["Content", "\"1 Day Vlog\" videos with specialists"], ["Partners", "Schools, universities and a network of mentors"], ["Business", "Registering a company and taking payments through it"]] },
    { kind: "cover", title: "Helping you choose a profession in time", sub: "Abay — product · Bauyrzhan — marketing · Arnur — development", note: "+7 705 365 28 07 · Telegram @Bauka_33" }
  ],

  news: {
    meta: "Project blog — BolashaqMaman", eyebrow: "News · traction blog", h1: "How BolashaqMaman is growing",
    lead: "What we launch and what it adds up to in numbers. The data comes from our own site analytics.",
    more: "Open →",
    kpiTitle: "Totals as of 18 December 2026",
    kpi: [["105", "visitors"], ["18", "sign-ups"], ["8", "finished the personality test"], ["2", "service requests"]],
    kpiNote: "Admins are not counted. Sign-ups include the team's own accounts that we used to test the site.",
    items: [
      { date: "2026-12-18", tag: "Traction", title: "First 10 days: 105 visitors and 18 sign-ups", text: "One in six visitors creates an account. Of the 11 people who started the personality test, 8 finished it, and 7 completed the career test. The first 2 requests came in: for a Career Pack and a mentor session. Next we want more people to finish both tests.", link: "/project", stats: [["17%", "of visitors sign up"], ["73%", "finish the personality test"], ["2", "requests"]] },
      { date: "2026-12-17", tag: "Website", title: "Project sections and bug fixes", text: "We added About us, a Project page with a video and a presentation, a gallery and contacts with a map. We also fixed what early users complained about: a test answer is now picked with the first tap.", link: "/about", stats: [["16", "visitors in a day"], ["6", "sign-ups in a day"]] },
      { date: "2026-12-15", tag: "Traction", title: "People save professions to favourites", text: "In the first days, 6 people starred 10 professions. Data Scientist is opened most often: 9 views. People clearly want a list for later, so it stays.", link: "/app#/favorites", stats: [["47", "profession views"], ["10", "professions in favourites"]] },
      { date: "2026-12-14", tag: "Service", title: "The website now speaks three languages", text: "The interface, tests, 100 professions and 32 universities are available in Kazakh, Russian and English. Kazakh was chosen most often, 30 times, which shows the language was needed.", link: "/", stats: [["30", "switches to Kazakh"], ["24", "to English"]] },
      { date: "2026-12-14", tag: "Service", title: "Personal account is here", text: "Test results and favourite professions are saved in your account and open on any device. Your requests are shown in the profile too.", link: "/app#/profile", stats: [["7", "sign-ups on 14–15 December"]] },
      { date: "2026-12-12", tag: "Traction", title: "Sign-up and our busiest day", text: "We launched accounts and analytics for the team. That day 34 people visited the site and 5 of them signed up. We also added a side-by-side comparison of up to three professions.", link: "/app#/compare", stats: [["34", "visitors in a day"], ["5", "first sign-ups"]] },
      { date: "2026-12-09", tag: "Launch", title: "We launched the new BolashaqMaman", text: "Two tests, 100 professions with a day in the life, universities in Kazakhstan with UNT scores and studying abroad. On day one, 13 people opened the site and the first request arrived.", link: "/project", stats: [["13", "visitors on day one"], ["1", "request"]] }
    ]
  },

  gallery: {
    meta: "Gallery — BolashaqMaman", eyebrow: "Gallery", h1: "The service in pictures", lead: "Real screens from the website. Click a picture to enlarge it.",
    close: "Close", prev: "Previous", next: "Next",
    items: [["home", "App home page"], ["test", "A career test question"], ["results", "Results: interests and character"], ["professions", "Profession catalogue"], ["profession", "Profession page"], ["day", "A day in a specialist's life"], ["study", "Where to study: universities and UNT scores"], ["compare", "Comparing professions"], ["profile", "Personal account"]]
  },

  contacts: {
    meta: "Contacts — BolashaqMaman", eyebrow: "Contacts", h1: "Get in touch", lead: "Message us in a messenger for the fastest answer. We reply within a day.",
    phone: "Phone", whatsapp: "WhatsApp", telegram: "Telegram", team: "Team", place: "Where we are",
    address: "59 Tole Bi Street, Almaty", placeName: "Kazakh-British Technical University (KBTU)", placeNote: "This is where we study. Please arrange a meeting in advance; consultations are held online.",
    write: "Message", call: "Call", openMap: "Open map →", mapTitle: "Map: KBTU, Almaty"
  }
};
