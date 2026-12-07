export interface ContactLinks {
  email: string;
  github: string;
  githubHandle: string;
  linkedin: string;
  linkedinHandle: string;
}

export interface CVAssets {
  pdfUrl: string;
  pdfFileName: string;
  docxUrl: string;
  docxFileName: string;
}

export interface WorkingPrinciple {
  index: string;
  title: string;
  description: string;
}

export interface CraftGroup {
  id: string;
  label: string;
  summary: string;
  items: string[];
}

export const PROFILE = {
  name: 'Ahmed Amer',
  fullName: 'Ahmed Mohamed Amer',
  role: 'Frontend Developer',
  primaryStack: ['React', 'Next.js', 'TypeScript'] as readonly string[],
  heroIntro:
    'Turning ideas and everyday workflows into clear, responsive web experiences that feel natural from the very first click.',
  teaserNote:
    'Every detail on a screen should serve the person using it. I build interfaces around clear hierarchy, thoughtful structure, and steady performance. Complex work should still feel calm, direct, and built to last.',
  contact: {
    email: 'ahmedammer777@gmail.com',
    github: 'https://github.com/Ahmed-3amer',
    githubHandle: 'github.com/Ahmed-3amer',
    linkedin: 'https://www.linkedin.com/in/ahmed-amer22',
    linkedinHandle: 'linkedin.com/in/ahmed-amer22',
  } satisfies ContactLinks,
  cv: {
    pdfUrl: '/cv/Ahmed_Amer_Frontend_Developer_CV.pdf',
    pdfFileName: 'Ahmed_Amer_Frontend_Developer_CV.pdf',
    docxUrl: '/cv/Ahmed_Amer_Frontend_Developer_CV.docx',
    docxFileName: 'Ahmed_Amer_Frontend_Developer_CV.docx',
  } satisfies CVAssets,
} as const;

export const ABOUT_CONTENT = {
  eyebrow: 'About & Approach',
  headline: 'Building interfaces that make complex work feel simple.',
  perspective: [
    'My path into frontend development started with a simple curiosity about how layout, typography, and code come together to shape what people see and interact with. Structured training programs and collaborative team projects turned that early interest into steady development habits.',
    'Over time, my focus has stayed consistent: connecting good visual judgment with dependable code. Whether someone is navigating a detailed workflow or visiting a site for the first time, the interface should feel intuitive and never make them work harder than the task itself.',
    'I care about clear hierarchy, maintainable structure, and smooth responsiveness across every screen size—building interfaces that stay calm under complexity and remain easy for teams to grow over time.',
  ],
  workingPrinciples: [
    {
      index: '01',
      title: 'Clarity & Visual Hierarchy',
      description:
        'Information should scan effortlessly at a glance. Clear typography, balanced spacing, and semantic structure give even dense screens an obvious path forward.',
    },
    {
      index: '02',
      title: 'Component-Driven Architecture',
      description:
        'Building interfaces from modular, reusable components keeps codebases predictable, consistent, and straightforward to scale as products evolve.',
    },
    {
      index: '03',
      title: 'Real-World Readiness',
      description:
        'Good frontend work goes beyond looks—accessibility, clean performance, multilingual support, and thorough testing ensure every interface holds up in real daily use.',
    },
    {
      index: '04',
      title: 'Purposeful Motion',
      description:
        'Motion should guide attention, clarify transitions, and give natural feedback—never distract from the content or get in the way of speed.',
    },
  ] satisfies WorkingPrinciple[],
  craftGroups: [
    {
      id: 'core',
      label: 'Frontend Core',
      summary: 'Foundational web standards and type-safe application logic.',
      items: [
        'Semantic HTML5',
        'CSS3 (Flexbox & Grid)',
        'JavaScript (ES6+)',
        'TypeScript',
        'Responsive Design',
      ],
    },
    {
      id: 'frameworks',
      label: 'Frameworks & UI Architecture',
      summary: 'Composable systems built for clarity across viewports and languages.',
      items: [
        'React.js',
        'Next.js',
        'Tailwind CSS',
        'CSS Modules',
        'Bootstrap',
        'Component-Driven Architecture',
        'Visual Hierarchy',
      ],
    },
    {
      id: 'workflow',
      label: 'Data, Visualization & Workflow',
      summary: 'Tools used across production client systems and collaborative builds.',
      items: [
        'REST API Integration',
        'TanStack Query',
        'Zustand',
        'D3.js / TopoJSON',
        'Playwright E2E',
        'Git & GitHub',
        'Collaborative Workflows',
        'AI-Assisted Development',
      ],
    },
  ] satisfies CraftGroup[],
  cvBridgeNote:
    'View or download my full CV for education, training programs, languages, and complete project details.',
} as const;
