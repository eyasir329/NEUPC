/**
 * @file Demo profile data for the redesigned member profile.
 *
 * PLACEHOLDER DATA — nothing here is read from or written to the database.
 * It exists so the full redesigned layout can be reviewed before each
 * section is wired to real tables. Adapted from the developer-profile
 * reference project's initialData.ts.
 *
 * @module demoProfileData
 */

/** Deterministic pseudo-random activity map for the last 365 days. */
function generateActivity(seed) {
  const activity = {};
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const hash = Math.sin(i * seed) * 10000;
    const rand = hash - Math.floor(hash);
    if (rand > 0.7) activity[dateStr] = Math.floor(rand * 5) + 1;
  }
  return activity;
}

export const DEMO_PROFILE = {
  name: 'Eyasir Ahamed',
  username: 'eyasir329',
  email: 'eyasir329@gmail.com',
  phone: '+880 1712-345678',
  location: 'Netrokona, Bangladesh',
  avatarUrl: '',
  university: 'University of Netrokona',
  degree: 'B.Sc. in Computer Science & Engineering',
  session: '2020-21',
  department: 'Computer Science & Engineering',
  studentId: '2021-1-60-016',
  cgpa: 3.51,
  semester: '8th',
  bio: 'Verified Executive Administrator at NEUPC. Experienced in Competitive Programming and web architectures.',
  careerObjective:
    'Aspiring Software Engineer & Active Competitive Programmer with a robust foundation in Data Structures, Algorithms, and Distributed Systems. Dedicated to building highly performant, scalable, and secure backend microservices and full-stack web applications.',

  socials: {
    github: 'https://github.com/eyasir329',
    linkedin: 'https://linkedin.com/in/eyasir329',
    twitter: '_eyasir329',
    facebook: 'eyasir329',
  },

  competitiveHandles: {
    codeforces: 'eyasir329_cf',
    atcoder: 'eyasir329',
    leetcode: 'eyasir329',
    codechef: 'eyasir329',
    hackerrank: 'eyasir329',
    spoj: 'eyasir329',
    cses: '192385',
    vjudge: 'eyasir329',
    topcoder: '',
    kickstart: 'eyasir329',
    hackerearth: '',
    geeksforgeeks: 'eyasir329',
    uva: 'eyasir329',
  },

  participation: [
    { id: 'pt1', title: 'Intra-University Contest Lead Organizer', event: 'NEUPC Programming Fest 2024', date: '2024-04' },
    { id: 'pt2', title: 'Competitive Programming Bootcamp Mentor', event: 'Computer Club Bootcamps', date: '2023-10' },
    { id: 'pt3', title: 'University ICPC Team Member', event: 'Dhaka Regional Site Contests', date: '2023-12' },
    { id: 'pt4', title: 'Lead Panelist Writer & Problem Setter', event: 'Intra-CSE Algorithmic Cup', date: '2024-01' },
    { id: 'pt5', title: 'Open-Source Workshop Speaker', event: 'International Linux Meetup Netrokona', date: '2023-07' },
  ],

  dsa: {
    leetcode: {
      easy: 284,
      easyTotal: 387,
      medium: 382,
      mediumTotal: 504,
      hard: 112,
      hardTotal: 286,
    },
    codeforces: {
      easy: 65,
      easyTotal: 150,
      medium: 110,
      mediumTotal: 300,
      hard: 40,
      hardTotal: 100,
    },
    codechef: {
      easy: 50,
      easyTotal: 120,
      medium: 70,
      mediumTotal: 200,
      hard: 20,
      hardTotal: 80,
    },
    atcoder: {
      easy: 42,
      easyTotal: 100,
      medium: 55,
      mediumTotal: 180,
      hard: 15,
      hardTotal: 60,
    },
  },

  subjectProgress: [
    { id: '1', name: 'Data Structures & Algorithms', percentage: 94, color: 'emerald' },
    { id: '2', name: 'Database Management Systems', percentage: 86, color: 'sky' },
    { id: '3', name: 'Operating Systems', percentage: 78, color: 'amber' },
    { id: '4', name: 'Computer Networks', percentage: 82, color: 'indigo' },
    { id: '5', name: 'Object-Oriented Programming', percentage: 90, color: 'emerald' },
    { id: '6', name: 'Theory of Computation', percentage: 72, color: 'rose' },
    { id: '7', name: 'Software Engineering', percentage: 88, color: 'sky' },
    { id: '8', name: 'Artificial Intelligence', percentage: 80, color: 'purple' },
    { id: '9', name: 'Compiler Design', percentage: 74, color: 'amber' },
    { id: '10', name: 'Computer Architecture', percentage: 76, color: 'indigo' },
  ],

  // Problem-solving broken down by algorithmic topic. `solved`/`total` drive
  // the summary bar; `problems` is the drill-down list revealed when a topic
  // is expanded. DEMO DATA — replace with real per-topic submissions.
  topicStats: [
    {
      id: 't1',
      name: 'Dynamic Programming',
      solved: 42,
      total: 60,
      color: 'emerald',
      problems: [
        { id: 'p1', title: 'Coin Change', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/coin-change/', solvedAt: '2026-05-12' },
        { id: 'p2', title: 'Edit Distance', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/edit-distance/', solvedAt: '2026-05-04' },
        { id: 'p3', title: 'House Robber II', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/house-robber-ii/', solvedAt: '2026-04-28' },
        { id: 'p4', title: 'Longest Increasing Subsequence', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-increasing-subsequence/', solvedAt: '2026-04-19' },
        { id: 'p5', title: 'Vacations', difficulty: 'Medium', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/699/C', solvedAt: '2026-04-08' },
      ],
    },
    {
      id: 't2',
      name: 'Graphs & Trees',
      solved: 38,
      total: 55,
      color: 'sky',
      problems: [
        { id: 'p6', title: 'Number of Islands', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/number-of-islands/', solvedAt: '2026-05-18' },
        { id: 'p7', title: 'Course Schedule II', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/course-schedule-ii/', solvedAt: '2026-05-09' },
        { id: 'p8', title: 'Word Ladder', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/word-ladder/', solvedAt: '2026-04-22' },
        { id: 'p9', title: 'Labyrinth', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1193', solvedAt: '2026-04-11' },
      ],
    },
    {
      id: 't3',
      name: 'Binary Search',
      solved: 29,
      total: 36,
      color: 'amber',
      problems: [
        { id: 'p10', title: 'Search in Rotated Sorted Array', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', solvedAt: '2026-05-20' },
        { id: 'p11', title: 'Median of Two Sorted Arrays', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/median-of-two-sorted-arrays/', solvedAt: '2026-05-02' },
        { id: 'p12', title: 'Factory Machines', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1620', solvedAt: '2026-04-15' },
      ],
    },
    {
      id: 't4',
      name: 'Greedy',
      solved: 34,
      total: 48,
      color: 'rose',
      problems: [
        { id: 'p13', title: 'Jump Game II', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/jump-game-ii/', solvedAt: '2026-05-15' },
        { id: 'p14', title: 'Task Scheduler', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/task-scheduler/', solvedAt: '2026-04-30' },
        { id: 'p15', title: 'Movie Festival', difficulty: 'Easy', platform: 'CSES', url: 'https://cses.fi/problemset/task/1629', solvedAt: '2026-04-06' },
      ],
    },
    {
      id: 't5',
      name: 'Number Theory',
      solved: 21,
      total: 40,
      color: 'purple',
      problems: [
        { id: 'p16', title: 'Count Primes', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/count-primes/', solvedAt: '2026-05-06' },
        { id: 'p17', title: 'Common Divisors', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1081', solvedAt: '2026-04-24' },
      ],
    },
    {
      id: 't6',
      name: 'Strings',
      solved: 26,
      total: 42,
      color: 'indigo',
      problems: [
        { id: 'p18', title: 'Longest Palindromic Substring', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-palindromic-substring/', solvedAt: '2026-05-11' },
        { id: 'p19', title: 'Minimum Window Substring', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/minimum-window-substring/', solvedAt: '2026-04-17' },
        { id: 'p20', title: 'String Matching', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1753', solvedAt: '2026-04-02' },
      ],
    },
  ],

  codingProfiles: [
    { id: 'p1', platform: 'LeetCode', handle: 'eyasir329', url: 'https://leetcode.com/eyasir329', rating: '2042 Guardian', solved: 778, color: '#fbbf24' },
    { id: 'p2', platform: 'Codeforces', handle: 'eyasir329', url: 'https://codeforces.com/profile/eyasir329', rating: '1412 Specialist', solved: 215, color: '#ef4444' },
    { id: 'p3', platform: 'CodeChef', handle: 'eyasir329', url: 'https://www.codechef.com/users/eyasir329', rating: '3★ Rating 1680', solved: 140, color: '#fb923c' },
    { id: 'p4', platform: 'AtCoder', handle: 'eyasir329', url: 'https://atcoder.jp/users/eyasir329', rating: '945 (Green)', solved: 112, color: '#38bdf8' },
  ],

  contests: [
    { id: 'c1', host: 'LeetCode', name: 'Weekly Contest 392', rank: '312nd / 22,000', rating: '+36' },
    { id: 'c2', host: 'Codeforces', name: 'Div. 2 Round 942', rank: '891st / 14,300', rating: '+55' },
    { id: 'c3', host: 'LeetCode', name: 'Biweekly Contest 124', rank: '184th / 19,500', rating: '+41' },
    { id: 'c4', host: 'CodeChef', name: 'Starters 121 (Div. 2)', rank: '105th / 8,200', rating: '+82' },
    { id: 'c5', host: 'AtCoder', name: 'Beginner Contest 342', rank: '223rd / 11,100', rating: '+48' },
    { id: 'c6', host: 'Codeforces', name: 'Div. 3 Round 912', rank: '94th / 18,700', rating: '+122' },
    { id: 'c7', host: 'LeetCode', name: 'Weekly Contest 380', rank: '280th / 21,300', rating: '+38' },
    { id: 'c8', host: 'CodeChef', name: 'Starters 115 (Div. 2)', rank: '74th / 7,900', rating: '+95' },
  ],

  projects: [
    { id: 'prj1', title: 'Interactive DSA Sandbox', desc: 'A node-graph custom compiler visualizing pathfinding, sorting algorithms, and heap binary trees on interactive canvas boards.', url: 'https://github.com/eyasir329/dsa-sandbox', stars: 112, tags: ['React', 'HTML5 Canvas', 'TS'] },
    { id: 'prj2', title: 'Smart-Proxy API Gateway', desc: 'An ultra-fast client-side caching proxy gateway written for REST APIs in Express with auto TLS cert generators.', url: 'https://github.com/eyasir329/smart-proxy', stars: 84, tags: ['NodeJS', 'Express', 'Redis'] },
    { id: 'prj3', title: 'Markdown Canvas Notes', desc: 'A sleek, rich text editor that maps notes in bidirectional links with local directory synchronization.', url: 'https://github.com/eyasir329/markdown-notes', stars: 56, tags: ['Vite', 'React', 'Local Storage'] },
    { id: 'prj4', title: 'Distributed Log Consumator', desc: 'A fault-tolerant message queue built in Golang featuring atomic commit logs, client partitioning, and persistent raft replication.', url: 'https://github.com/eyasir329/dist-log', stars: 92, tags: ['Go', 'Raft', 'Protobuf'] },
    { id: 'prj5', title: 'AtCoder Submissions Bot', desc: 'An autonomous CLI and Slack bot automating pretest running, speed-up feedback, and template pre-rendering in Rust.', url: 'https://github.com/eyasir329/ac-bot', stars: 38, tags: ['Rust', 'AtCoder API', 'CLI'] },
    { id: 'prj6', title: 'WebRTC Collaborative Whiteboard', desc: 'A secure peer-to-peer real-time whiteboard canvas optimized for high-performance sketch syncing and low latency audio.', url: 'https://github.com/eyasir329/p2p-whiteboard', stars: 45, tags: ['WebRTC', 'TypeScript', 'Canvas'] },
  ],

  achievements: [
    { id: 'a1', title: 'Guardian Rank (Top 1.5% in LeetCode)', issuer: 'LeetCode', date: '2024-03', description: 'Achieved 2042 contest rating on LeetCode.' },
    { id: 'a2', title: 'Specialist Rank (Codeforces)', issuer: 'Codeforces', date: '2024-05', description: 'Reached max rating of 1412.' },
    { id: 'a3', title: '3-Star Rating (CodeChef)', issuer: 'CodeChef', date: '2024-02', description: 'Reached rating of 1680.' },
    { id: 'a4', title: '9th Place in National DevHackathon', issuer: 'National CP Community', date: '2023-11', description: 'Developed a distributed load balancer system in 24 hours.' },
    { id: 'a5', title: 'ACM ICPC Preliminaries Honorable Mention', issuer: 'ICPC Committee', date: '2023-09', description: 'Solved 6 complex algorithmic problems with the university main team.' },
    { id: 'a6', title: 'Academic Excellence Honors Award', issuer: 'University of Netrokona', date: '2024-01', description: 'Highest CGPA honors in the CSE core curriculum.' },
  ],

  certificates: [
    { id: 'crt1', title: 'Advanced Data Structures & Algorithms', issuer: 'Coursera (Princeton University)', date: '2023-08', url: 'https://coursera.org' },
    { id: 'crt2', title: 'Meta Front-End Developer Professional Certificate', issuer: 'Meta', date: '2023-11', url: 'https://coursera.org' },
    { id: 'crt3', title: 'AWS Certified Solutions Architect – Associate', issuer: 'Amazon Web Services', date: '2024-02', url: 'https://aws.amazon.com' },
    { id: 'crt4', title: 'Google Advanced Data Analytics Certificate', issuer: 'Google (Coursera)', date: '2023-05', url: 'https://coursera.org' },
    { id: 'crt5', title: 'HackerRank Problem Solving (Advanced)', issuer: 'HackerRank', date: '2023-10', url: 'https://hackerrank.com' },
  ],

  offlineParticipation: [
    { id: 'op1', role: 'Team Captain (NET_Zero_One)', event: 'ACM ICPC Dhaka Regional Site Contest', type: 'ICPC', rank: 'Rank 48th / 240', date: '2023-11', venue: 'UAP, Dhaka' },
    { id: 'op2', role: 'Contestant', event: 'SUST National IUPC 2024', type: 'IUPC', rank: 'Rank 34th / 180', date: '2024-03', venue: 'SUST, Sylhet' },
    { id: 'op3', role: 'Runner-up Winner', event: 'National Hackathon — Smart Village Initiative', type: 'Hackathon', rank: '2nd Place', date: '2023-12', venue: 'BCC, Dhaka' },
    { id: 'op4', role: 'Team Lead', event: 'BUET IUPC Competitive Programming Contest', type: 'IUPC', rank: 'Rank 52nd / 195', date: '2023-09', venue: 'BUET, Dhaka' },
    { id: 'op5', role: 'CTF Player', event: 'DU Capture The Flag Cyber Security Quest', type: 'CTF', rank: 'Rank 12th / 90', date: '2023-10', venue: 'Dhaka University' },
    { id: 'op6', role: 'Contestant', event: 'CUET National IUPC 2023', type: 'IUPC', rank: 'Rank 28th / 150', date: '2023-08', venue: 'CUET, Chittagong' },
  ],

  workExperience: [
    {
      id: 'we1',
      role: 'Full-Stack Developer Intern',
      company: 'TechNovation Labs',
      type: 'Internship',
      startDate: '2023-12',
      endDate: '2024-03',
      location: 'Dhaka, Bangladesh',
      description: [
        'Designed and implemented modular microservices and API endpoints using Express and Node.js to ingest and process high-throughput data.',
        'Developed real-time analytics dashboards with React, Tailwind CSS, and Recharts, lowering initial load latencies by 35%.',
      ],
      skills: ['React', 'Node.js', 'Express', 'Tailwind CSS', 'Recharts'],
    },
    {
      id: 'we2',
      role: 'Backend Engineering Apprentice',
      company: 'Open-Source Lab Netrokona',
      type: 'Part-time',
      startDate: '2023-06',
      endDate: '2023-11',
      location: 'Netrokona, Bangladesh',
      description: [
        'Maintained distributed PostgreSQL schemas, automated migrations, and integrated secure token-based OAuth and session authentication.',
        'Refactored legacy codebase models into robust TypeScript structures, preventing compile-time and production container errors.',
      ],
      skills: ['PostgreSQL', 'TypeScript', 'Docker', 'OAuth'],
    },
    {
      id: 'we3',
      role: 'Undergraduate Technical Assistant',
      company: 'University of Netrokona',
      type: 'Part-time',
      startDate: '2024-01',
      endDate: 'Present',
      location: 'Netrokona, Bangladesh',
      description: [
        'Conducted laboratory demonstrations covering Data Structures & Algorithms, OOP, and Operating Systems.',
        'Automated code reviews and assignment grading using Bash scripts, GCC compilers, and Docker sandbox containers.',
      ],
      skills: ['C++', 'Shell Scripting', 'Docker', 'Linux'],
    },
  ],

  researchExperience: [
    {
      id: 'res1',
      role: 'Undergraduate Research Assistant',
      institution: 'University of Netrokona, CSE Department',
      supervisor: 'Dr. Md. Ashraful Islam, Associate Professor',
      startDate: 'July 2023',
      endDate: 'Present',
      description: [
        'Formulating novel heuristics for the Multi-Objective Vehicle Routing Problem using genetic algorithms and dynamic programming pruning.',
        'Analyzing performance benchmarks of spatial index structures on geospatial databases, achieving a 15% latency reduction.',
      ],
      skills: ['Algorithms', 'Optimization', 'LaTeX', 'Python'],
    },
    {
      id: 'res2',
      role: 'Research Intern — Computer Vision',
      institution: 'Bioinformatics & ML Lab, University of Dhaka',
      supervisor: 'Dr. Shamim Akhter',
      startDate: 'January 2023',
      endDate: 'June 2023',
      description: [
        'Designed lightweight U-Net CNN architectures for segmenting satellite imagery used in river erosion prediction systems.',
        'Preprocessed large-scale datasets and streamlined CNN training with PyTorch Lightning.',
      ],
      skills: ['PyTorch', 'Computer Vision', 'Image Segmentation'],
    },
  ],

  publications: [
    {
      id: 'pub1',
      title: 'An Optimization Framework for Multi-Objective Vehicle Routing under Dynamic Road Constraints',
      authors: 'Eyasir Ahamed, S. M. Farhan, Md. Ashraful Islam',
      journalOrConference: 'IEEE International Conference on Advanced Computing & Communications',
      date: 'December 2024',
      doiOrUrl: 'https://doi.org/10.1109/ICACC.2024.100984',
      status: 'Accepted',
      description:
        'Proposes an augmented genetic algorithm integrated with a state-space pruning mechanism supporting real-time traffic updates.',
    },
    {
      id: 'pub2',
      title: 'Lightweight Convolutional Architectures for Real-Time Semantic Segmentation of Satellite Imagery',
      authors: 'Eyasir Ahamed, Shamim Akhter',
      journalOrConference: 'Springer Journal of Intelligent Systems & Applications',
      date: 'April 2024',
      doiOrUrl: 'https://link.springer.com/journal/12345',
      status: 'Published',
      description:
        'Demonstrates a U-Net adaptation with depthwise separable convolutions achieving 92.4% mIoU while reducing parameters by 4x.',
    },
  ],

  education: [
    { id: 'edu1', level: 'University', institution: 'University of Netrokona', degree: 'B.Sc. in Computer Science & Engineering', result: 'CGPA: 3.51 / 4.00', period: '2020 — Present' },
    { id: 'edu2', level: 'College', institution: 'Netrokona Govt. College', degree: 'Higher Secondary Certificate (HSC) — Science', result: 'GPA: 5.00 / 5.00', period: '2018 — 2020' },
    { id: 'edu3', level: 'School', institution: 'Netrokona Govt. High School', degree: 'Secondary School Certificate (SSC) — Science', result: 'GPA: 5.00 / 5.00', period: '2013 — 2018' },
  ],

  references: [
    { id: 'ref1', name: 'Dr. Md. Ashraful Islam', designation: 'Professor & Department Head', institution: 'CSE, University of Netrokona', email: 'ashraful.cse@un.edu.bd', phone: '+880-1712-345678' },
    { id: 'ref2', name: 'S. M. Farhan', designation: 'Software Architect & Engineering Lead', institution: 'TechNovation Labs, Dhaka', email: 'farhan.arch@technovation.com', phone: '+880-1911-987654' },
  ],

  extracurriculars: [
    'Executive Committee Member & Administrator at NEUPC, organizing coding contests.',
    'Lead Site Volunteer for national collegiate programming contest preparations.',
    'Active Mentor conducting weekly C++ syntax and logic workshops for freshmen.',
  ],

  hobbies: [
    'Competitive Programming',
    'Technical Blog Writing',
    'Open Source Contributions',
    'Playing Acoustic Guitar',
    'Reading Philosophy & Non-Fiction',
    'Nature Photography',
  ],

  skills: ['C', 'C++', 'Java', 'Python', 'JavaScript', 'TypeScript', 'Go', 'Rust', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'Docker', 'GraphQL'],

  areasOfInterest: ['competitive-programming', 'ai-ml', 'llm', 'full-stack-web-development', 'distributed-systems', 'cloud-infrastructure'],

  todolist: [
    { id: 't1', text: 'Solve 3 medium LeetCode problems on Dynamic Programming', completed: true },
    { id: 't2', text: 'Complete OS assignment on process synchronization', completed: true },
    { id: 't3', text: 'Participate in Codeforces Round Division 2', completed: false },
    { id: 't4', text: 'Revise Segment Tree implementation & lazy propagation', completed: false },
  ],

  courses: [
    { id: 'crs1', title: 'MIT 6.006: Introduction to Algorithms', platform: 'MIT OCW', totalMinutes: 320, targetMinutes: 1200 },
    { id: 'crs2', title: 'React & Next.js Production Blueprint', platform: 'Udemy', totalMinutes: 480, targetMinutes: 900 },
    { id: 'crs3', title: 'System Design Fundamentals', platform: 'YouTube', totalMinutes: 180, targetMinutes: 600 },
  ],

  quickStats: { totalSolved: 1245, currentStreak: 14, longestStreak: 47, totalContests: 86 },

  activity: {
    leetcode: generateActivity(3.2),
    codeforces: generateActivity(1.5),
    codechef: generateActivity(2.1),
    atcoder: generateActivity(2.8),
    github: generateActivity(4.1),
    todolist: generateActivity(1.8),
    courseWatchTime: generateActivity(2.6),
  },
};
