// ============================================================
// KHALID.DEV: EDIT EVERYTHING IN THIS FILE
// Placeholders are marked [TO ADD] or EDIT.
// ============================================================

export const site = {
  name: 'Khalid',
  brand: 'KHALID.DEV',
  email: '[jimohkhalid70@gmail.com]',
  location: 'Lagos',
  coords: 'N 06°27′ E 03°23′',
  timezone: 'Africa/Lagos', // used for the live clock in the menu
  intro:
    "I'm a frontend developer who cares about how things feel as much as how they work. I build responsive, interactive and visually engaging experiences.", // EDIT: draft copy
};

// Words that rotate in the hero. The FIRST one is also read by screen readers.
export const roles = [
  'Frontend Developer',
  'React Developer',
  'Creative Developer',
  'UI Enthusiast',
  'Digital Experience Builder',
];

export const sections = [
  { id: 'home', label: 'Home', hint: 'Start here' },
  { id: 'about', label: 'About', hint: 'Who I am' },
  { id: 'projects', label: 'Projects', hint: 'Selected work' },
  { id: 'skills', label: 'Skills & Tools', hint: 'What I build with' },
  { id: 'experience', label: 'Experience', hint: 'My journey' },
  { id: 'contact', label: 'Contact', hint: 'Say hello' },
];

export const socials = [
  { label: 'GitHub', url: 'https://github.com/Khaleed2480' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/khalid-jimoh-80a956428/' },
  { label: 'Twitter', url: 'https://x.com/KhalidJimoh7' },
];

// ---------- Used in Batch 2 ----------
export const projects = [
  {
    id: 'lsync',
    name: 'LSYNC',
    summary:
      'A learning platform designed to help users organize learning activities, track progress and manage their learning journey.',
    tint: '#1d1b4b', // placeholder: replace with the real brand colour
    accent: '#a78bfa',
    stack: ['React', 'Tailwind CSS', 'Javascript'],
    role: 'Frontend developer in a team: turned the design and plan into a working, responsive product.',
    live: 'https://lsync-gules.vercel.app',
    github: 'https://github.com/Khaleed2480/lsync.git',
    image: '/screenshots/lsync.png',
  },
  {
    id: 'travora',
    name: 'TRAVORA',
    summary:
      'A tourism platform that helps users explore destinations, find tour guides and manage bookings and payments.',
    tint: '#06403f',
    accent: '#5eead4',
    stack: ['React', 'Tailwind CSS', 'Javascript'],
    role: 'Frontend developer: built the booking pages and made the site responsive.',
    live: 'https://travora-r7itue563-khalid-3eff.vercel.app/',
    github: 'https://github.com/Khaleed2480/Travora.git',
    image: '/screenshots/travora.png',
  },
  {
    id: 'kestrel',
    name: 'KESTREL ROASTERS',
    summary:
      'A coffee experience website where users can explore and customize their coffee preferences.',
    tint: '#2b1810',
    accent: '#d9915a',
    stack: ['React', 'Tailwind CSS', 'Javascript'],
    role: 'Solo project: designed and built the full frontend.',
    live: 'https://coffee-nine-dusky.vercel.app/',
    github: 'https://github.com/Khaleed2480/coffee.git',
    image: '/screenshots/kestral.png',
  },
  {
    id: 'bhr',
    name: 'B-H-R',
    summary: 'A clothing brand website with a modern streetwear and fashion identity.',
    tint: '#101010',
    accent: '#ff3b30',
    stack: ['React', 'Tailwind CSS', 'Javascrip'],
    role: 'Solo project: designed and built the full frontend.',
    live: 'https://b-h-r.vercel.app/',
    github: 'https://github.com/Khaleed2480/B-H-R.git',
     image: '/screenshots/bhr.png',
  },
];

// ---------- Used in Batch 3 ----------
// EDIT: percentages are PLACEHOLDERS. Put in your honest values.
export const skills = [
  { name: 'HTML', value: 80 },
  { name: 'CSS', value: 80 },
  { name: 'JavaScript', value: 75 },
  { name: 'React', value: 75 },
  { name: 'Next.js', value: 60 },
  { name: 'Bootstrap', value: 75 },
  { name: 'Git', value: 80 },
  { name: 'GitHub', value: 80 },
];

export const tools = ['[VS Code]', '[Chrome DevTools]', '[Vercel]'];

export const timeline = [
  { year: 'START', title: 'Wrote my first code', text: 'Started learning HTML and CSS.' },
  { year: 'NEXT', title: 'Learned React', text: 'Moved from plain JavaScript to building with React.' },
  { year: 'THEN', title: 'Built real projects', text: 'Worked on LSYNC, TRAVORA, Kestrel Roasters and B-H-R.' },
  { year: 'NOW', title: 'Open to opportunities', text: 'Looking for roles and projects where design and code meet.' },
];
// ---------- About section: EDIT THIS TEXT SO IT SOUNDS LIKE YOU ----------
export const about = {
  // Words inside [ ] are shown in lime.
  headline: 'Learning the hard way, [building] it the right way.',

  // The story, one paragraph per item. Add or remove paragraphs freely.
  story: [
    "My journey into frontend development started with Betechified, an organisation where I learned to code. That is where a learning process slowly turned into real skills.",
    "I started with the foundations: HTML and CSS, then Bootstrap for building responsive layouts quickly. From there I moved into JavaScript, which is where websites started to feel alive, and then React, which changed how I think about building interfaces.",
    "Along the way I learned Git and GitHub, so I could track my work and build the way developers do in real teams.",
    "It wasn't easy. There were moments of confusion, bugs I couldn't explain and things that took many tries to understand. But I kept going, and that persistence is a big part of how I work today. Every project I've built, including LSYNC, TRAVORA, Kestrel Roasters and B-H-R, has taught me something new.",
  ],

  // The order you learned things. Batch 2 shows this as a small path.
  path: ['HTML', 'CSS', 'Bootstrap', 'JavaScript', 'React', 'Git', 'GitHub'],

  // Four principle cards (title + one line each)
  principles: [
    { title: 'Persistent', text: 'The path was not easy, and I kept going until things made sense.' },
    { title: 'Curious', text: 'I like understanding why something works, not just copying it.' },
    { title: 'Detailed', text: 'Spacing, motion and responsiveness matter to me.' },
    { title: 'Growing', text: 'Every project makes me a better developer than the last.' },
  ],
};
// ---------- Contact form ----------
// The form needs somewhere to send messages. Free option: formspree.io
// (sign up, create a form, copy its link, paste it below).
// Leave it empty and the form opens the visitor's email app instead.
export const contact = {
  formEndpoint: '', // e.g. 'https://formspree.io/f/xxxxxxx'
};