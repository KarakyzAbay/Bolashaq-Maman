/* BolashaqMaman tests
   1) Personality test: personality based on the "Big Five" model — 10 statements adapted from TIPI
      (Ten-Item Personality Inventory, Gosling, Rentfrow & Swann, 2003; free for non-commercial and educational use)
      + 5 questions about values and work style.
   2) Career test: 15 situations based on J. Holland's interest model (RIASEC),
      which underlies the O*NET Interest Profiler and the Self-Directed Search. */

window.RIASEC = {
  R: { name: "Doer", emoji: "🛠️", color: "#f97316",
       short: "You love seeing results made with your own hands",
       text: "You enjoy working with machines, tools, materials and real objects. You understand things best when you try them yourself, and you value work that gives a tangible result: a finished building, a working mechanism, a gadget you put together.",
       fits: "engineering, construction, technology, aviation, agriculture, sports" },
  I: { name: "Thinker", emoji: "🔬", color: "#6366f1",
       short: "You love figuring out how things work",
       text: "You're curious and analytical: you like getting to the root of things, solving tough problems and spotting patterns. For you it's not just about \"how\" but \"why\". Data, experiments, logic and new knowledge give you energy.",
       fits: "IT and data, science, medicine, analytics, engineering" },
  A: { name: "Creator", emoji: "🎨", color: "#ec4899",
       short: "You love creating something new and unusual",
       text: "Self-expression, freedom and beauty matter to you. You have a good sense of style, come up with ideas and don't like rigid templates. You're inspired by design, music, writing, video and anything where you can do it \"your own way\".",
       fits: "design, media, art, architecture, marketing, game design" },
  S: { name: "Helper", emoji: "🤝", color: "#10b981",
       short: "You love helping and working with people",
       text: "You pay attention to people and know how to listen, explain and support. It's important to you that your work benefits others. You shine in communication, teaching, caring for others and teamwork.",
       fits: "education, medicine, psychology, HR, social work, services" },
  E: { name: "Leader", emoji: "🚀", color: "#eab308",
       short: "You love leading others and reaching goals",
       text: "You're energetic, persuasive and not afraid to take responsibility. You're driven by goals, competition, negotiations and launching new projects. You get along with people easily and know how to \"sell\" an idea.",
       fits: "business, management, sales, law, PR, politics and public service" },
  C: { name: "Organizer", emoji: "📊", color: "#0ea5e9",
       short: "You love order, accuracy and systems",
       text: "You're careful, reliable and pay attention to details. You feel comfortable when there are clear rules, structure and a plan. You're great with numbers, documents, spreadsheets and processes — people can count on you.",
       fits: "finance, accounting, analytics, logistics, law, administration" }
};

window.BIG5 = {
  E: { name: "Extraversion", low: "Calm and depth", high: "Energy and sociability",
       hi: "You get energy from people and activity — roles with lots of communication, public presence and teamwork will suit you.",
       lo: "You focus best in quiet and value deep work — roles where concentration matters will suit you." },
  A: { name: "Agreeableness", low: "Directness and critical thinking", high: "Empathy and cooperation",
       hi: "You're warm and good at finding common ground — a real strength for careers that involve caring for people.",
       lo: "You're direct and think critically — that's valuable in negotiations, analytics, auditing and anywhere you need to stand your ground." },
  C: { name: "Conscientiousness", low: "Flexibility and spontaneity", high: "Organization and discipline",
       hi: "You're reliable and see things through — a valuable quality for any demanding, high-responsibility career.",
       lo: "You're flexible and switch gears easily — you'll feel more at home in a fast-paced environment, but it's worth working on your planning skills." },
  N: { name: "Emotional stability", low: "Sensitivity", high: "Stress resilience",
       hi: "You handle stress calmly — you can manage high-pressure careers that require quick decisions.",
       lo: "You feel things deeply — that helps in creative work and working with people; choose an environment without constant rush jobs." },
  O: { name: "Openness to experience", low: "Practicality and tradition", high: "Curiosity and creativity",
       hi: "You're drawn to new and unusual things — creative, research and fast-changing fields will suit you.",
       lo: "You value proven solutions and concrete facts — clear, well-structured careers will suit you." }
};

/* Personality test: scale 1..5 (Not me at all … Totally me) */
window.PSY_SCALE = ["Not me at all", "Not really", "Sometimes", "Mostly yes", "Totally me"];
window.PSY_TEST = [
  { t: "I'm outgoing and full of enthusiasm", k: "E", rev: false, block: "Your personality" },
  { t: "I often criticize others and easily get into arguments", k: "A", rev: true },
  { t: "I'm reliable and disciplined — people can count on me", k: "C", rev: false },
  { t: "I often worry and get upset easily", k: "N", rev: true },
  { t: "I'm curious about everything new and I like unusual ideas", k: "O", rev: false },
  { t: "I'm rather reserved and quiet", k: "E", rev: true },
  { t: "I'm sympathetic and warm toward people", k: "A", rev: false },
  { t: "I can be disorganized and forget about things I need to do", k: "C", rev: true },
  { t: "I'm calm and emotionally stable", k: "N", rev: false },
  { t: "I prefer what's familiar and don't see myself as creative", k: "O", rev: true },
  { t: "I feel more comfortable working in a team than on my own", k: "team", block: "Values and work style" },
  { t: "I want every workday to be different", k: "variety" },
  { t: "A high income matters more to me than being interested in the work", k: "money" },
  { t: "I'm ready to study for 6–8 years to get a strong profession", k: "longStudy" },
  { t: "It's important to me that my work benefits society", k: "impact" }
];

/* Career test: 15 situations, each option is tied to an interest type. The order of options is shuffled. */
window.CAREER_TEST = [
  { q: "It's a free Saturday. What would you love to do?", img: "🌤️", o: [
    ["R", "Build or fix something: a bike, a shelf, a gadget"],
    ["I", "Watch a science video and figure out how something works"],
    ["A", "Draw, shoot a video or make some music"],
    ["S", "Hang out with friends or help someone out"] ] },
  { q: "A group project at school. Which role will you take?", img: "👥", o: [
    ["E", "The leader: I'll split up the tasks and present the project"],
    ["C", "The one who keeps track of the plan, deadlines and files"],
    ["R", "The one who builds the mock-up or model by hand"],
    ["I", "The one who looks up information and checks the facts"] ] },
  { q: "Which class or club feels closest to you?", img: "📚", o: [
    ["A", "Art, music, literature, theater"],
    ["S", "Volunteering, camp counseling, helping younger kids"],
    ["E", "Debate, student council, a school business project"],
    ["C", "Tasks where you need to calculate and lay everything out neatly"] ] },
  { q: "What annoys you the most?", img: "😤", o: [
    ["R", "Endless talking instead of actually doing something"],
    ["I", "When people explain things with \"because that's how it is\", with no logic"],
    ["A", "Boring templates and strict formatting rules"],
    ["S", "When someone gets hurt or ignored"] ] },
  { q: "You've been given 100,000 ₸ for an experiment. What will you do?", img: "💸", o: [
    ["E", "Buy some goods and try to resell them at a profit"],
    ["C", "Make a budget and put part of it in a savings account — all according to plan"],
    ["R", "Buy tools or parts and build something useful"],
    ["I", "Buy a science kit or an online science course"] ] },
  { q: "Which compliment would make you happiest?", img: "🏅", o: [
    ["A", "\"That's so unusual and beautiful!\""],
    ["S", "\"Thank you, you really helped me\""],
    ["E", "\"Nothing would have worked without you — you got everyone fired up\""],
    ["C", "\"Everything's perfect, not a single mistake\""] ] },
  { q: "Which game would you pick?", img: "🎮", o: [
    ["R", "A building sim, racing, crafting and survival"],
    ["I", "Puzzles, detective games, strategy games with lots of calculating"],
    ["A", "A game where you can create characters, worlds and music"],
    ["S", "A co-op game with friends where teamwork matters"] ] },
  { q: "A summer job. What will you choose?", img: "☀️", o: [
    ["E", "Sales: the more I sell, the more I earn"],
    ["C", "An office: paperwork, the cash register, record-keeping"],
    ["R", "Outdoors: construction, gardening, repairing equipment"],
    ["I", "An assistant in a lab or an IT department"] ] },
  { q: "What kind of content do you watch most?", img: "📱", o: [
    ["A", "Design, art, movies, music breakdowns"],
    ["S", "Psychology, relationships, people's stories"],
    ["E", "Business, success stories, influencers"],
    ["C", "Productivity, planners, personal finance"] ] },
  { q: "A friend asks for help. What are you best at helping with?", img: "🙌", o: [
    ["R", "Fixing a phone or laptop, putting something together"],
    ["I", "Working through a math or physics problem"],
    ["A", "Designing a presentation or coming up with a gift idea"],
    ["S", "Listening and offering support when they're feeling down"] ] },
  { q: "How do you make important decisions?", img: "🧭", o: [
    ["E", "Quickly and confidently, then I adjust along the way"],
    ["C", "I list the pros and cons and weigh everything up"],
    ["R", "I try it out in practice — that makes it clearer"],
    ["I", "I look for information, read reviews and research"] ] },
  { q: "Your class is organizing a school celebration. What's your part?", img: "🎉", o: [
    ["A", "Decorations, the script, the music"],
    ["S", "Welcoming guests so everyone feels comfortable"],
    ["E", "Finding sponsors, making deals, being the host"],
    ["C", "Lists, the budget, the schedule, checklists"] ] },
  { q: "Where do you see your dream workplace?", img: "🏙️", o: [
    ["R", "A workshop, factory, construction site or field — where you can see the results"],
    ["I", "A lab, a research center, an IT company"],
    ["A", "A studio, a stage, a creative agency"],
    ["S", "A school, a clinic, a center that helps people"] ] },
  { q: "Which superpower suits you best?", img: "⚡", o: [
    ["E", "Convincing anyone of anything"],
    ["C", "Never forgetting anything and keeping everything under control"],
    ["R", "Fixing and building anything"],
    ["I", "Instantly understanding anything complex"] ] },
  { q: "In 10 years, you want people to say about you…", img: "🌟", o: [
    ["A", "\"They created something that inspires people\""],
    ["S", "\"They changed people's lives for the better\""],
    ["E", "\"They built a successful business and team\""],
    ["C", "\"A reliable professional you can always count on\""] ] }
];
