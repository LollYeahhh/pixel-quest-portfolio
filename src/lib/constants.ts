/**
 * Fixed lists used in more than one place.
 * (Server Action files may only export functions, so lists live here.)
 */

/** Albums used to group photos. Add a name here to get a new album. */
export const ALBUMS = ["Campus", "Travel", "Events"];

/** Contact channels on the Contact page and footer CTA. Edit here to change them. */
export const SOCIALS = [
  { key: "email", label: "Email", icon: "✉", text: "erikwidi4433@gmail.com", href: "mailto:erikwidi4433@gmail.com" },
  { key: "linkedin", label: "LinkedIn", icon: "in", text: "linkedin.com/in/erikwidi", href: "https://www.linkedin.com/in/erikwidi" },
  { key: "github", label: "GitHub", icon: "</>", text: "github.com/LollYeahhh", href: "https://github.com/LollYeahhh" },
  { key: "instagram", label: "Instagram", icon: "◎", text: "erik_widi28", href: "https://www.instagram.com/erik_widi28" },
];

/** Topics a visitor can pick in the contact form (saved as messages.category). */
export const MESSAGE_TOPICS = ["Job offer", "Freelance project", "Collaboration", "Just saying hi"];
