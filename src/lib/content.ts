// All editable site copy lives here.

export const site = {
  name: "StackBros",
  email: "stackbros.work@gmail.com",
  // WhatsApp number in international format, digits only
  whatsapp: "919003248656",
  phone: "+91 90032 48656",
  phoneHref: "tel:+919003248656",
  country: "India",
  instagram: "https://www.instagram.com/_stack_bros/",
};

export const services = [
  {
    num: "01",
    title: "Website development",
    desc: "Fast, polished websites and web apps that turn visitors into enquiries.",
    tags: ["Business sites", "Landing pages", "Web apps"],
  },
  {
    num: "02",
    title: "AI automation",
    desc: "Hand repetitive work to AI workflows that capture, process and reply for you.",
    tags: ["Chatbots", "Workflows", "Integrations"],
  },
  {
    num: "03",
    title: "Software development",
    desc: "Custom dashboards, portals and tools built around how your team works.",
    tags: ["Dashboards", "Portals", "Internal tools"],
  },
  {
    num: "04",
    title: "UI/UX design",
    desc: "Clear, beautiful interfaces designed around your users, from wireframe to final screens.",
    tags: ["Wireframes", "Prototypes", "Design systems"],
  },
  {
    num: "05",
    title: "Digital marketing",
    desc: "Get found and grow with SEO, social media and campaigns that bring real leads.",
    tags: ["SEO", "Social media", "Ads"],
  },
];

export type ProjectKind = "Client project" | "Product build" | "Concept build";

export const projects: {
  title: string;
  category: string;
  kind: ProjectKind;
  description: string;
  image: string;
  link: string;
}[] = [
  {
    title: "SM HR Nexus",
    category: "Business software",
    kind: "Client project",
    description: "Recruitment and HR consulting firm in Chennai: executive search, HR policies and payroll compliance.",
    image: "/images/project-smhrnexus.webp",
    link: "https://www.smhrnexus.com/",
  },
  {
    title: "Sri Shanmuga Stone Art",
    category: "Craft & heritage",
    kind: "Client project",
    description: "Showroom website for handcrafted granite and marble statues, furniture and décor in Chennai.",
    image: "/images/project-stoneart.webp",
    link: "https://srishanmugastoneart.com/",
  },
  {
    title: "WorkLogix",
    category: "Workplace technology",
    kind: "Product build",
    description: "Task and project management app with role-based access, time logging and project costing.",
    image: "/images/project-worklogix.webp",
    link: "https://worklogix-codework.vercel.app/",
  },
  {
    title: "Rent Match",
    category: "Product design",
    kind: "Concept build",
    description: "Property rental platform for discovering homes and booking them in a few simple steps.",
    image: "/images/project-rentmatch.webp",
    link: "https://nest-dosthu.netlify.app/",
  },
  {
    title: "Eventique Planners",
    category: "Event planning",
    kind: "Concept build",
    description: "Event planning website for bespoke weddings, luxury celebrations and décor design.",
    image: "/images/project-eventique.webp",
    link: "https://eventique-planners.vercel.app/",
  },
  {
    title: "Iron Pulse Fitness",
    category: "Fitness & performance",
    kind: "Concept build",
    description: "Strength studio website with a program finder, live class booking and a member dashboard.",
    image: "/images/project-ironpulse.webp",
    link: "https://ironpulsefittness.netlify.app/",
  },
  {
    title: "Mayur Medical Centre",
    category: "Healthcare",
    kind: "Client project",
    description: "Multi-speciality hospital website with 12 departments, check-up packages and appointment booking.",
    image: "/images/project-mayur.webp",
    link: "https://mayur-medical-centre.vercel.app/",
  },
];

export const process = [
  {
    num: "01",
    title: "Discover",
    line: "Understand your goals",
    desc: "A short call about your business, your customers and what you want to achieve.",
    gets: "A clear plan and price",
  },
  {
    num: "02",
    title: "Design",
    line: "Shape the experience",
    desc: "We map the structure, then design the real screens in your brand for you to review.",
    gets: "Wireframes and final designs",
  },
  {
    num: "03",
    title: "Develop",
    line: "Build it properly",
    desc: "Clean code, custom features and automation, with a working preview you can try every week.",
    gets: "A live preview link",
  },
  {
    num: "04",
    title: "Deliver",
    line: "Launch and look after it",
    desc: "We test, go live and stay on for updates, fixes and new ideas.",
    gets: "Launch, handover and ongoing support",
  },
];

export const isPlaceholder = (v: string) => v.startsWith("[");
