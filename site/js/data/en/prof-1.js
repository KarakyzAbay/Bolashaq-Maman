window.PROF = (window.PROF || []).concat([
  {
    id: "frontend-developer",
    name: "Frontend Developer",
    cat: "it",
    riasec: "IAC",
    emoji: "💻",
    tagline: "Builds the websites and apps you see and tap every day",
    about: "A frontend developer turns a designer's mockup into a living interface: buttons, forms, animations, user dashboards. They make sure a site loads fast, is easy to use and works the same on a phone and a laptop. In Kazakhstan these specialists are needed in banks and fintech (Kaspi.kz, Halyk, Freedom), marketplaces, e-gov projects, IT outsourcing and Astana Hub startups. Many work remotely for companies abroad.",
    day: [
      ["09:30", "You open Jira and Slack to see which tasks are on you and what broke overnight"],
      ["10:00", "A 15-minute daily stand-up: you tell the team what you did yesterday and what's blocking you"],
      ["11:00", "You build a new payment page from a Figma mockup using React and TypeScript"],
      ["14:00", "You connect the page to the API the backend dev made and hunt down errors in the browser console"],
      ["16:00", "Code review: a colleague left 12 comments, so you fix things and argue about variable names"],
      ["18:00", "You check how everything looks on an iPhone SE and an old Android, then pass the task to a tester"]
    ],
    tasks: [
      "Build screens from mockups and get the spacing pixel-perfect",
      "Fix bugs that show up in only one browser",
      "Write components and reuse them across the whole project",
      "Speed up page loading",
      "Update libraries and figure out why everything broke after the update"
    ],
    skills: {
      hard: ["HTML, CSS, JavaScript", "React or Vue + TypeScript", "Git and working with APIs", "Responsive layout and Figma"],
      soft: ["Attention to detail", "Ability to reach agreement with designers", "Patience when hunting bugs"]
    },
    pros: [
      "You see the result right away — and can show it to friends",
      "You can work remotely, including for clients abroad",
      "Easy to get started: you can learn for free from online resources"
    ],
    cons: [
      "Technology changes very fast — you'll be learning forever",
      "Lots of competition among juniors",
      "A lot of sitting in front of a screen"
    ],
    salary: { junior: 350000, middle: 800000, senior: 1500000 },
    demand: 3,
    ent: ["Mathematics", "Computer Science"],
    years: 4,
    study: "Bachelor's in Software Engineering, 4 years · also doable through college or courses + a portfolio on GitHub",
    career: ["Intern / Junior — 0–1 year", "Middle — 2–4 years", "Senior — 5+ years", "Team lead or architect — 7+ years"],
    tryNow: "In one evening, make a one-page site about yourself: HTML + CSS with a free freeCodeCamp lesson, and publish it for free on GitHub Pages",
    fact: "The world's first website went live in 1991 — and you can still visit it at info.cern.ch",
    unis: ["kbtu", "aitu", "iitu", "sdu", "enu"]
  },
  {
    id: "backend-developer",
    name: "Backend Developer",
    cat: "it",
    riasec: "ICR",
    emoji: "⚙️",
    tagline: "Builds the invisible brain of apps: servers, databases and logic",
    about: "A backend developer writes what runs “under the hood”: storing user data, processing payments, sending notifications and protecting the system from failures. When you send money in a banking app, it's their code that checks the balance and deducts the amount. In Kazakhstan backend devs are needed in banks and fintech, telecom operators (Beeline, Kcell), marketplaces, logistics, government digitalization and IT outsourcing. It's one of the best-paid IT jobs.",
    day: [
      ["09:30", "You check load charts in Grafana: there was a spike in errors overnight and you need to find out why"],
      ["10:00", "Daily stand-up with the team; you agree with the frontend dev on the response format for a new API"],
      ["11:00", "You write a cashback service in Go and cover it with tests"],
      ["13:30", "You optimize a slow SQL query that was hogging the database for 8 seconds"],
      ["15:30", "Code review for two colleagues and a whiteboard discussion of a new feature's architecture"],
      ["17:30", "You roll out changes to the test server via CI/CD and keep an eye on the logs"]
    ],
    tasks: [
      "Design and build APIs for the mobile app and website",
      "Dig through logs to see why some customers' payments failed",
      "Write database migrations and make sure nothing gets lost",
      "Cover code with automated tests",
      "Write API documentation, which nobody likes writing"
    ],
    skills: {
      hard: ["Python, Go, Java or C#", "SQL and PostgreSQL", "Docker and Linux", "REST APIs, message queues (Kafka, RabbitMQ)"],
      soft: ["Systems thinking", "Responsibility — your code touches other people's money", "Ability to explain complex things simply"]
    },
    pros: [
      "High salaries and demand even in a crisis",
      "Interesting engineering challenges around scale and speed",
      "Skills that fit any industry — from banking to games"
    ],
    cons: [
      "Mistakes are costly — you may get woken up at night if a server goes down",
      "The results aren't as visible as in frontend",
      "Lots of theory: algorithms, networks, databases"
    ],
    salary: { junior: 400000, middle: 900000, senior: 1700000 },
    demand: 3,
    ent: ["Mathematics", "Computer Science"],
    years: 4,
    study: "Bachelor's in Information Systems or Computer Science, 4 years · courses are an option, but a strong grounding in algorithms is a must",
    career: ["Intern / Junior — 0–1 year", "Middle — 2–4 years", "Senior — 5+ years", "Tech Lead / architect — 7+ years"],
    tryNow: "Install Python and, in one evening, write a simple Telegram bot that responds to commands — any free YouTube guide will do",
    fact: "Big banks' services handle thousands of requests per second, and every extra millisecond of delay shows up on the charts",
    unis: ["kbtu", "nu", "aitu", "iitu", "sdu"]
  },
  {
    id: "mobile-developer",
    name: "Mobile Developer",
    cat: "it",
    riasec: "IAR",
    emoji: "📱",
    tagline: "Creates the apps that live in your pocket",
    about: "A mobile developer builds apps for iPhone and Android: from banking and taxi apps to games and fitness trackers. They take phone specifics into account — a small screen, battery, camera, geolocation, push notifications. In Kazakhstan mobile devs are sought by banks and fintech, delivery and taxi services, telecom operators, retail and startups. Kazakh banking apps are considered some of the most advanced in the world, so experience here is valued.",
    day: [
      ["09:30", "You read App Store reviews: users complain that the profile screen crashes"],
      ["10:00", "Daily stand-up: iOS, Android, backend and the designer discuss the release"],
      ["11:00", "You write a new screen with a map and geolocation in Kotlin"],
      ["14:00", "You track down a crash with Firebase Crashlytics — it only happens on Samsung"],
      ["16:00", "You test the app on five real phones with different OS versions"],
      ["17:30", "You prepare a build and submit it for review on Google Play"]
    ],
    tasks: [
      "Build app screens from mockups",
      "Fix crashes on different phone models",
      "Hook up payments, maps, the camera and notifications",
      "Prepare releases and pass App Store and Google Play review",
      "Support old OS versions that someone out there still uses"
    ],
    skills: {
      hard: ["Swift (iOS) or Kotlin (Android)", "Flutter or React Native", "Working with REST APIs", "Git and Xcode / Android Studio"],
      soft: ["Care for user experience", "Perseverance", "Teamwork"]
    },
    pros: [
      "Millions of people could download your app",
      "High demand and good salaries",
      "Creative work where design meets code"
    ],
    cons: [
      "iOS development needs a Mac — expensive when you're starting out",
      "App stores can reject a release over a tiny detail",
      "A zoo of devices: it works on one phone but not on another"
    ],
    salary: { junior: 350000, middle: 850000, senior: 1600000 },
    demand: 3,
    ent: ["Mathematics", "Computer Science"],
    years: 4,
    study: "Bachelor's in IT, 4 years · many get in through courses and their own apps in a portfolio",
    career: ["Junior — 0–1 year", "Middle — 2–4 years", "Senior — 5+ years", "Mobile team lead — 7+ years"],
    tryNow: "Open the free online builder FlutterFlow or DartPad and in one evening put together a to-do list app with an “add” button",
    fact: "The App Store opened in 2008 with only about 500 apps",
    unis: ["aitu", "iitu", "kbtu", "sdu", "enu"]
  },
  {
    id: "game-developer",
    name: "Game Developer",
    cat: "it",
    riasec: "AIR",
    emoji: "🎮",
    tagline: "Programs worlds that millions of people play in",
    about: "A game developer writes the code that makes a game work: character controls, physics, enemy AI, the interface and online play. They work alongside game designers, artists and sound designers. Game development in Kazakhstan is just growing: there are small studios in Almaty and Astana, mobile and casual games, Astana Hub residents, and many people work remotely for studios abroad. You need strong math and a love of games that goes beyond just playing them.",
    day: [
      ["10:00", "You launch yesterday's build and check whether the bug where you jump through a wall is fixed"],
      ["10:30", "Quick team call: the game designer brings a new mechanic — a double dash"],
      ["11:00", "You write the dash logic in C# in Unity and set up the animation"],
      ["14:00", "Playtest: the whole team plays for 30 minutes and writes down what's annoying"],
      ["15:30", "You optimize a scene — on weak phones the game runs at only 20 frames per second"],
      ["18:00", "You put together a new build and send it to the testers"]
    ],
    tasks: [
      "Program game mechanics and enemy behavior",
      "Fix bugs found by testers and players",
      "Optimize performance on weak devices",
      "Integrate graphics, sound and animations from the team",
      "Add analytics and ads to mobile games"
    ],
    skills: {
      hard: ["C# and Unity or C++ and Unreal Engine", "Vector math and physics", "Git", "Graphics optimization"],
      soft: ["Creativity", "Ability to take criticism at playtests", "Teamwork with artists"]
    },
    pros: [
      "You get to make what you love — games",
      "A mix of creativity and challenging programming",
      "You can make your own indie games and release them yourself"
    ],
    cons: [
      "Kazakhstan has few big studios — you often need to work remotely or relocate",
      "Crunch: overtime before a release",
      "Starting salaries are lower than in fintech"
    ],
    salary: { junior: 300000, middle: 700000, senior: 1400000 },
    demand: 2,
    ent: ["Mathematics", "Computer Science"],
    years: 4,
    study: "Bachelor's in Software Engineering or Computer Science, 4 years · what matters most is a portfolio of your own games",
    career: ["Junior / intern — 0–1 year", "Middle — 2–4 years", "Senior — 5+ years", "Lead programmer or your own indie project — 7+ years"],
    tryNow: "Download free Unity or open Scratch and in one evening make a simple game where a cube jumps over obstacles",
    fact: "Many famous games were made by teams of one to three people — Stardew Valley, for example, was made almost entirely by one developer",
    unis: ["aitu", "iitu", "kbtu", "nu", "kaznu"]
  },
  {
    id: "data-analyst",
    name: "Data Analyst",
    cat: "it",
    riasec: "ICE",
    emoji: "📊",
    tagline: "Finds answers in numbers that businesses use to make decisions",
    about: "A data analyst collects and studies data to answer business questions: why sales dropped, which ads work, what time customers order most. They build dashboards and reports that managers use to make decisions. In Kazakhstan analysts are hired by banks, marketplaces, retail (Magnum, Small), telecom, delivery services, government agencies and consulting firms. It's one of the clearest ways into IT for people who love math and logic.",
    day: [
      ["09:00", "You check the morning dashboard in Power BI: yesterday's sales fell 12% in one region"],
      ["10:00", "You write an SQL query to see whether it's delivery, prices or just a holiday"],
      ["12:00", "Call with the marketing team: they want to know whether an ad campaign paid off"],
      ["14:00", "You analyze an A/B test of a new app button in Python and check statistical significance"],
      ["16:00", "You clean messy data: duplicates, empty cells, dates in three different formats"],
      ["17:30", "You prepare a short presentation with conclusions for your manager"]
    ],
    tasks: [
      "Write SQL queries to databases",
      "Build and update dashboards and regular reports",
      "Clean data and check it for errors",
      "Calculate the results of experiments and A/B tests",
      "Answer urgent questions from management like “so how many do we have…”"
    ],
    skills: {
      hard: ["SQL", "Excel and Power BI or Tableau", "Python (pandas)", "Basic statistics"],
      soft: ["Curiosity and a habit of asking “why?”", "Ability to tell a story with numbers", "Critical thinking"]
    },
    pros: [
      "Needed in almost every industry — from banks to hospitals",
      "You influence the company's real decisions",
      "A good start in IT without heavy programming"
    ],
    cons: [
      "Lots of routine data cleaning",
      "Sometimes management doesn't like your conclusions",
      "Urgent reports that were due “yesterday”"
    ],
    salary: { junior: 300000, middle: 650000, senior: 1200000 },
    demand: 3,
    ent: ["Mathematics", "Computer Science"],
    years: 4,
    study: "Bachelor's in IT, mathematics, statistics or economics, 4 years · also doable through courses with SQL and projects",
    career: ["Junior analyst — 0–1 year", "Analyst — 2–3 years", "Senior analyst — 4+ years", "Head of analytics — 6+ years"],
    tryNow: "Download open data from data.egov.kz, load it into Google Sheets and build 2–3 charts with a note on what interesting things you noticed",
    fact: "Analysts themselves estimate that up to half their working time goes not into analysis but into preparing and cleaning data",
    unis: ["kbtu", "nu", "aitu", "narxoz", "kaznu"]
  },
  {
    id: "data-scientist",
    name: "Data Scientist",
    cat: "it",
    riasec: "IRC",
    emoji: "🔬",
    tagline: "Teaches computers to predict the future from data",
    about: "A data scientist builds mathematical models that predict things: whether a customer will repay a loan, what a shopper will buy, when equipment will break down. They combine statistics, programming and business understanding. In Kazakhstan these specialists are sought by banks (credit scoring and anti-fraud), telecom, retail, oil and gas and mining (predictive maintenance), and insurance companies. The job demands strong math, but it opens the door to the world of artificial intelligence.",
    day: [
      ["09:30", "You check how the credit scoring model performed overnight — accuracy dipped slightly"],
      ["10:30", "Meeting with risk managers: you discuss what new customer data could be used"],
      ["11:30", "In a Jupyter Notebook you build features from transaction history"],
      ["14:00", "You train several gradient boosting models and compare their metrics"],
      ["16:00", "You check that the model doesn't discriminate against any customer groups"],
      ["17:30", "You write a report with charts: why the new model beats the old one"]
    ],
    tasks: [
      "Prepare and clean data for training models",
      "Train and compare machine learning models",
      "Monitor the quality of models already running in production",
      "Explain to the business how a model works — without formulas",
      "Read research papers and try out new methods"
    ],
    skills: {
      hard: ["Python (pandas, scikit-learn)", "Mathematical statistics and probability theory", "SQL", "Machine learning (boosting, neural networks)"],
      soft: ["Research mindset", "Patience — 90% of experiments don't work", "Ability to explain complex things"]
    },
    pros: [
      "One of the best-paid jobs in IT",
      "Intellectually challenging and interesting problems",
      "A profession of the future — closely tied to AI"
    ],
    cons: [
      "Hard to get into: you need serious math",
      "Few junior openings — people usually come from analyst roles",
      "A model can take a long time to produce results"
    ],
    salary: { junior: 450000, middle: 1000000, senior: 1800000 },
    demand: 3,
    ent: ["Mathematics", "Computer Science"],
    years: 4,
    study: "Bachelor's in Applied Mathematics, Data Science or Computer Science, 4 years · a master's helps a lot",
    career: ["Junior DS / analyst — 0–1 year", "Data Scientist — 2–4 years", "Senior DS — 5+ years", "Head of Data Science — 7+ years"],
    tryNow: "Sign up on Kaggle and take the free mini-course Intro to Machine Learning — in one evening you'll train your first model to predict house prices",
    fact: "The term “data scientist” in its current sense only became popular around 2008 — the profession is less than 20 years old",
    unis: ["nu", "kbtu", "aitu", "kaznu", "enu"]
  },
  {
    id: "ml-engineer",
    name: "ML / AI Engineer",
    cat: "it",
    riasec: "IRC",
    emoji: "🤖",
    tagline: "Builds artificial intelligence into real products",
    about: "An ML engineer takes machine learning models and neural networks and makes them run fast and reliably for millions of users: chatbots, face and document recognition, voice assistants, recommendations. They work where Data Science meets backend development. In Kazakhstan ML engineers are hired by banks and fintech, telecom, government digitalization projects, developers of Kazakh-language language models and Astana Hub startups. Demand is growing fast along with the generative AI boom.",
    day: [
      ["09:30", "You check monitoring: the support chatbot has started answering 300 ms slower"],
      ["10:00", "Daily stand-up with the ML and backend teams"],
      ["11:00", "You fine-tune a language model on support conversations in Kazakh and Russian"],
      ["14:00", "You package the model in Docker and set up the service on a GPU server"],
      ["16:00", "You test the bot with tricky questions — looking for places where it makes up answers"],
      ["17:30", "Call with the product manager: you decide whether to roll out the new version to 10% of users"]
    ],
    tasks: [
      "Deploy models to production and monitor their speed",
      "Fine-tune neural networks on company data",
      "Collect and label datasets",
      "Set up training pipelines and monitoring",
      "Optimize the cost of GPU servers"
    ],
    skills: {
      hard: ["Python and PyTorch", "Docker, Kubernetes, cloud", "Working with LLMs and vector databases", "Linear algebra and ML basics"],
      soft: ["Engineering precision", "Fast learning", "A critical eye for AI output"]
    },
    pros: [
      "The hottest area in IT right now",
      "Very high salaries, including for remote work",
      "You work with cutting-edge technology"
    ],
    cons: [
      "The field changes literally every month",
      "You need to know both math and software development",
      "Few junior positions — people usually come from backend or DS"
    ],
    salary: { junior: 500000, middle: 1100000, senior: 2000000 },
    demand: 3,
    ent: ["Mathematics", "Computer Science"],
    years: 4,
    study: "Bachelor's in Computer Science or Applied Mathematics, 4 years · ideally a master's or strong projects",
    career: ["Junior ML / backend developer — 0–1 year", "ML engineer — 2–4 years", "Senior ML engineer — 5+ years", "ML architect / Head of AI — 7+ years"],
    tryNow: "Open free Google Colab and follow a tutorial to train a neural network to recognize handwritten digits — it takes about an hour",
    fact: "The idea of an artificial neuron dates back to 1943 — long before personal computers existed",
    unis: ["nu", "aitu", "kbtu", "iitu", "kaznu"]
  },
  {
    id: "devops-engineer",
    name: "DevOps Engineer",
    cat: "it",
    riasec: "RIC",
    emoji: "🚀",
    tagline: "Makes sure apps ship fast and never go down",
    about: "A DevOps engineer builds a “conveyor belt” for programmers: automatic building, testing and deployment of code to servers. They make sure services can handle the load and recover quickly after failures. In Kazakhstan DevOps engineers are needed by banks, marketplaces, telecom, government services, cloud providers and IT outsourcing. It's a job for people who love figuring out how things work inside and automating the boring stuff.",
    day: [
      ["09:00", "You check alerts in Grafana and Prometheus — overnight a disk on one server hit 95%"],
      ["10:00", "Daily stand-up with the dev team: they need a new test environment"],
      ["11:00", "You write a Terraform configuration and spin up the environment in the cloud in 20 minutes"],
      ["13:30", "You fix a broken pipeline in GitLab CI — the developers can't ship a release"],
      ["15:30", "You set up autoscaling in Kubernetes ahead of a Black Friday sale"],
      ["17:30", "You write instructions for the on-call engineer on what to do if the database goes down"]
    ],
    tasks: [
      "Set up CI/CD pipelines",
      "Manage Kubernetes and cloud infrastructure",
      "Set up monitoring and alerts",
      "Be on call and bring crashed services back up",
      "Update servers and patch vulnerabilities"
    ],
    skills: {
      hard: ["Linux and Bash", "Docker and Kubernetes", "CI/CD (GitLab CI, GitHub Actions)", "Terraform, Ansible, cloud"],
      soft: ["Staying calm during outages", "Systems thinking", "A love of automation"]
    },
    pros: [
      "Very high demand and salaries",
      "You see the whole system at once",
      "You can work remotely"
    ],
    cons: [
      "Night shifts on call and phone calls during outages",
      "A huge number of tools you need to know",
      "When everything works, nobody notices your work"
    ],
    salary: { junior: 400000, middle: 950000, senior: 1800000 },
    demand: 3,
    ent: ["Mathematics", "Computer Science"],
    years: 4,
    study: "Bachelor's in IT or networking, 4 years · people often come from system administration or backend",
    career: ["Junior DevOps / sysadmin — 0–1 year", "DevOps engineer — 2–4 years", "Senior / SRE — 5+ years", "Head of Infrastructure — 7+ years"],
    tryNow: "Install free Docker Desktop and follow the official Get Started tutorial to run your first container with a web server",
    fact: "The word DevOps appeared in 2009, when the first DevOpsDays conference was held in Belgium",
    unis: ["aitu", "iitu", "kbtu", "aues", "enu"]
  },
  {
    id: "cybersecurity",
    name: "Cybersecurity Specialist",
    cat: "it",
    riasec: "IRC",
    emoji: "🛡️",
    tagline: "Protects people's data and money from hackers",
    about: "A cybersecurity specialist looks for vulnerabilities in systems before attackers do, fends off attacks and investigates incidents. Some work as “white hat hackers”, legally breaking into systems on request; others watch for threats in a monitoring center. In Kazakhstan these specialists are needed by banks, government agencies, telecom, oil and gas, national companies and incident response centers. The state is actively developing cybersecurity, so demand is high and steady.",
    day: [
      ["09:00", "You start your shift at the SOC and go through overnight alerts in the SIEM system"],
      ["10:30", "You investigate a suspicious login to an employee's account from another country"],
      ["12:00", "You block a phishing email campaign that hit the accounting department"],
      ["14:00", "You pentest a new web app: trying SQL injections and authorization bypasses"],
      ["16:00", "You write a report on the vulnerabilities found, with recommendations for the developers"],
      ["17:30", "You prepare a short training for staff: how to spot a phishing email"]
    ],
    tasks: [
      "Monitor security events and triage alerts",
      "Look for vulnerabilities and run penetration tests",
      "Investigate incidents and reconstruct how an attack happened",
      "Write security policies and check that they're followed",
      "Teach employees digital hygiene"
    ],
    skills: {
      hard: ["Networks and protocols (TCP/IP)", "Linux and Kali Linux", "SIEM, Wireshark, Burp Suite", "Python for scripting"],
      soft: ["Attentiveness and healthy suspicion", "Ethics", "Keeping a cool head during attacks"]
    },
    pros: [
      "Demand grows with every news story about a data leak",
      "A sense that you're really protecting people",
      "The work feels like a detective story and a puzzle"
    ],
    cons: [
      "Shift work at the SOC, sometimes night shifts",
      "Big responsibility when leaks happen",
      "You have to constantly keep up with new attacks"
    ],
    salary: { junior: 350000, middle: 800000, senior: 1600000 },
    demand: 3,
    ent: ["Mathematics", "Computer Science"],
    years: 4,
    study: "Bachelor's in Information Security Systems, 4 years · plus certifications and CTF competitions",
    career: ["SOC analyst L1 — 0–1 year", "Specialist / pentester — 2–4 years", "Senior / team lead — 5+ years", "CISO (chief information security officer) — 8+ years"],
    tryNow: "Sign up on the free platform TryHackMe or picoCTF and solve your first 3–5 beginner challenges",
    fact: "Most successful attacks start not with hacking code but with tricking a person — through a phishing email or a phone call",
    unis: ["aitu", "iitu", "enu", "kbtu", "kaznu"]
  },
  {
    id: "qa-engineer",
    name: "QA Engineer (Tester)",
    cat: "it",
    riasec: "CIR",
    emoji: "🐞",
    tagline: "Finds bugs in software before users do",
    about: "A QA engineer checks that an app works correctly: buttons respond, money is calculated right, nothing breaks when a user does something strange. Manual testers check by hand; automation engineers write code that does the testing. In Kazakhstan testers are hired by banks, marketplaces, IT outsourcing, government digitalization, telecom and game studios. It's one of the most accessible ways into IT for detail-oriented people.",
    day: [
      ["09:30", "You see which tasks the developers moved to “ready for testing”"],
      ["10:00", "Daily stand-up: you agree on what to test first"],
      ["10:30", "You test a new sign-up form: entering emoji, empty fields, a 50-digit phone number"],
      ["13:30", "You log three bugs in Jira with screenshots and steps to reproduce"],
      ["15:00", "You write an automated test in Python + Selenium for the payment flow"],
      ["17:00", "Regression before a release: you go through an 80-item checklist"]
    ],
    tasks: [
      "Write test cases and checklists",
      "Do manual and regression testing",
      "Describe bugs so a developer can understand them",
      "Write and maintain automated tests",
      "Test APIs with Postman"
    ],
    skills: {
      hard: ["Testing theory and test design", "Jira, Postman, browser DevTools", "Basic SQL", "Python or Java for automated tests"],
      soft: ["Attention to small details", "Diplomacy — reporting bugs without conflict", "Persistence"]
    },
    pros: [
      "A clear way into IT without heavy programming",
      "You can grow into automation, analytics or management",
      "Needed in every IT company"
    ],
    cons: [
      "Manual testing can be very monotonous",
      "If a bug slips through, you're the one held responsible",
      "Automation is gradually replacing manual testers"
    ],
    salary: { junior: 250000, middle: 550000, senior: 1100000 },
    demand: 2,
    ent: ["Mathematics", "Computer Science"],
    years: 4,
    study: "Bachelor's in IT, 4 years · many get in after 3–6 month courses, without a related degree",
    career: ["Junior QA — 0–1 year", "Middle QA / automation engineer — 2–4 years", "Senior QA — 5+ years", "QA Lead — 6+ years"],
    tryNow: "Pick any website you know, try to break its sign-up form with weird data and describe 3 problems you find using the template “steps — expected — actual”",
    fact: "The word “bug” for an error became famous after a real moth was found in a relay of the Mark II computer in 1947",
    unis: ["aitu", "iitu", "sdu", "enu"]
  },
  {
    id: "system-administrator",
    name: "System Administrator",
    cat: "it",
    riasec: "RCI",
    emoji: "🖧",
    tagline: "Keeps a whole company's computers, networks and servers running",
    about: "A system administrator makes sure a company's computers, internet, email, printers, servers and staff access all work. When the accountant's printer won't print or the office Wi-Fi goes down, they're the one people call. Sysadmins are needed almost everywhere in Kazakhstan: schools, hospitals, akimats, banks, factories, oil fields, retail chains and data centers. It's a reliable job that many use as a starting point for DevOps and cybersecurity.",
    day: [
      ["08:30", "You arrive before everyone else and check that servers and backups ran properly overnight"],
      ["09:30", "A new employee needs a laptop, email and access — you set it all up in an hour"],
      ["11:00", "You figure out why 1C is lagging in the accounting department"],
      ["13:30", "You replace a broken switch in the server room"],
      ["15:00", "You update antivirus and Windows on 40 computers via group policies"],
      ["17:00", "You log what was done in the ticket system and plan the replacement of an old server"]
    ],
    tasks: [
      "Handle staff tickets: “it doesn't work”, “it won't print”, “I forgot my password”",
      "Set up computers, networks, Wi-Fi and printers",
      "Manage servers, email and Active Directory",
      "Make backups and check that you can actually restore from them",
      "Purchase and keep track of equipment"
    ],
    skills: {
      hard: ["Windows Server and Active Directory", "Linux", "Networks: routers, switches, VPN", "Virtualization and backup"],
      soft: ["Patience with users", "Ability to explain without getting irritated", "Responsibility"]
    },
    pros: [
      "There's work in any city and any industry",
      "A good springboard into DevOps and cybersecurity",
      "You can start after college"
    ],
    cons: [
      "Lots of small, repetitive tickets",
      "Calls outside working hours if something breaks",
      "Salaries at small companies are modest"
    ],
    salary: { junior: 200000, middle: 400000, senior: 750000 },
    demand: 2,
    ent: ["Mathematics", "Computer Science"],
    years: 3,
    study: "College program in Computer Engineering and Software, 3 years, or a bachelor's in IT, 4 years · Cisco and Microsoft certifications are valued",
    career: ["Tech support specialist — 0–1 year", "System administrator — 1–3 years", "Lead sysadmin / network engineer — 4+ years", "Head of IT department — 6+ years"],
    tryNow: "Download free Cisco Packet Tracer, build a virtual network of two computers and a router, and get them to “ping” each other",
    fact: "Many countries celebrate System Administrator Appreciation Day on the last Friday of July",
    unis: ["aitu", "iitu", "aues", "enu", "ktu"]
  },
  {
    id: "product-manager",
    name: "Product Manager",
    cat: "it",
    riasec: "EIS",
    emoji: "🧭",
    tagline: "Decides what a product will be and why people need it",
    about: "A product manager makes sure an app or service solves users' real problems and makes money. They study customers, analyze data, decide which features to build first and lead a team of developers and designers toward the goal. In Kazakhstan product managers are hired by banks and fintech super apps, marketplaces, telecom, delivery services, edtech and startups. People usually come into the role with experience as an analyst, developer or marketer.",
    day: [
      ["09:30", "You check the metrics: yesterday the checkout conversion rate dropped by 3%"],
      ["10:00", "Daily stand-up with the dev team — you clear blockers"],
      ["11:00", "You interview two users: why do they abandon their carts?"],
      ["13:30", "You write a description of a new feature and go over mockups with the designer"],
      ["15:00", "Sprint planning: you negotiate with the team over what fits into two weeks"],
      ["17:00", "You show management the results of an experiment and defend the quarterly plan"]
    ],
    tasks: [
      "Study users and competitors",
      "Manage the backlog and prioritize tasks",
      "Write requirements for new features",
      "Track metrics and run A/B tests",
      "Align plans with management and other departments"
    ],
    skills: {
      hard: ["Product analytics and metrics", "Customer Development and interviews", "Jira, Figma, basic SQL", "Unit economics basics"],
      soft: ["Leadership without formal authority", "Ability to say “no”", "Empathy for users"]
    },
    pros: [
      "You shape a product that thousands of people use",
      "High salaries and fast career growth",
      "Different tasks every day"
    ],
    cons: [
      "You're responsible for results you can only influence through others",
      "A huge number of meetings",
      "Hard to land the job straight out of university"
    ],
    salary: { junior: 450000, middle: 900000, senior: 1700000 },
    demand: 3,
    ent: ["Mathematics", "Computer Science"],
    years: 4,
    study: "Bachelor's in IT Management, Information Systems or Economics, 4 years · then 1–3 years of experience in a related role",
    career: ["Junior / Associate PM — 0–2 years", "Product Manager — 2–4 years", "Senior PM — 5+ years", "Head of Product / CPO — 8+ years"],
    tryNow: "Pick an app you use every day, ask three friends what annoys them about it, and come up with one feature that solves the main problem",
    fact: "A role similar to product manager was described back in 1931 by a Procter & Gamble employee in a famous internal memo",
    unis: ["aitu", "kbtu", "nu", "almau", "kimep"]
  },
  {
    id: "business-analyst",
    name: "Business Analyst",
    cat: "it",
    riasec: "CIE",
    emoji: "📋",
    tagline: "Translates what the business wants into language programmers understand",
    about: "A business analyst figures out how a company's processes work and what needs to be automated, then writes up the requirements so developers understand the task exactly. They are the link between the client and the IT team. In Kazakhstan business analysts are hired by banks, insurance companies, 1C and SAP implementers, government digitalization, telecom, oil and gas and IT outsourcing. The job suits people who love order, logic and communication all at once.",
    day: [
      ["09:30", "You go through the developers' questions about yesterday's technical spec"],
      ["10:30", "Meeting with the lending department: you find out how they currently process applications by hand"],
      ["12:00", "You draw the process diagram in BPMN — it comes out to 23 steps and 4 unnecessary approvals"],
      ["14:00", "You write requirements and user stories in Confluence"],
      ["16:00", "You get the document approved by the lawyers and the security team"],
      ["17:30", "You accept a finished feature from the developers and check it does what was asked"]
    ],
    tasks: [
      "Interview clients and employees",
      "Map business processes in diagrams",
      "Write technical specs and requirements",
      "Get documents approved by different departments",
      "Accept finished work and take part in testing"
    ],
    skills: {
      hard: ["BPMN and UML", "Writing requirements and user stories", "SQL and Excel", "Confluence, Jira"],
      soft: ["Ability to ask the right questions", "Structured thinking", "Diplomacy"]
    },
    pros: [
      "You can get into IT without programming",
      "You understand how a business works from the inside",
      "In demand at large companies and in the public sector"
    ],
    cons: [
      "Tons of documents and approvals",
      "Clients often change requirements",
      "You get blamed “in the middle” when the team and the business misunderstand each other"
    ],
    salary: { junior: 300000, middle: 650000, senior: 1200000 },
    demand: 3,
    ent: ["Mathematics", "Computer Science"],
    years: 4,
    study: "Bachelor's in Information Systems, Economics or Management, 4 years · courses in systems analysis are useful",
    career: ["Junior analyst — 0–1 year", "Business analyst — 2–4 years", "Lead analyst — 5+ years", "Head of analytics / solution architect — 7+ years"],
    tryNow: "In free draw.io, draw a process diagram for “how to order food in the school cafeteria” and suggest where it could be automated",
    fact: "The BPMN notation for describing business processes became an international ISO standard in 2013",
    unis: ["narxoz", "kbtu", "aitu", "almau", "enu"]
  },
  {
    id: "civil-engineer",
    name: "Civil Engineer",
    cat: "eng",
    riasec: "RIC",
    emoji: "🏗️",
    tagline: "Turns drawings into buildings, bridges and roads that stand for decades",
    about: "A civil engineer designs and builds buildings and structures: residential complexes, schools, bridges, roads, industrial facilities. They calculate loads, check the quality of concrete and rebar, manage crews and make sure a building is safe. In Kazakhstan civil engineers are needed by developers (BI Group, Bazis-A and others), design institutes, road companies, industrial construction projects and akimats. Construction in Astana, Almaty and Shymkent is booming, so there's work.",
    day: [
      ["08:00", "Morning briefing on the construction site with the foremen: who's doing what today"],
      ["09:00", "You walk the site in a hard hat and check the rebar before a slab is poured"],
      ["11:00", "You accept a concrete delivery: checking the paperwork and taking samples for testing"],
      ["13:30", "In the site trailer you check drawings in AutoCAD and find a mismatch with the design"],
      ["15:00", "You call the designers and agree on a change"],
      ["17:00", "You fill in the work log and hidden-work certificates for technical supervision"]
    ],
    tasks: [
      "Control the quality of work on site",
      "Read and check design documentation",
      "Keep as-built documentation and logs",
      "Calculate material quantities and cost estimates",
      "Make sure safety rules are followed"
    ],
    skills: {
      hard: ["AutoCAD, Revit, LIRA-SAPR", "Kazakhstan building codes and regulations", "Strength of materials and structural analysis", "Cost estimating"],
      soft: ["Ability to lead a crew", "Responsibility", "Decisiveness"]
    },
    pros: [
      "Your work stays visible in the city for decades",
      "Steady demand in a country that builds a lot",
      "You can grow to chief engineer or start your own business"
    ],
    cons: [
      "Working outdoors in any weather — from summer heat to −30",
      "Irregular hours and deadlines",
      "High responsibility for people's safety"
    ],
    salary: { junior: 300000, middle: 550000, senior: 1000000 },
    demand: 3,
    ent: ["Mathematics", "Physics"],
    years: 4,
    study: "Bachelor's in Construction, 4 years · you can start at college and continue with an accelerated program",
    career: ["Site supervisor / technical department engineer — 0–2 years", "Foreman / structural engineer — 2–5 years", "Site manager — 5+ years", "Chief project engineer — 10+ years"],
    tryNow: "Build a 30 cm bridge out of spaghetti and modeling clay and test how much weight it can hold — try two different truss shapes",
    fact: "Concrete with additives can keep getting stronger for years — Roman concrete in some structures has lasted almost 2,000 years",
    unis: ["satbayev", "mok", "enu", "ktu", "auezov"]
  },
  {
    id: "architect",
    name: "Architect",
    cat: "eng",
    riasec: "AIR",
    emoji: "🏛️",
    tagline: "Imagines what the buildings and cities we live in will look like",
    about: "An architect designs buildings to be beautiful, comfortable, safe and a good fit for the city. They come up with the look, floor plans and spaces, then guide the project together with engineers all the way to construction. In Kazakhstan architects work at design bureaus and institutes, for developers, in akimat architecture departments, at interior design studios and in competitions. You need creative vision, knowledge of building codes and drawing skills.",
    day: [
      ["09:30", "You have a coffee and review yesterday's sketches of a residential complex facade"],
      ["10:30", "Meeting with the client: he wants more apartments per floor and panoramic windows"],
      ["12:00", "You rework the floor plans in Revit, checking daylight rules and fire exits"],
      ["14:30", "You discuss with the structural engineer where a column could be removed"],
      ["16:00", "You make a visualization in Lumion for the presentation"],
      ["18:00", "You prepare a set of drawings for approval by the architecture department"]
    ],
    tasks: [
      "Make sketches and building concepts",
      "Develop floor plans and drawings",
      "Coordinate the project with the client, engineers and government agencies",
      "Prepare visualizations and presentations",
      "Visit the construction site for design supervision"
    ],
    skills: {
      hard: ["Drawing and composition", "AutoCAD, Revit, ArchiCAD", "3ds Max, SketchUp, Lumion", "Building codes and structures"],
      soft: ["Creativity and spatial thinking", "Ability to defend your ideas", "Patience with revisions"]
    },
    pros: [
      "A creative job with real results in the city",
      "You can open your own bureau",
      "A blend of art and engineering"
    ],
    cons: [
      "Long studies and many sleepless nights over projects",
      "Clients often wreck the original idea",
      "Low starting salaries"
    ],
    salary: { junior: 250000, middle: 500000, senior: 1000000 },
    demand: 2,
    ent: ["Mathematics", "Creative exam"],
    years: 5,
    study: "Bachelor's in Architecture, usually 5 years · admission includes a creative exam in drawing and composition",
    career: ["Assistant architect — 0–2 years", "Architect — 2–5 years", "Lead architect / chief project architect — 6+ years", "Your own bureau or chief architect — 10+ years"],
    tryNow: "Draw a floor plan of your room by hand at 1:50 scale and figure out how to rearrange the furniture to free up space — then build it in free SketchUp Free",
    fact: "The master plan for the new part of Astana was designed by Japanese architect Kisho Kurokawa — he won an international competition in 1998",
    unis: ["mok", "satbayev", "enu", "nu"]
  },
  {
    id: "mechanical-engineer",
    name: "Mechanical Engineer",
    cat: "eng",
    riasec: "RIC",
    emoji: "🔧",
    tagline: "Designs and repairs machines — from pumps to giant mining dump trucks",
    about: "A mechanical engineer designs, maintains and repairs equipment: engines, pumps, compressors, machine tools, conveyors, heavy machinery. They make sure machines run without breakdowns and figure out how to make them more reliable and efficient. In Kazakhstan mechanical engineers are badly needed at mining and metallurgical plants, oil and gas fields, machine-building factories, on the railways, at airports and in the energy sector. It's a classic engineering job with steady demand.",
    day: [
      ["08:00", "Morning briefing in the workshop: one of the pumps stopped overnight and needs urgent attention"],
      ["08:30", "You go to the pump with the shift supervisor, listen to the vibration and find a worn bearing"],
      ["10:30", "You file a request for a spare part and update the repair schedule"],
      ["13:00", "In SolidWorks you rework the drawing of a mount that keeps breaking"],
      ["15:00", "You check the repair crew's work and sign off on it"],
      ["16:30", "You enter repair data into the tracking system and plan maintenance for next week"]
    ],
    tasks: [
      "Plan and oversee technical maintenance",
      "Diagnose equipment failures",
      "Create and read drawings of parts and assemblies",
      "Keep records of repairs and spare parts",
      "Work with equipment suppliers"
    ],
    skills: {
      hard: ["Engineering mechanics and strength of materials", "Reading and creating drawings", "SolidWorks, KOMPAS-3D or AutoCAD", "Equipment diagnostics"],
      soft: ["Practical ingenuity", "Responsibility for safety", "Ability to work with workers' crews"]
    },
    pros: [
      "Needed at almost any production site",
      "You work with your hands and your head at the same time",
      "Large plants and oil fields offer good salaries and benefits"
    ],
    cons: [
      "Noise, oil, dust and work in workshops",
      "Often rotational shifts or work in industrial towns",
      "Breakdowns can happen at any time"
    ],
    salary: { junior: 280000, middle: 500000, senior: 900000 },
    demand: 3,
    ent: ["Mathematics", "Physics"],
    years: 4,
    study: "Bachelor's in Mechanical Engineering or Transport and Transport Equipment, 4 years · possible after a college program in mechanics",
    career: ["Mechanical engineer / shift supervisor — 0–2 years", "Lead engineer — 3–5 years", "Chief mechanic of a workshop — 6+ years", "Chief mechanic of the plant — 10+ years"],
    tryNow: "Take apart and reassemble an old mechanical thing — a bicycle hub, a lock or an alarm clock — and draw a diagram of how it works",
    fact: "A single mining dump truck can carry more than 200 tonnes of rock at once — about the weight of 150 cars",
    unis: ["satbayev", "ktu", "nu", "kbtu", "auezov"]
  },
  {
    id: "electrical-engineer",
    name: "Electrical Power Engineer",
    cat: "eng",
    riasec: "RIC",
    emoji: "⚡",
    tagline: "Makes sure every home and every factory has power",
    about: "An electrical power engineer designs and maintains systems that generate, transmit and distribute electricity: power plants, substations, power lines, and the electrical networks of factories and buildings. They make sure electricity reaches consumers without outages or accidents. In Kazakhstan these engineers are needed at KEGOC, regional grid companies, combined heat and power plants and large thermal power stations, mining, metallurgy and oil and gas companies, and design institutes. The country's power sector is modernizing while many experienced specialists are retiring, so demand is steady.",
    day: [
      ["08:00", "You take over the shift at the substation: reading the log and checking instrument readings"],
      ["09:00", "Briefing: today there's a planned line shutdown to replace insulators"],
      ["10:00", "You issue a work permit and check that the crew follows safety rules"],
      ["13:00", "In the SCADA system you analyze why the protection on a feeder tripped yesterday"],
      ["15:00", "You recalculate loads to connect a new residential district"],
      ["17:00", "You prepare a weekly report on equipment performance"]
    ],
    tasks: [
      "Maintain and inspect electrical equipment",
      "Issue work permits and monitor safety",
      "Calculate grid loads and operating modes",
      "Analyze emergency shutdowns",
      "Keep technical documentation"
    ],
    skills: {
      hard: ["Electrical engineering and circuit theory", "Relay protection and automation", "Electrical installation rules", "AutoCAD Electrical, SCADA"],
      soft: ["Extreme attentiveness", "Discipline", "Staying calm in an emergency"]
    },
    pros: [
      "A profession that no industry can do without",
      "Stability and good benefits at large companies",
      "The growth of renewables opens up new directions"
    ],
    cons: [
      "Working with high voltage — a mistake can cost a life",
      "Shift work and emergency call-outs",
      "Lots of regulations and paperwork"
    ],
    salary: { junior: 280000, middle: 480000, senior: 850000 },
    demand: 3,
    ent: ["Mathematics", "Physics"],
    years: 4,
    study: "Bachelor's in Electrical Power Engineering, 4 years · also possible via an electrical college followed by university",
    career: ["Engineer / certified electrician — 0–2 years", "Power engineer — 2–5 years", "Head of a substation or service — 6+ years", "Chief power engineer of the company — 10+ years"],
    tryNow: "In the free online simulator Tinkercad Circuits, build a circuit with a battery, a bulb and a switch, then add a second bulb in series and in parallel — compare the brightness",
    fact: "Most of Kazakhstan's electricity is still produced at coal-fired power plants",
    unis: ["aues", "satbayev", "ktu", "enu", "katu"]
  },
  {
    id: "petroleum-engineer",
    name: "Petroleum Engineer",
    cat: "eng",
    riasec: "RIE",
    emoji: "🛢️",
    tagline: "Extracts oil and gas — the main treasure beneath Kazakhstan's soil",
    about: "A petroleum engineer works on drilling wells, production, transportation and processing of oil and gas. They calculate how to recover as much as possible from a reservoir safely and profitably, and monitor wells and equipment. In Kazakhstan it's one of the key industries: employers include KazMunayGas, Tengizchevroil, Karachaganak, NCOC (Kashagan), service companies and contractors in Atyrau, Aktau, Aktobe and Uralsk. The work is often on rotation, but salaries are among the highest for engineers.",
    day: [
      ["07:00", "Start of a 12-hour shift at the oil field — taking over the rotation and walking the well pad"],
      ["08:00", "Briefing: one well's flow rate has dropped and you need to find the cause"],
      ["10:00", "You study telemetry data and pressure charts in the software"],
      ["13:00", "You head out to the well with the workover crew and supervise the job"],
      ["16:00", "You discuss the drilling plan for a new well with the geologists"],
      ["18:00", "You fill in the daily production report and hand over the shift"]
    ],
    tasks: [
      "Monitor wells and equipment",
      "Analyze production and pressure data",
      "Plan repairs and well interventions",
      "Write daily reports and summaries",
      "Ensure industrial and environmental safety rules are followed"
    ],
    skills: {
      hard: ["Oil field development", "Drilling and production technology", "Reservoir simulation (Petrel, Eclipse)", "Technical English"],
      soft: ["Stamina", "Teamwork on rotation", "Discipline and following safety rules"]
    },
    pros: [
      "Some of the highest salaries among engineers in Kazakhstan",
      "Working at international companies with colleagues from abroad",
      "Good benefits and company-paid training"
    ],
    cons: [
      "Rotation: a month at the field, far from home",
      "Harsh climate — heat, wind and frost in the steppe",
      "The industry depends on oil prices and the energy transition"
    ],
    salary: { junior: 400000, middle: 800000, senior: 1600000 },
    demand: 2,
    ent: ["Mathematics", "Physics"],
    years: 4,
    study: "Bachelor's in Petroleum Engineering, 4 years · international companies value English and field internships",
    career: ["Trainee engineer / operator — 0–2 years", "Process engineer — 2–5 years", "Lead engineer / supervisor — 6+ years", "Chief engineer of the field — 10+ years"],
    tryNow: "Make a reservoir model: fill a bottle with sand, soak it with water and vegetable oil, and try to “extract” the oil through a straw — notice how hard it is to get the last drops",
    fact: "Kashagan in the Caspian Sea is one of the largest oil fields discovered anywhere in the world in recent decades",
    unis: ["kbtu", "satbayev", "aogu", "nu"]
  },
  {
    id: "mining-engineer",
    name: "Mining Engineer",
    cat: "eng",
    riasec: "RIC",
    emoji: "⛏️",
    tagline: "Mines the copper, coal, uranium and gold the country's economy is built on",
    about: "A mining engineer designs and organizes the extraction of minerals in open pits and underground mines: planning blasts, calculating the stability of pit walls, monitoring ventilation and miners' safety. Kazakhstan is a world leader in uranium mining and a major producer of copper, coal, iron ore and gold. Mining engineers are hired by Kazatomprom, Kazakhmys, Qarmet, ERG, Kazzinc, Polymetal and other companies in the Karaganda, Pavlodar, East Kazakhstan and Kostanay regions. The work is tough but very much in demand.",
    day: [
      ["07:30", "Shift assignment at the mining department: you distribute machinery and people across the pit sections"],
      ["08:30", "You drive around the pit in a pickup and check the condition of the walls and haul roads"],
      ["10:30", "You prepare the drill-and-blast plan for tomorrow's blast"],
      ["13:00", "In Micromine you update the 3D model of the pit with the surveyors' data"],
      ["15:00", "You run a safety briefing for the new shift"],
      ["17:00", "You total up the day's production and compare it with the plan"]
    ],
    tasks: [
      "Plan mining operations for the shift, month and year",
      "Draw up drill-and-blast designs",
      "Oversee safety in the pit or mine",
      "Work with 3D geological and mining models",
      "Track production and handle reporting"
    ],
    skills: {
      hard: ["Open-pit and underground mining technology", "Micromine, Datamine or Surpac", "Drilling and blasting", "Industrial safety"],
      soft: ["Decisiveness", "Leadership", "Stamina"]
    },
    pros: [
      "High demand — mining is one of the pillars of Kazakhstan's economy",
      "Good salaries, benefits and early retirement for some positions",
      "The scale of the work: giant machines and pits the size of a city"
    ],
    cons: [
      "Dangerous work and strict safety rules",
      "Working in single-industry towns or on rotation",
      "Dust, noise and shift work"
    ],
    salary: { junior: 350000, middle: 650000, senior: 1200000 },
    demand: 3,
    ent: ["Mathematics", "Physics"],
    years: 4,
    study: "Bachelor's in Mining, 4 years · many companies offer grants and internships to students",
    career: ["Mining foreman — 0–2 years", "Mine section engineer — 2–5 years", "Head of section / pit — 6+ years", "Chief engineer of the mine — 10+ years"],
    tryNow: "Find an open-pit mine in Kazakhstan on Google Earth — for example, Kokzhenkol or Zhezkazgan — and use the ruler tool to estimate its size and depth",
    fact: "Kazakhstan has been the world's largest uranium producer for many years",
    unis: ["satbayev", "ktu", "nu", "buketov"]
  },
  {
    id: "metallurgist",
    name: "Metallurgical Engineer",
    cat: "eng",
    riasec: "RIC",
    emoji: "🔥",
    tagline: "Turns ore into steel, copper and zinc at temperatures above 1,000 degrees",
    about: "A metallurgical engineer manages the processes of getting metals from ore and creating alloys with the right properties: smelting, refining, rolling, casting. They monitor temperature, chemical composition and product quality. Metallurgy is one of Kazakhstan's main industries: employers include Qarmet in Temirtau, ERG and the Kazakhstan Aluminium Smelter in Pavlodar, Kazzinc in Ust-Kamenogorsk, Kazakhmys in Balkhash and Zhezkazgan, and ferroalloy plants. It's a job for people who love chemistry, physics and large-scale production.",
    day: [
      ["08:00", "Taking over the shift in the smelting shop: you check the log and the furnace parameters"],
      ["09:00", "You check the lab's chemical analysis of yesterday's melt"],
      ["10:30", "You adjust the charge mix — the ore now contains more impurities"],
      ["13:00", "Meeting with process engineers: how to cut electricity use per tonne of metal"],
      ["15:00", "You walk the casting area in protective gear and check the quality of the ingots"],
      ["17:00", "You write the shift report and a defect report"]
    ],
    tasks: [
      "Monitor the smelting process",
      "Analyze the chemical composition of raw materials and metal",
      "Adjust furnace operating modes",
      "Investigate the causes of defects",
      "Keep process documentation"
    ],
    skills: {
      hard: ["Ferrous and non-ferrous metallurgy", "Materials science and heat treatment", "Chemical analysis and quality control", "Process modeling"],
      soft: ["Attentiveness", "Composure", "Teamwork"]
    },
    pros: [
      "Stable work at large town-forming enterprises",
      "Benefits for hazardous working conditions",
      "A clear career path within the plant"
    ],
    cons: [
      "Heat, fumes and noise in the shops",
      "Work mostly in industrial towns",
      "Shift work, including nights"
    ],
    salary: { junior: 280000, middle: 500000, senior: 900000 },
    demand: 2,
    ent: ["Mathematics", "Physics"],
    years: 4,
    study: "Bachelor's in Metallurgy, 4 years · companies often offer targeted grants and internships",
    career: ["Shift supervisor / process engineer — 0–2 years", "Senior process engineer — 3–5 years", "Head of a shop — 7+ years", "Chief metallurgist — 12+ years"],
    tryNow: "Watch a YouTube video about steelmaking in a converter, then test at home how a magnet attracts different coins and spoons — try to work out what they're made of",
    fact: "Steel is iron with a small amount of added carbon, usually less than 2%, but that small addition makes it much stronger than pure iron",
    unis: ["satbayev", "ktu", "kbtu", "auezov"]
  },
  {
    id: "chemical-technologist",
    name: "Chemical Process Engineer",
    cat: "eng",
    riasec: "IRC",
    emoji: "⚗️",
    tagline: "Turns raw materials into gasoline, plastics, fertilizers and medicines on an industrial scale",
    about: "A chemical process engineer designs and runs chemical processes in production: oil and gas refining, making polymers, fertilizers, household chemicals, building materials and medicines. They take a reaction from a lab flask to huge reactors and columns and make sure everything runs safely and economically. In Kazakhstan chemical engineers are needed at oil refineries in Atyrau, Pavlodar and Shymkent, gas chemical projects, fertilizer plants, pharmaceutical companies and quality control labs. The country's petrochemical industry is actively developing.",
    day: [
      ["08:00", "Taking over the shift in the control room: watching the temperature and pressure in the columns on screens"],
      ["09:00", "You get lab results — the gasoline's octane number is right at the limit"],
      ["10:30", "You adjust the unit's operating mode together with the operators"],
      ["13:00", "You calculate the daily material balance in Excel and Aspen HYSYS"],
      ["15:00", "You attend a safety meeting: reviewing a recent incident at a neighboring unit"],
      ["17:00", "You update the process manual and write a report"]
    ],
    tasks: [
      "Monitor process parameters",
      "Analyze lab sample results",
      "Calculate material and heat balances",
      "Write and update process manuals",
      "Look for ways to reduce raw material and energy use"
    ],
    skills: {
      hard: ["General, organic and physical chemistry", "Chemical engineering processes and equipment", "Aspen HYSYS or similar", "Industrial and environmental safety"],
      soft: ["Precision", "Analytical thinking", "Responsibility"]
    },
    pros: [
      "Chemistry is needed in dozens of industries — from oil to pharmaceuticals",
      "Good salaries at large plants",
      "You can go into research and development of new materials"
    ],
    cons: [
      "Working with hazardous substances",
      "Shift work at continuous-operation plants",
      "Plants are usually located in industrial towns"
    ],
    salary: { junior: 280000, middle: 520000, senior: 950000 },
    demand: 2,
    ent: ["Chemistry", "Physics"],
    years: 4,
    study: "Bachelor's in Chemical Technology of Organic / Inorganic Substances, 4 years · you can start at a chemistry college",
    career: ["Lab technician / process engineer — 0–2 years", "Unit process engineer — 2–5 years", "Head of a unit or shop — 6+ years", "Chief process engineer of the plant — 10+ years"],
    tryNow: "Try a safe experiment at home: grow crystals of salt or copper sulfate from a saturated solution and record how the growth rate depends on temperature",
    fact: "A modern refinery makes dozens of different products from one tonne of oil — from gasoline and kerosene to bitumen and raw material for plastics",
    unis: ["kbtu", "satbayev", "auezov", "aogu", "kaznu"]
  },
  {
    id: "robotics-engineer",
    name: "Robotics Engineer",
    cat: "eng",
    riasec: "RIA",
    emoji: "🦾",
    tagline: "Creates robots that work in factories, warehouses and hospitals",
    about: "A robotics engineer designs, programs and tunes robots: industrial robotic arms, warehouse robots, drones, medical and educational systems. They combine mechanics, electronics and programming into one whole. In Kazakhstan robotics engineers are needed at car plants and machine-building companies, in mining and metallurgy (automating dangerous operations), logistics centers, startups, and in education — there are robotics clubs in almost every city. The profession is new for the country and growing fast.",
    day: [
      ["09:00", "You check how the robotic welding section at the plant performed overnight"],
      ["10:00", "Team call: the robotic arm sometimes misses the part by 2 mm"],
      ["11:00", "You calibrate the machine vision camera and retrain the recognition algorithm"],
      ["13:30", "You write a Python program in ROS for a warehouse robot's new route"],
      ["15:30", "You test in the Gazebo simulator, then on the real robot behind a safety fence"],
      ["17:30", "You document the changes and train the operator on the new settings"]
    ],
    tasks: [
      "Program robot trajectories and logic",
      "Assemble and tune mechanics and electronics",
      "Calibrate sensors and machine vision systems",
      "Test robots in a simulator and in real life",
      "Train operators and write instructions"
    ],
    skills: {
      hard: ["Python and C++", "ROS (Robot Operating System)", "Electronics and microcontrollers", "3D modeling and kinematics"],
      soft: ["Inventiveness", "Patience when debugging", "Interdisciplinary thinking"]
    },
    pros: [
      "One of the most high-tech and exciting professions",
      "You see your code move real hardware",
      "Demand will grow along with automation"
    ],
    cons: [
      "The market in Kazakhstan is still small — fewer openings than in IT",
      "You need to understand three fields at once",
      "Expensive equipment — mistakes can hurt"
    ],
    salary: { junior: 300000, middle: 600000, senior: 1100000 },
    demand: 2,
    ent: ["Mathematics", "Physics"],
    years: 4,
    study: "Bachelor's in Robotics and Mechatronics, 4 years · olympiads and school robotics clubs are a huge plus",
    career: ["Trainee engineer — 0–1 year", "Robotics engineer — 2–4 years", "Lead engineer — 5+ years", "Head of R&D or your own startup — 8+ years"],
    tryNow: "In free Tinkercad Circuits, build a virtual Arduino board with a servo motor and write code to make it turn when you press a button",
    fact: "The word “robot” was coined by Czech writer Karel Čapek in 1920 — from the Czech robota, meaning “forced labor”",
    unis: ["satbayev", "nu", "kbtu", "ktu", "aues"]
  },
  {
    id: "renewable-energy-engineer",
    name: "Renewable Energy Engineer",
    cat: "eng",
    riasec: "RIS",
    emoji: "🌞",
    tagline: "Builds solar and wind farms so that energy can be clean",
    about: "A renewable energy engineer designs, builds and maintains solar, wind, small hydro and biogas plants. They choose the site, calculate output, select equipment and monitor how the plant runs. Kazakhstan has strong winds in the steppe and lots of sunny days in the south, and the government has set a goal of increasing the share of renewables, so new plants are being built. These engineers are sought by renewable energy developers, power companies, design institutes and international investors.",
    day: [
      ["08:30", "You check the wind farm's output in the monitoring system — one turbine produced less than normal"],
      ["09:30", "You drive to the plant with technicians and check the inverters and sensors"],
      ["12:00", "You analyze the data: is it dust on the panels or a sensor error?"],
      ["14:00", "In PVsyst you calculate the output of a new solar plant near Turkistan"],
      ["16:00", "Call in English with a foreign panel supplier"],
      ["17:30", "You prepare an output report for the power system operator"]
    ],
    tasks: [
      "Calculate the output and economics of future plants",
      "Oversee construction and equipment installation",
      "Monitor operating plants",
      "Plan maintenance of panels, turbines and inverters",
      "Prepare reports for investors and government agencies"
    ],
    skills: {
      hard: ["Electrical power engineering and power electronics", "PVsyst, WindPRO or similar", "Grid connection of power plants", "Technical English"],
      soft: ["Environmental mindset", "Ability to work with international teams", "Independence"]
    },
    pros: [
      "A profession of the future and a contribution to the environment",
      "Working with international companies and technologies",
      "A mix of office work and site visits"
    ],
    cons: [
      "Plants are out in the steppe — far from cities",
      "The market depends on government programs and tariffs",
      "Still few openings for newcomers without experience"
    ],
    salary: { junior: 300000, middle: 600000, senior: 1100000 },
    demand: 2,
    ent: ["Mathematics", "Physics"],
    years: 4,
    study: "Bachelor's in Electrical Power Engineering or Renewable Energy Sources, 4 years · a master's and English are useful",
    career: ["Trainee engineer — 0–1 year", "Plant engineer / designer — 2–4 years", "Lead engineer / project manager — 5+ years", "Director of renewables development — 10+ years"],
    tryNow: "Take a small solar panel from a garden lamp or calculator, connect it to a multimeter and measure how the voltage changes in the shade, in the sun and at an angle",
    fact: "Kazakhstan's wind potential is considered one of the largest in the world — especially around the Dzungarian Gate",
    unis: ["aues", "satbayev", "nu", "katu", "kbtu"]
  },
  {
    id: "automation-engineer",
    name: "Process Control Engineer (Automation)",
    cat: "eng",
    riasec: "IRC",
    emoji: "🎛️",
    tagline: "Programs smart systems that run factories without human involvement",
    about: "A process control engineer creates and maintains automated process control systems: programming controllers, setting up sensors, building screens for operators. Thanks to them, an oil pipeline, an ore processing plant or a water utility runs precisely and safely. In Kazakhstan these engineers are in high demand at oil and gas, mining and metallurgy, and chemical companies, power plants, system integrators and food factories. It's a rare combination of programming and work with real production.",
    day: [
      ["08:30", "You check the SCADA system for any alarms overnight"],
      ["09:30", "An operator complains that a tank level sensor is giving wrong readings — you go on site to check"],
      ["11:00", "You calibrate the sensor and change the settings in a Siemens controller"],
      ["13:30", "You write a PLC program for a new pumping station in ladder logic"],
      ["15:30", "You design operator screens so it's clear what's happening"],
      ["17:00", "You test the emergency shutdown algorithm on a test bench and write documentation"]
    ],
    tasks: [
      "Program PLCs and configure SCADA",
      "Check and calibrate sensors and actuators",
      "Fix failures in control systems",
      "Take part in commissioning new equipment",
      "Keep design and as-built documentation"
    ],
    skills: {
      hard: ["PLC programming (Siemens, Schneider, Allen-Bradley)", "SCADA systems", "Instrumentation and industrial networks", "Electrical engineering and reading schematics"],
      soft: ["Logical thinking", "Attentiveness", "Ability to act fast during failures"]
    },
    pros: [
      "Very much in demand — there aren't enough specialists",
      "You work with both code and real equipment",
      "Good salaries at industrial companies"
    ],
    cons: [
      "Business trips and commissioning at remote sites",
      "A bug in a program can stop an entire plant",
      "Lots of specialized equipment to learn"
    ],
    salary: { junior: 300000, middle: 600000, senior: 1100000 },
    demand: 3,
    ent: ["Mathematics", "Physics"],
    years: 4,
    study: "Bachelor's in Automation and Control, 4 years · you can start with a college program in instrumentation and control",
    career: ["Commissioning engineer / instrumentation technician — 0–2 years", "Process control engineer — 2–5 years", "Lead engineer — 6+ years", "Head of automation — 10+ years"],
    tryNow: "Download a free PLC emulator or open an online ladder logic simulator and program a traffic light that switches colors on its own",
    fact: "The first programmable logic controller was created in 1968 for General Motors to replace cabinets full of thousands of relays",
    unis: ["satbayev", "aues", "ktu", "kbtu", "auezov"]
  },
  {
    id: "aviation-engineer",
    name: "Aviation Engineer",
    cat: "eng",
    riasec: "RIC",
    emoji: "✈️",
    tagline: "Makes sure every plane is in working order and takes off safely",
    about: "An aviation engineer maintains and repairs airplanes and helicopters: engines, control systems, electronics, landing gear. Before every flight they check that the aircraft is fully airworthy and sign the release for flight. In Kazakhstan aviation engineers are needed by airlines (Air Astana, FlyArystan, SCAT), airports, aircraft maintenance centers, air ambulance services and helicopter companies. Aviation in the country is growing, with new routes and aircraft appearing, so there aren't enough specialists.",
    day: [
      ["06:00", "Start of the morning shift in the hangar — receiving aircraft that arrived overnight"],
      ["06:30", "Pre-flight inspection of an Airbus: you check the tires, brakes and engine oil levels"],
      ["08:00", "The pilot noted in the tech log that a sensor is acting up — you hunt for the fault"],
      ["10:30", "You replace a unit following the manufacturer's English-language manual and run a check"],
      ["13:00", "You take part in scheduled maintenance of another aircraft in the hangar"],
      ["15:30", "You complete the paperwork and sign the aircraft's release for departure"]
    ],
    tasks: [
      "Carry out pre-flight and scheduled inspections",
      "Find and fix faults",
      "Work strictly according to the manufacturer's technical documentation",
      "Record maintenance and issue flight releases",
      "Regularly train and renew qualifications"
    ],
    skills: {
      hard: ["Aircraft and engine design", "Avionics", "Technical English", "Aviation regulations and maintenance standards"],
      soft: ["Utmost responsibility", "Meticulousness", "Working under time pressure"]
    },
    pros: [
      "Prestigious and important work with real aircraft",
      "International standards — you can work in any country",
      "Discounts on plane tickets at many companies"
    ],
    cons: [
      "Early and night shifts, working on holidays",
      "Enormous responsibility for passengers' lives",
      "Working on the apron in freezing cold and heat"
    ],
    salary: { junior: 300000, middle: 650000, senior: 1200000 },
    demand: 3,
    ent: ["Mathematics", "Physics"],
    years: 4,
    study: "Bachelor's in Aircraft Technical Operation, 4 years · followed by mandatory courses and type ratings for specific aircraft",
    career: ["Technician / mechanic — 0–2 years", "Licensed aircraft technician — 2–5 years", "Maintenance engineer / certifying engineer — 5+ years", "Shift or maintenance department head — 10+ years"],
    tryNow: "Make 3 paper airplanes of different shapes, launch each one 5 times and measure the distance — try to figure out how wing shape affects flight",
    fact: "Planes go through mandatory checks on a strict schedule: from a short inspection before every flight to a heavy check every few years, when the aircraft is taken apart almost completely",
    unis: ["aga", "satbayev", "enu", "alt"]
  }
]);
