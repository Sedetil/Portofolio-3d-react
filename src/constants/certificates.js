const images = import.meta.glob("../assets/certificates/*.webp", {
  eager: true,
  import: "default",
});

// The first FEATURED_COUNT certificates are shown before "View all" is pressed.
export const FEATURED_COUNT = 6;

export const certificates = [
  {
    image: "front-end-fundamentals",
    title: "Front-End Web Development Fundamentals",
    issuer: "Dicoding",
    year: 2025,
    driveId: "1wk6QG6gMdyRFr3innEQFR5JQrD3dbnJQ",
  },
  {
    image: "back-end-javascript",
    title: "Back-End with JavaScript for Beginners",
    issuer: "Dicoding",
    year: 2025,
    driveId: "1p6iHJ9HTnup1_uJNGRmwZ12KEuK2sq0d",
  },
  {
    image: "javascript-basics",
    title: "JavaScript Programming Basics",
    issuer: "Dicoding",
    year: 2025,
    driveId: "1RWX6S1kMvluYTu3yzQik-ulitAwIyqmN",
  },
  {
    image: "laravel-views",
    title: "Laravel Basics and View Development",
    issuer: "SMK Telkom Lampung",
    year: 2025,
    driveId: "12Utvqh477w6ZTm7xj84Wpft49BaskM37",
  },
  {
    image: "git-github-basics",
    title: "Git Basics with GitHub",
    issuer: "Dicoding",
    year: 2025,
    driveId: "1hdhNe0vjAQUBUb7doWXktU3fzMIrBCvk",
  },
  {
    image: "generative-ai",
    title: "Generative AI Basics and Usage",
    issuer: "Codepolitan",
    year: 2025,
    driveId: "17Kae4kkLSZ_z9Q_IAVM9Y3Kdt_l-WL4o",
  },
  {
    image: "machine-learning-beginners",
    title: "Machine Learning for Beginners",
    issuer: "Dicoding",
    year: 2026,
    driveId: "1xhUekPXX-UyaVWEjCoqCfac-4vN6mvCA",
  },
  {
    image: "python-programming",
    title: "Getting Started with Python Programming",
    issuer: "Dicoding",
    year: 2026,
    driveId: "1_EjV5lG23hJfQvgi-D3CzFeKNk5vdnsO",
  },
  {
    image: "ai-basics",
    title: "AI Basics",
    issuer: "Dicoding",
    year: 2026,
    driveId: "1M5gzQijCbqvzii-_khNc2n4_ob2Tf50s",
  },
  {
    image: "front-end-beginners",
    title: "Building Front-End Web for Beginners",
    issuer: "Dicoding",
    year: 2025,
    driveId: "1pU2G6ARxE8d-Gq31KrPyJKx8i0cZeza1",
  },
  {
    image: "web-programming-basics",
    title: "Web Programming Basics",
    issuer: "Dicoding",
    year: 2025,
    driveId: "18XFLGmNTHfHjHzRUK-Lq-mj2RaZUGM67",
  },
  {
    image: "backend-git-version-control",
    title: "Introduction to Backend Development, Git, and Version Control",
    issuer: "SMK Telkom Lampung",
    year: 2025,
    driveId: "1BNyZpYFmhCYt49eQ4HQ5A1JsOL2DCacL",
  },
  {
    image: "laravel-setup",
    title: "Preparing for Laravel Development",
    issuer: "SMK Telkom Lampung",
    year: 2025,
    driveId: "11cM8WW68tzk0Xu8Akf-w4HJxdDtIL06y",
  },
  {
    image: "programming-logic-101",
    title: "Introduction to Programming Logic (Programming Logic 101)",
    issuer: "Dicoding",
    year: 2025,
    driveId: "1_gXxa3_MTJKf9rKe4EMzBszQoawejMNU",
  },
  {
    image: "software-developer-programming-basics",
    title: "Programming Basics for Software Developers",
    issuer: "Dicoding",
    year: 2025,
    driveId: "1BHxP70j_uFT9683GTKGf5Te0n7GpaK4w",
  },
].map(({ image, driveId, ...certificate }) => ({
  ...certificate,
  imageUrl: images[`../assets/certificates/${image}.webp`],
  link: `https://drive.google.com/file/d/${driveId}/view`,
}));
