// All portfolio content lives here. Edit this file, not the components.
// Anything marked TODO is a placeholder waiting for your real material.

export const profile = {
  name: "Jose Michael Raj D",
  roles: ["Full-stack developer", "UI designer", "ML tinkerer"],
  tagline: "I sketch before I build.",
  status: "Open to 2027 roles",
  location: "Chennai, Tamil Nadu, India",
  email: "josemichaelrajd@gmail.com",
  github: "https://github.com/JOSEMICHAELRAJ",
  githubUser: "JOSEMICHAELRAJ",
  linkedin: "https://www.linkedin.com/in/jose-michael-raj-d-b60649297/",
  resume: "/resume.pdf",
  // Hero portrait. Put your photo in /public (e.g. public/cover.jpg) and set photo: "/cover.jpg".
  photo: "/cover.jpg",
  // Your hand-drawn self-portrait (About section). Put the image in /public and set e.g. "/self-portrait.jpg".
  selfPortrait: "/self-portrait.jpg",
  photoCaption: "Jose Michael",
  bio: [
    "I'm a final-year B.Tech Information Technology student at Loyola-ICAM College of Engineering and Technology, Chennai (graduating April 2027).",
    "I like problems where software meets real people: an assistive device for deaf-blind users, a risk-assessment tool for automotive engineers, a collaborative shopping platform. I design the interface, build the stack and ship it.",
  ],
  notes: ["B.Tech IT @ Loyola-ICAM, '27", "Football · Badminton · Athletics", "Sketching + music on repeat"],
};

/** Contact form posts here if NEXT_PUBLIC_CONTACT_ENDPOINT is set (e.g. a Formspree URL). */
export const contactEndpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ?? "";

export const skills = [
  { group: "Languages", items: ["Python", "Java", "JavaScript"] },
  {
    group: "Web",
    items: ["HTML5", "CSS3", "Node.js", "Express", "Flask", "MongoDB", "SQLite"],
  },
  {
    group: "AI / ML",
    items: ["TensorFlow", "OpenCV", "MediaPipe", "Pandas", "NumPy", "Gemini API"],
  },
  { group: "Design & tools", items: ["Figma", "Canva", "GitHub", "VS Code"] },
];

export type Project = {
  slug: string;
  title: string;
  short: string;
  pitch: string;
  points: string[];
  stack: string[];
  links: { code: string; live: string; demo: string };
  /** Optional images in /public, used by the sketch <-> ship slider. */
  images: { sketch: string; shipped: string };
  caseStudy: {
    problem: string;
    approach: string[];
    features: string[];
    roadblocks: string[]; // TODO: add your real roadblocks
    learned: string[]; // TODO: add what you learned
  };
};

export const projects: Project[] = [
  {
    slug: "sign-language-communicator",
    title: "Sign Language Emergency Communicator",
    short: "Sign Language Communicator",
    pitch:
      "An assistive device that lets deaf-blind people signal an emergency with sign language, built around accessibility and rapid response.",
    points: [
      "Recognises signs from the camera with OpenCV, MediaPipe and a TensorFlow/Keras model trained on Sign Language MNIST.",
      "Real-time Flask + Socket.IO backend, with alerts sent through Twilio and nearby help found with the Google Maps Places API.",
    ],
    stack: ["Python", "Flask", "Socket.IO", "OpenCV", "MediaPipe", "TensorFlow", "SQLite", "Twilio"],
    links: { code: "", live: "", demo: "" },
    images: { sketch: "", shipped: "" },
    caseStudy: {
      problem:
        "In an emergency, people who are deaf-blind can find it hard to ask for help. The goal was an assistive device that lets them convey an emergency through sign language, quickly.",
      approach: [
        "Human-centred design: accessibility and rapid response came before features.",
        "Camera input is processed with OpenCV and MediaPipe, then classified by a TensorFlow/Keras model trained on the Sign Language MNIST dataset.",
        "A Flask + Socket.IO backend streams results in real time and stores data with SQLite and SQLAlchemy.",
        "Twilio sends the alert, and the Google Maps Places API finds help nearby.",
      ],
      features: [
        "Sign recognition from a live camera feed",
        "Emergency alerts via Twilio",
        "Nearby help lookup with Google Maps Places",
        "Real-time updates over Socket.IO",
      ],
      roadblocks: [],
      learned: [],
    },
  },
  {
    slug: "shopease",
    title: "ShopEase: Full-Stack E-Commerce",
    short: "ShopEase",
    pitch:
      "A full-stack shopping platform with AI-powered features and a group cart that friends can fill together.",
    points: [
      "Built independently: Node.js, Express and MongoDB Atlas, with JWT authentication and bcrypt password hashing.",
      "AI shopping help through the Google Gemini API; group cart with invite codes and contribution tracking.",
    ],
    stack: ["Node.js", "Express", "MongoDB", "JWT", "Gemini API", "Render"],
    links: { code: "", live: "", demo: "" },
    images: { sketch: "", shipped: "" },
    caseStudy: {
      problem:
        "Online shopping is usually a solo activity. ShopEase explores a shared experience: a group cart that friends can fill together, plus AI help to find the right products.",
      approach: [
        "REST API with Node.js and Express, data in MongoDB Atlas through Mongoose.",
        "Authentication with JWT and bcryptjs password hashing.",
        "AI shopping features built on the Google Gemini API through the @google/genai SDK.",
        "Deployed on Render, with the code on GitHub.",
      ],
      features: [
        "JWT-based sign-up and login",
        "AI-powered shopping assistance (Gemini)",
        "Collaborative group cart with invite codes",
        "Contribution tracking per member",
      ],
      roadblocks: [],
      learned: [],
    },
  },
  {
    slug: "tara-lite",
    title: "TARA Lite",
    short: "TARA Lite",
    pitch:
      "A browser tool that walks junior automotive engineers through a first-pass Threat Analysis and Risk Assessment (UNECE R155) and exports a dated PDF.",
    points: [
      "Live green / amber / red risk scoring from a 4×4 impact-feasibility matrix, with plain-English threat descriptions and mitigations.",
      "Pure HTML, CSS and JavaScript with client-side PDF export (jsPDF); deployed on GitHub Pages and Vercel.",
    ],
    stack: ["JavaScript", "HTML5", "CSS3", "jsPDF", "GitHub Pages", "Vercel"],
    links: { code: "", live: "", demo: "" },
    images: { sketch: "", shipped: "" },
    caseStudy: {
      problem:
        "Threat Analysis and Risk Assessment under UNECE R155 can be intimidating for junior automotive engineers. TARA Lite guides them through a first pass in plain English.",
      approach: [
        "A 4×4 impact-feasibility lookup matrix drives the risk score.",
        "Live green / amber / red scoring updates as the user answers.",
        "Plain-English threat descriptions and mitigation suggestions.",
        "Everything runs client-side in HTML, CSS and JavaScript (ES2020), with jsPDF and jsPDF-AutoTable for the report.",
      ],
      features: [
        "Guided first-pass TARA workflow",
        "Live risk colour scoring",
        "Mitigation suggestions",
        "One-click dated PDF report",
      ],
      roadblocks: [],
      learned: [],
    },
  },
];

export const experience = [
  {
    role: "Graphic Designer & Social Media Design Intern",
    org: "RADITON Intelligence Pvt. Ltd.",
    period: "Nov 2025 – Jan 2026",
    points: [
      "Designed social media posts and marketing graphics for clients.",
      "Followed brand and design guidelines to keep content consistent and engaging.",
      "Worked with the team to deliver high-quality digital marketing assets.",
    ],
  },
];

export const education = {
  school: "Loyola-ICAM College of Engineering and Technology (Autonomous)",
  degree: "Bachelor of Technology, Information Technology",
  period: "Oct 2023 – Apr 2027",
  place: "Chennai, TN",
};

export const certifications = [
  "MATLAB Onramp",
  "MATLAB: Simulink Onramp",
  "Statistics Essentials with Python",
  "Fundamentals of Statistics and Visualization in Python",
];

/** TODO: add design samples you are allowed to show, e.g. { src: "/design/post1.jpg", caption: "Festival post" } */
export const designs: { src: string; caption: string }[] = [
  { src: "/designs/merry-christmas.jpg", caption: "Merry Christmas · DreamZone Tours & Travels" },
  { src: "/designs/dream-tour.jpg", caption: "Escape to Your Dream Tour · travel packages" },
  { src: "/designs/rameshwaram-trip.jpg", caption: "Rameshwaram Trip · services & packages" },
  { src: "/designs/happy-new-year.jpg", caption: "Happy New Year 2026 · DreamZone" },
];

/** Shown on the "currently" sticky note. */
export const now = {
  learning: "AWS Cloud Practitioner",
  building: "Crewof1",
  listening: "Ravyn Lenae – Love Me Not (feat. Rex Orange County)",
};

/** TODO: add tracks, e.g. { title: "Song", artist: "Artist", url: "https://..." } */
export const playlist: { title: string; artist: string; url?: string }[] = [
  { title: "Love Me Not (feat. Rex Orange County)", artist: "Ravyn Lenae" },
];

/** TODO: add personal sketches for the secret /sketches page. */
export const sketches: { src: string; caption: string }[] = [];

export const nav = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Studio" },
  { id: "contact", label: "Contact" },
];

const norm = (s: string) => s.toLowerCase();
/** Does a project's stack use this skill? Powers the skill -> project highlight. */
export function projectUsesSkill(p: Project, skill: string) {
  const k = norm(skill);
  return p.stack.some((s) => norm(s).includes(k) || k.includes(norm(s)));
}
