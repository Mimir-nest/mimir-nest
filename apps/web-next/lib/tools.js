// The product's navigation, in the order the proposal ranks it.
// A category with `path` is a direct link; one with `items` opens a dropdown.
// Retired from navigation (routes still exist): CGPA, Pomodoro, Typing, Student Perks.
export const categories = [
  {
    key: "bug-squash",
    label: "Bug Squash",
    path: "/arena",
    items: [
      { name: "Bug Squash Arena", path: "/arena", pixel: "bug", description: "Fix planted bugs in realistic services" },
    ],
  },
  {
    key: "architecture-lab",
    label: "Architecture Lab",
    path: "/system-design/problems",
    items: [
      { name: "Architecture Lab", path: "/system-design/problems", pixel: "server", description: "Build on the canvas, pass requirement checks" },
    ],
  },
  {
    key: "system-design",
    label: "System Design",
    items: [
      { name: "System Design Guide", path: "/system-design-guide", pixel: "cap", description: "Chapter-by-chapter theory behind the canvas" },
      { name: "Question Bank", path: "/system-design", pixel: "doc", description: "500+ system design interview Q&A" },
    ],
  },
  {
    key: "interview-prep",
    label: "Interview Prep",
    items: [
      { name: "Placement DSA", path: "/placement-dsa", pixel: "laptop", description: "Company-wise DSA questions for OAs" },
      { name: "Non-Technical Prep", path: "/interview-prep", pixel: "chat", description: "Q&A for 7 non-technical interview roles" },
      { name: "Mimir Interview", path: "/interview", pixel: "chat", description: "Mock interview on your own GitHub repo", badge: "Planned" },
    ],
  },
  {
    key: "learn",
    label: "Learning Paths",
    path: "/learn",
    items: [
      { name: "Learning Paths", path: "/learn", pixel: "map", description: "Courses, projects and roadmaps by backend primitive" },
      { name: "Courses", path: "/courses", pixel: "books", description: "Free, curated courses" },
      { name: "Projects", path: "/projects", pixel: "blocks", description: "Project ideas to build" },
      { name: "Roadmaps", path: "/roadmaps", pixel: "map", description: "Structured paths", badge: "Planned" },
    ],
  },
];

export const ALL_TOOLS = categories.flatMap((c) => c.items.map((i) => ({ ...i, category: c.key })));
