import type { ResumeProse } from './schema.ts';

export const en: ResumeProse = {
  position: 'Senior Associate Developer at Turkish Technology',
  location: 'Istanbul, Türkiye',
  summary:
    'Senior software developer with over a decade of experience in backend and enterprise software, currently Senior Associate Developer at Turkish Technology. Has worked in banking (credit underwriting, cash management) and aviation, mainly with Java and Spring, C# and .NET, Kafka, Couchbase and relational databases. Integrates AI coding tools ({aiTools}) and agentic workflows into day-to-day development to speed up problem-solving, refactoring and testing, while keeping engineering standards and human oversight in place.',

  roles: {
    turkishTechnology: {
      title: 'Senior Associate Developer',
      context: 'Technology company of Turkish Airlines',
      location: 'Istanbul',
      summary: 'Backend development on the Trophy v2 project, as part of the Trophy team.',
      highlights: [
        'Develop Spring applications that keep their data in Couchbase and exchange messages over Kafka.',
        'Deploy these applications on Red Hat OpenShift.',
        'Support the domain team alongside project work.',
        'Use AI-assisted tools day to day for investigation, refactoring, test generation and code review, with every change verified by a person.',
        'Joined in June 2023 as a consultant senior software developer.',
      ],
    },
    ibtech: {
      title: 'Application Engineer',
      context: 'Technology subsidiary of QNB Finansbank',
      location: 'Istanbul',
      summary: 'Senior software developer on the backend of the Cash Management team.',
      highlights: [
        'Contributed to Finans Yıldızı, the web application QNB Finansbank customers use to manage their payments.',
        'Built RESTful web services for its frontend with Java and Spring, on Microsoft SQL Server.',
        'Developed C# and .NET applications for the same team.',
        'Supported the domain team alongside web projects.',
      ],
    },
    turkiyeFinans: {
      title: 'Software Specialist',
      context: 'Participation bank',
      location: 'Istanbul',
      summary: 'Developer in the Underwriting and Collateral team, working in Agile / Scrum.',
      highlights: [
        'Contributed to Underwriting Utilization, a project of about forty people that rebuilt the credit underwriting module around new bank policies and business requirements.',
        'Developed the risk analysis part of that project.',
        'Took part in the Corporate Credits Utilization project.',
        'Designed and developed desktop applications with C# and .NET.',
      ],
    },
    tokmak: {
      title: 'Full-Stack Developer (Intern)',
      context: 'Technology company',
      location: 'Mersin',
      summary: 'Full-time internship covering both frontend and backend.',
      highlights: [
        'Developed Payment Module, a web application that lets farmers pay their recurring irrigation charges online by credit card.',
        'Wrote the backend with Java, Spring MVC, Hibernate and MySQL, using Stripe as the payment API.',
        'Built the frontend with HTML, CSS, Bootstrap, JavaScript and jQuery.',
      ],
    },
  },

  skills: {
    programming: 'Programming languages',
    backend: 'Backend and frameworks',
    integration: 'Messaging and integration',
    data: 'Databases',
    cloud: 'Cloud and delivery',
    observability: 'Observability',
    testing: 'Testing and API tools',
    web: 'Web frontend',
    tools: 'Tools and practices',
    ai: 'AI coding tools',
    explored: 'Also explored',
  },

  terms: {
    restServices: 'RESTful services',
    soapServices: 'SOAP services',
    messageQueues: 'Message queues',
    eventDriven: 'Event-driven messaging',
    smartContracts: 'Smart contracts',
    androidDevelopment: 'Android development',
  },

  ai: {
    name: 'AI-assisted software engineering',
    intro:
      'I use AI coding tools every working day to explore, draft and check faster. The design decisions, the review and the responsibility stay with me.',
    stages: [
      {
        title: 'Before the code',
        items: ['Research and technical problem-solving', 'Architecture exploration', 'Rapid prototyping'],
      },
      {
        title: 'In the code',
        items: [
          'Agentic coding workflows and prompt engineering',
          'Code generation and refactoring',
          'Debugging and troubleshooting',
          'Automating repetitive developer work',
        ],
      },
      {
        title: 'Before it ships',
        items: ['Unit and integration test generation', 'AI-assisted code review', 'Technical documentation'],
      },
    ],
    principle: 'Whatever a tool produces, a person reads it, tests it and answers for it.',
  },

  projects: {
    satir: {
      kind: 'Open source',
      description: 'A Chrome extension that shows the meaning of a word when you double-click it and saves it to your notebook.',
      detail:
        'You can look up a word without switching tabs or losing your place. Satır stores your notebook in the browser, so you can use it without an account. An optional subscription keeps it in sync across devices.',
    },
    courierTracker: {
      kind: 'Open source',
      description: 'A REST API that follows couriers on the move and records when they arrive at a store.',
      detail:
        'Couriers report their position continuously. The hard part is deciding when that counts as an arrival, without counting the same one twice. Each store listens for location events, measures the geodesic distance, and logs an entrance only inside a configurable radius and time window.',
    },
    solutionCube: {
      kind: 'Freelance client work',
      description: 'A scheduled service that brings factory sensor readings into a database the client owns.',
      detail:
        'SolutionCube analyses productivity in factories with rented sensors, so alarm, temperature and energy readings lived in the sensor provider’s system. This service collects them from the provider’s API every day and stores them in MongoDB Atlas.',
    },
    website: {
      name: 'This website',
      kind: 'Open source',
      description: 'A bilingual site and four resume files, all generated from one typed data source.',
      detail:
        'Specified by me and implemented with Claude Code, as a working example of the approach described above. Every change is type-checked, tested in a real browser and scanned for personal data before it is published.',
    },
  },

  education: {
    university: {
      school: 'Yıldız Technical University',
      degree: 'BSc in Computer Engineering',
      location: 'Istanbul',
      note: 'Final-year project: Text Analyzer, a Java desktop application that classified texts as positive or negative with machine learning methods.',
    },
    highSchool: {
      school: 'Yusuf Kalkavan Anatolian High School',
      degree: 'Science track',
      location: 'Mersin',
    },
  },

  languages: [
    { name: 'Turkish', level: 'Native' },
    { name: 'English', level: 'B2' },
  ],
  interests: 'Photography, fitness and healthy living',
};
