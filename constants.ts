import { BookConfig, SocialLink } from './types';

export const BOOK_DIMENSIONS: BookConfig = {
  width: 4,
  height: 5.5,
  depth: 1,
  coverColor: "#262626", // Dark Gray/Black for Cover
  pageColor: "#f5f5f5", // White/Off-white for page edges
};

export const SOCIAL_LINKS: SocialLink[] = [
  { name: "Twitter", url: "https://twitter.com", icon: "🐦", color: "bg-black" },
  { name: "GitHub", url: "https://github.com", icon: "🐙", color: "bg-black" },
  { name: "YouTube", url: "https://youtube.com", icon: "📺", color: "bg-black" },
  { name: "LinkedIn", url: "https://linkedin.com", icon: "💼", color: "bg-black" },
];

export const SKILLS = [
  "Golang",
  "TypeScript",
  "Python",
  "AWS",
  "Docker",
  "Terraform"
];

export const PROFILE = {
  name: "KITAJI",
  title: "Engineer",
  description: "Specializing in backend development and cloud infrastructure. Building scalable systems with Golang, Python, and AWS.",
  // Please save your image as 'profile.png' in the public/root folder
  avatar: "./profile.png"
};