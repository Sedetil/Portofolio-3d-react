import {
  sd,
  smp,
  smk,
  polinela,
  barokahOptik,
  taskMaster,
  taskMaster2,
  ptfortisFortuna,
  eggMaster,
  eggMaster2,
  aniwanTV,
  wanzzstore,
} from "../assets/images";
import {
  css,
  express,
  git,
  github,
  html,
  javascript,
  linkedin,
  flutter,
  motion,
  laravel,
  figma,
  nodejs,
  react,
  java,
  wordpress,
  tailwindcss,
  python,
} from "../assets/icons";

export const skills = [
  {
    imageUrl: css,
    name: "CSS",
    type: "Frontend",
  },
  {
    imageUrl: express,
    name: "Express",
    type: "Backend",
  },
  {
    imageUrl: git,
    name: "Git",
    type: "Version Control",
  },
  {
    imageUrl: github,
    name: "GitHub",
    type: "Version Control",
  },
  {
    imageUrl: html,
    name: "HTML",
    type: "Frontend",
  },
  {
    imageUrl: javascript,
    name: "JavaScript",
    type: "Frontend",
  },
  {
    imageUrl: flutter,
    name: "Flutter",
    type: "Mobile Development",
  },
  {
    imageUrl: motion,
    name: "Motion",
    type: "Animation",
  },
  {
    imageUrl: laravel,
    name: "Laravel",
    type: "Backend",
  },
  {
    imageUrl: figma,
    name: "Figma",
    type: "Design",
  },
  {
    imageUrl: nodejs,
    name: "Node.js",
    type: "Backend",
  },
  {
    imageUrl: react,
    name: "React",
    type: "Frontend",
  },
  {
    imageUrl: java,
    name: "Java",
    type: "Mobile Development",
  },
  {
    imageUrl: wordpress,
    name: "Wordpress",
    type: "Frontend",
  },
  {
    imageUrl: tailwindcss,
    name: "Tailwind CSS",
    type: "Frontend",
  },
  {
    imageUrl: python,
    name: "Python",
    type: "Backend",
  },
];

export const experiences = [
  {
    title: "SDN 14 Padang Cermin",
    company_name: "Sekolah Dasar Negeri 14 Padang Cermin",
    icon: sd,
    iconBg: "#accbe1",
    date: "2013 - 2019",
    points: [
      "Learned the foundations of mathematics, Indonesian, science, and social studies.",
      "Joined extracurricular activities such as Scouts and classroom cleanliness competitions.",
      "Developed communication and teamwork skills through group activities.",
      "Completed elementary school with good results and discipline.",
    ],
  },
  {
    title: "SMP Muhammadiyah Ahmad Dahlan Metro",
    company_name: "SMP Mu Ahmad Dahlan Metro",
    icon: smp,
    iconBg: "#accbe1",
    date: "2019 - 2022",
    points: [
      "Studied core subjects such as mathematics, English, science, and information technology.",
      "Active in IPM (the Muhammadiyah student association) and the Hizbul Wathan scouting program.",
      "Developed basic technology and computer skills.",
      "Completed junior high school with discipline and good results.",
    ],
  },
  {
    title: "SMK Telkom Lampung",
    company_name: "Telkom Schools",
    icon: smk,
    iconBg: "#b7e4c7",
    date: "2022 - 2025",
    points: [
      "Learned the basics of programming, computer networking, and software development.",
      "Built website and application projects as part of vocational training.",
      "Took part in industry activities and IT training to deepen technical skills.",
      "Active in student organizations and technology competitions, building soft skills and teamwork.",
    ],
  },
  {
    title: "Politeknik Negeri Lampung",
    company_name: "Polinela",
    icon: polinela,
    iconBg: "#a2d2ff",
    date: "2025 - Present",
    points: [
      "Taking lectures and labs on the basics of programming, networking, and information systems.",
      "Studying logic, algorithms, and simple application development.",
      "Adapting to academic life and learning to work in a team through group projects.",
      "Growing my interest in web development and digital technology through campus organizations and training.",
    ],
  },
];

export const socialLinks = [
  {
    name: "GitHub",
    iconUrl: github,
    link: "https://github.com/Sedetil",
  },
  {
    name: "LinkedIn",
    iconUrl: linkedin,
    link: "https://www.linkedin.com/in/alwan-nabil-priyanto-77637b354/",
  },
];

// Optional per project: `challenge` and `outcome` (strings).
// Each one shows up as its own section on the detail page once filled in.
export const projects = [
  {
    slug: "barokah-optik",
    images: [barokahOptik],
    name: "Barokah Optik",
    platform: "Desktop app",
    role: "Solo developer",
    tech: ["Flutter"],
    description:
      "A Flutter desktop app for managing an optical shop's eyewear inventory, including stock and reports.",
    features: ["Eyewear inventory management", "Stock tracking", "Reports"],
    challenge:
      "Eyewear comes in many types, so the stock data had to be structured in a way that stays easy to manage. The app also had to produce reports and work with Excel files.",
    outcome: "The optical shop uses the app to manage its inventory.",
  },
  {
    slug: "task-master",
    images: [taskMaster, taskMaster2],
    name: "Task Master",
    platform: "Website",
    role: "Solo developer",
    tech: ["Laravel 11"],
    description:
      "A to-do list website built with Laravel 11 that helps people manage their daily tasks.",
    features: ["To-do lists", "Daily task management"],
    sourceUrl: "https://github.com/Sedetil/TaskMaster",
    challenge:
      "Each user should only see their own tasks, so accounts and task data had to be tied together properly. I also worked out how to handle priorities and due dates while learning how Laravel 11 is structured.",
    outcome: "Finished and submitted as a class assignment. The source code is public on GitHub.",
  },
  {
    slug: "pt-fortis-fortuna-adiyat",
    images: [ptfortisFortuna],
    name: "PT Fortis Fortuna Adiyat",
    platform: "Website",
    role: "Team project",
    tech: ["WordPress"],
    description:
      "A responsive WordPress company profile website presenting the company, its services, and its contact details.",
    features: ["Company profile", "Service information", "Contact details"],
    challenge:
      "The company's information and services had to be organized into clear pages that read well on both phones and desktops. We also had to split the work as a team and adapt to the client's requests.",
    outcome: "The website is live at fortisfa.com.",
    demoUrl: "https://fortisfa.com",
  },
  {
    slug: "egg-master",
    images: [eggMaster, eggMaster2],
    name: "Egg Master",
    platform: "Mobile app",
    role: "Solo developer",
    tech: ["Flutter", "Laravel"],
    description:
      "A mobile app for buying eggs, built with Flutter and a Laravel backend.",
    features: ["Egg ordering from a phone", "Laravel backend"],
    challenge:
      "The Flutter app had to stay connected to the Laravel backend through an API, from the cart to the order and its status. The interface also had to be easy for buyers to use.",
    outcome: "The app has been used by real users.",
  },
  {
    slug: "aniwantv",
    images: [aniwanTV],
    name: "AniWanTV",
    platform: "Website",
    role: "Solo developer",
    tech: ["React", "TypeScript", "shadcn/ui", "Tailwind CSS"],
    description:
      "A responsive website for streaming anime and reading comics, built with React and TypeScript.",
    features: ["Anime streaming", "Comic reader", "Responsive interface"],
    demoUrl: "https://aniwan-tv.vercel.app",
    challenge:
      "Anime and comic data comes from an API and had to be loaded and displayed clearly. I also built the video player and comic reader, and worked on keeping the site fast and tidy on phones.",
    outcome: "The site is online and used regularly by other people.",
  },
  {
    slug: "wanzzstore",
    images: [wanzzstore],
    name: "Wanzzstore",
    platform: "Website",
    role: "Solo developer",
    tech: ["Laravel 8"],
    description:
      "A game top-up and digital voucher website built with Laravel 8, with automated transactions.",
    features: ["Game top-ups", "Digital vouchers", "Automated transactions", "Responsive interface"],
    challenge:
      "Payments had to update their status automatically, and each order had to reach the top-up supplier without manual work. The store also had to manage prices across many games and vouchers.",
    outcome: "The store went online and handled real transactions. It is no longer active.",
  },
];
