// All page text lives here. Keep claims in line with the resume and the public repositories.

export const profile = {
  name: 'Prateek Sharma',
  role: 'Software Engineer',
  location: 'Ghaziabad, Uttar Pradesh, India',
  email: 'prateekps0123@gmail.com',
  github: 'https://github.com/MrSharma144',
  linkedin: 'https://www.linkedin.com/in/prateek-sharma-45851a201',
  leetcode: 'https://leetcode.com/u/MrSharma144/',
  headline: 'I build everything between the button and the database.',
  intro:
    'I work across the whole stack: React interfaces, .NET and Django APIs, and the access rules that keep every user’s data where it belongs.',
};

export const navItems = [
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export const trainEcom = {
  title: 'TrainEcom',
  summary:
    'The API behind a multi-vendor marketplace. Customers check out once, every vendor gets only their part of the order, and admins see all of it.',
  points: [
    'Designed orders so every item has its own vendor and status, which lets vendors work independently while admins follow the whole order',
    'Secured it with JWT sign-in, refresh tokens, role-based permissions, request validation, and central error handling',
    'Built more than 90 endpoints covering products, inventory, cart, wishlist, checkout, reviews, and PDF reports',
    'Kept the API, application, domain, and infrastructure layers separate, and stored resized product images in Azure Blob Storage',
  ],
  stack: ['C#', '.NET 8', 'ASP.NET Core Web API', 'Entity Framework Core', 'SQL Server', 'Azure Blob Storage'],
  code: 'https://github.com/MrSharma144/TrainEcom_Backend',
  demo: 'https://train-ecom-frontend.vercel.app/',
  snippetSource:
    'https://github.com/MrSharma144/TrainEcom_Backend/blob/HEAD/TrainEcom.Infrastructure/Repositories/OrderRepository.cs',
  snippet: `if (user.Role == Role.Vendor)
{
  query = query
    .Where(x => x.Id == orderId &&
      x.OrderItems.Any(
        x => x.VendorId == user.Id))
    .Include(x => x.OrderItems
      .Where(x => x.VendorId == user.Id))`,
};

export const eventConcierge = {
  title: 'AI Event Concierge',
  summary:
    'Describe a company event in one sentence and get back venues, costs, and the reason behind each choice. Gemini suggests the venues, and Django turns them into proposals you can compare.',
  points: [
    'Turned free-form AI replies into structured proposals, with a fallback for any reply that can’t be read',
    'Let people ask for as many venues as they want, or get the single best one by default',
    'Gave every user a private history of their searches and proposals, behind a JWT login',
  ],
  stack: ['React', 'Tailwind CSS', 'Python', 'Django REST Framework', 'PostgreSQL', 'Gemini API'],
  code: 'https://github.com/MrSharma144/AI-Event-Concierge',
  demo: 'https://ai-event-concierge-in.vercel.app/',
  // `mark` names the detail that the phrase provides
  request: [
    { text: 'A ' },
    { text: 'leadership retreat', mark: 'Event' },
    { text: ' for ' },
    { text: '40 people', mark: 'Headcount' },
    { text: ' in ' },
    { text: 'the hills near Delhi', mark: 'Location' },
    { text: ', under ' },
    { text: '₹5 lakh', mark: 'Budget' },
    { text: '.' },
  ] as { text: string; mark?: string }[],
  proposal: [
    { field: 'venue_name', value: 'Pine Ridge Lodge' },
    { field: 'location', value: 'Mussoorie, Uttarakhand' },
    { field: 'estimated_cost', value: '₹4,60,000' },
    { field: 'justification', value: 'Quiet, within a day’s drive, and sized for one group of 40.' },
  ],
};

export const experiences = [
  {
    company: 'Codestore Technologies',
    title: 'Software Engineer, Full Stack',
    period: 'May 2026 – November 2026',
    place: 'On-site',
    points: [
      'Built and maintained full-stack web application modules, from the API to the interface',
      'Developed REST APIs with filtering, search, and pagination, so people can find what they need in large lists',
      'Created reusable frontend components that all call the API the same way, which keeps the code easier to maintain',
      'Helped secure the application through sign-in, permissions, request validation, and central error handling',
    ],
  },
  {
    company: 'BlueStock Fintech',
    title: 'Backend Developer Intern',
    period: 'September 2025 – November 2025',
    place: 'Remote',
    points: [
      'Built and integrated 8+ REST APIs in Django for a stock prediction platform with a React frontend',
      'Managed 1,000+ historical stock records with Django ORM, and helped make them faster to retrieve',
      'Worked in a remote Agile team, taking part in code reviews and sharing work through Git',
    ],
  },
];

export const about = [
  'I care about what happens after the click: who is asking, what they’re allowed to see, and how quickly the right answer gets back to them.',
  'I’ve built and shipped working products in both .NET and Django, with sign-in, access control, and the database behind them. That lets me choose the tool that suits the job, and follow a feature from the first table to the final screen.',
];

export const facts = [
  { label: 'Education', value: 'B.Tech, Computer Science & Engineering, Ajay Kumar Garg Engineering College, 2022 – 2026. CGPA 8.30' },
  { label: 'Problem solving', value: '190+ LeetCode problems solved, more than 120 of them medium or hard', href: profile.leetcode },
  { label: 'Based in', value: profile.location },
  { label: 'Off the keyboard', value: 'First prize, inter-school Kho-Kho competition, 2020' },
];

export const contactText =
  'Hiring, or building something that needs a full-stack engineer? Tell me about it. Email is the best way to reach me.';

export const skills = [
  {
    title: 'Frontend',
    items: ['React', 'React Hooks', 'Context API', 'JavaScript', 'Tailwind CSS', 'HTML', 'CSS', 'Responsive design'],
  },
  {
    title: 'Backend',
    items: ['C#', '.NET', 'ASP.NET Core', 'Python', 'Django', 'Django REST Framework', 'REST APIs'],
  },
  {
    title: 'Data',
    items: ['SQL', 'SQL Server', 'PostgreSQL', 'MySQL', 'MongoDB', 'Entity Framework Core', 'LINQ', 'Django ORM'],
  },
  {
    title: 'Security',
    items: ['JWT', 'Refresh tokens', 'Role-based access control', 'OAuth'],
  },
  {
    title: 'AI',
    items: ['Gemini API', 'LLM integration', 'Prompt engineering'],
  },
  {
    title: 'Tools',
    items: ['Git', 'GitHub', 'Azure', 'Azure DevOps Boards', 'Vercel', 'Swagger', 'Postman', 'VS Code'],
  },
];
