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
  /* Up to 20 topics, up to 10 solved problems per topic, each shown in the
     widget as a comma-separated chip row. The wide shape of this object
     (10 problem entries per topic) makes the comma-separated rendering
     visible — a one-or-two-entry list wouldn't exercise the layout. */
  /* Topic mastery demo — exactly 20 topics, 10 solved problems each, every
     problem linking to its source. The widget caps rendering at 20 topics
     × 10 problems, so the demo now matches the cap exactly. */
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
        { id: 'p6', title: 'Stone Game', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/stone-game/', solvedAt: '2026-03-30' },
        { id: 'p7', title: 'Burst Balloons', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/burst-balloons/', solvedAt: '2026-03-22' },
        { id: 'p8', title: 'Stockfish Tournament', difficulty: 'Hard', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/839/E', solvedAt: '2026-03-15' },
        { id: 'p9', title: 'Palindromic Substrings', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/palindromic-substrings/', solvedAt: '2026-03-04' },
        { id: 'p10', title: 'Partition Equal Subset', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/partition-equal-subset-sum/', solvedAt: '2026-02-24' },
      ],
    },
    {
      id: 't2',
      name: 'Graphs & Trees',
      solved: 38,
      total: 55,
      color: 'sky',
      problems: [
        { id: 'p11', title: 'Number of Islands', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/number-of-islands/', solvedAt: '2026-05-18' },
        { id: 'p12', title: 'Course Schedule II', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/course-schedule-ii/', solvedAt: '2026-05-09' },
        { id: 'p13', title: 'Word Ladder', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/word-ladder/', solvedAt: '2026-04-22' },
        { id: 'p14', title: 'Labyrinth', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1193', solvedAt: '2026-04-11' },
        { id: 'p15', title: 'Shortest Path', difficulty: 'Easy', platform: 'CSES', url: 'https://cses.fi/problemset/task/1671', solvedAt: '2026-04-03' },
        { id: 'p16', title: 'Critical Links', difficulty: 'Hard', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/1000/E', solvedAt: '2026-03-26' },
        { id: 'p17', title: 'Network Delay', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/network-delay-time/', solvedAt: '2026-03-19' },
        { id: 'p18', title: 'Cut the Tree', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1675', solvedAt: '2026-03-11' },
        { id: 'p19', title: 'Minimum Spanning Tree', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/min-cost-to-connect-all-points/', solvedAt: '2026-03-02' },
        { id: 'p20', title: 'Cheapest Flights', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/', solvedAt: '2026-02-22' },
      ],
    },
    {
      id: 't3',
      name: 'Binary Search',
      solved: 29,
      total: 36,
      color: 'amber',
      problems: [
        { id: 'p21', title: 'Search in Rotated Sorted Array', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', solvedAt: '2026-05-20' },
        { id: 'p22', title: 'Median of Two Sorted Arrays', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/median-of-two-sorted-arrays/', solvedAt: '2026-05-02' },
        { id: 'p23', title: 'Factory Machines', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1620', solvedAt: '2026-04-15' },
        { id: 'p24', title: 'Koko Eating Bananas', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/koko-eating-bananas/', solvedAt: '2026-04-02' },
        { id: 'p25', title: 'Aggressive Cows', difficulty: 'Hard', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/1660/C', solvedAt: '2026-03-21' },
        { id: 'p26', title: 'Minimum Days to Bloom', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/minimum-number-of-days-to-make-m-bouquets/', solvedAt: '2026-03-10' },
        { id: 'p27', title: 'Building Bridges', difficulty: 'Hard', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/1665/C', solvedAt: '2026-03-02' },
        { id: 'p28', title: 'Time Based Key-Value Store', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/time-based-key-value-store/', solvedAt: '2026-02-21' },
        { id: 'p29', title: 'Find First and Last Position', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/', solvedAt: '2026-02-12' },
        { id: 'p30', title: 'Book Allocation', difficulty: 'Hard', platform: 'CSES', url: 'https://cses.fi/problemset/task/1621', solvedAt: '2026-02-03' },
      ],
    },
    {
      id: 't4',
      name: 'Greedy',
      solved: 34,
      total: 48,
      color: 'rose',
      problems: [
        { id: 'p31', title: 'Jump Game II', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/jump-game-ii/', solvedAt: '2026-05-15' },
        { id: 'p32', title: 'Task Scheduler', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/task-scheduler/', solvedAt: '2026-04-30' },
        { id: 'p33', title: 'Movie Festival', difficulty: 'Easy', platform: 'CSES', url: 'https://cses.fi/problemset/task/1629', solvedAt: '2026-04-06' },
        { id: 'p34', title: 'Gas Station', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/gas-station/', solvedAt: '2026-03-25' },
        { id: 'p35', title: 'Candy Distribution', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/candy/', solvedAt: '2026-03-14' },
        { id: 'p36', title: 'Sticker Collector', difficulty: 'Medium', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/1097/C', solvedAt: '2026-03-06' },
        { id: 'p37', title: 'Queue Reorder', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/daily-temperatures/', solvedAt: '2026-02-26' },
        { id: 'p38', title: 'Restaurant Customers', difficulty: 'Easy', platform: 'CSES', url: 'https://cses.fi/problemset/task/1619', solvedAt: '2026-02-18' },
        { id: 'p39', title: 'Two City Scheduling', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/two-city-scheduling/', solvedAt: '2026-02-09' },
        { id: 'p40', title: 'Assign Cookies', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/assign-cookies/', solvedAt: '2026-01-30' },
      ],
    },
    {
      id: 't5',
      name: 'Number Theory',
      solved: 21,
      total: 40,
      color: 'purple',
      problems: [
        { id: 'p41', title: 'Count Primes', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/count-primes/', solvedAt: '2026-05-06' },
        { id: 'p42', title: 'Common Divisors', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1081', solvedAt: '2026-04-24' },
        { id: 'p43', title: 'Modular Exponentiation', difficulty: 'Easy', platform: 'CSES', url: 'https://cses.fi/problemset/task/1095', solvedAt: '2026-04-08' },
        { id: 'p44', title: 'Euler Totient', difficulty: 'Medium', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/1295/D', solvedAt: '2026-03-22' },
        { id: 'p45', title: 'Mod Inverse', difficulty: 'Easy', platform: 'CSES', url: 'https://cses.fi/problemset/task/1083', solvedAt: '2026-03-09' },
        { id: 'p46', title: 'Chinese Remainder', difficulty: 'Hard', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/687/B', solvedAt: '2026-02-25' },
        { id: 'p47', title: 'Greatest Common Divisor', difficulty: 'Easy', platform: 'CSES', url: 'https://cses.fi/problemset/task/1618', solvedAt: '2026-02-15' },
        { id: 'p48', title: 'Prime Multiples', difficulty: 'Medium', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/154/B', solvedAt: '2026-02-04' },
        { id: 'p49', title: 'Fibonacci Modulo', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1722', solvedAt: '2026-01-25' },
        { id: 'p50', title: 'Divisor Analysis', difficulty: 'Hard', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/1036/E', solvedAt: '2026-01-16' },
      ],
    },
    {
      id: 't6',
      name: 'Strings',
      solved: 26,
      total: 42,
      color: 'indigo',
      problems: [
        { id: 'p51', title: 'Longest Palindromic Substring', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-palindromic-substring/', solvedAt: '2026-05-11' },
        { id: 'p52', title: 'Minimum Window Substring', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/minimum-window-substring/', solvedAt: '2026-04-17' },
        { id: 'p53', title: 'String Matching', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1753', solvedAt: '2026-04-02' },
        { id: 'p54', title: 'Longest Repeating Character', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-repeating-character-replacement/', solvedAt: '2026-03-19' },
        { id: 'p55', title: 'Group Anagrams', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/group-anagrams/', solvedAt: '2026-03-08' },
        { id: 'p56', title: 'Word Break', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/word-break/', solvedAt: '2026-02-21' },
        { id: 'p57', title: 'Distinct Substrings', difficulty: 'Hard', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/613/A', solvedAt: '2026-02-14' },
        { id: 'p58', title: 'Valid Anagram', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/valid-anagram/', solvedAt: '2026-02-05' },
        { id: 'p59', title: 'Longest Common Prefix', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-common-prefix/', solvedAt: '2026-01-26' },
        { id: 'p60', title: 'Minimum Remove Valid Parens', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/minimum-remove-to-make-valid-parentheses/', solvedAt: '2026-01-18' },
      ],
    },
    {
      id: 't7',
      name: 'Sliding Window',
      solved: 24,
      total: 32,
      color: 'emerald',
      problems: [
        { id: 'p61', title: 'Longest Substring Without Repeats', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', solvedAt: '2026-05-19' },
        { id: 'p62', title: 'Minimum Size Subarray Sum', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/minimum-size-subarray-sum/', solvedAt: '2026-05-04' },
        { id: 'p63', title: 'Sliding Window Maximum', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/sliding-window-maximum/', solvedAt: '2026-04-22' },
        { id: 'p64', title: 'Permutation in String', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/permutation-in-string/', solvedAt: '2026-04-10' },
        { id: 'p65', title: 'Fruit Into Baskets', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/fruit-into-baskets/', solvedAt: '2026-03-28' },
        { id: 'p66', title: 'Length of Longest Subarray', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/length-of-longest-subarray-with-at-most-k-frequency/', solvedAt: '2026-03-15' },
        { id: 'p67', title: 'Subarray Sums Divisible by K', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/subarray-sums-divisible-by-k/', solvedAt: '2026-03-02' },
        { id: 'p68', title: 'Longest Repeating Character', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-repeating-character-replacement/', solvedAt: '2026-02-19' },
        { id: 'p69', title: 'Substring Concatenation', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/substring-with-concatenation-of-all-words/', solvedAt: '2026-02-07' },
        { id: 'p70', title: 'Max Consecutive Ones III', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/max-consecutive-ones-iii/', solvedAt: '2026-01-28' },
      ],
    },
    {
      id: 't8',
      name: 'Linked Lists',
      solved: 22,
      total: 30,
      color: 'sky',
      problems: [
        { id: 'p71', title: 'Reverse Linked List', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/reverse-linked-list/', solvedAt: '2026-05-13' },
        { id: 'p72', title: 'Merge Two Sorted Lists', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/merge-two-sorted-lists/', solvedAt: '2026-04-29' },
        { id: 'p73', title: 'LRU Cache', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/lru-cache/', solvedAt: '2026-04-16' },
        { id: 'p74', title: 'Linked List Cycle II', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/linked-list-cycle-ii/', solvedAt: '2026-04-04' },
        { id: 'p75', title: 'Reorder List', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/reorder-list/', solvedAt: '2026-03-22' },
        { id: 'p76', title: 'Copy List with Random Pointer', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/copy-list-with-random-pointer/', solvedAt: '2026-03-08' },
        { id: 'p77', title: 'Remove Nth Node From End', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/', solvedAt: '2026-02-25' },
        { id: 'p78', title: 'Add Two Numbers', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/add-two-numbers/', solvedAt: '2026-02-14' },
        { id: 'p79', title: 'Reverse Nodes in k-Group', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/reverse-nodes-in-k-group/', solvedAt: '2026-02-03' },
        { id: 'p80', title: 'Flatten Multilevel List', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/flatten-a-multilevel-doubly-linked-list/', solvedAt: '2026-01-22' },
      ],
    },
    {
      id: 't9',
      name: 'Recursion & Backtracking',
      solved: 30,
      total: 44,
      color: 'amber',
      problems: [
        { id: 'p81', title: 'N-Queens', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/n-queens/', solvedAt: '2026-05-21' },
        { id: 'p82', title: 'Subsets', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/subsets/', solvedAt: '2026-05-08' },
        { id: 'p83', title: 'Permutations', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/permutations/', solvedAt: '2026-04-26' },
        { id: 'p84', title: 'Word Search', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/word-search/', solvedAt: '2026-04-13' },
        { id: 'p85', title: 'Letter Combinations', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/letter-combinations-of-a-phone-number/', solvedAt: '2026-03-30' },
        { id: 'p86', title: 'Rat in Maze', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1623', solvedAt: '2026-03-17' },
        { id: 'p87', title: 'Knight Tour', difficulty: 'Hard', platform: 'CSES', url: 'https://cses.fi/problemset/task/1649', solvedAt: '2026-03-04' },
        { id: 'p88', title: 'Sudoku Solver', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/sudoku-solver/', solvedAt: '2026-02-21' },
        { id: 'p89', title: 'Combination Sum II', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/combination-sum-ii/', solvedAt: '2026-02-09' },
        { id: 'p90', title: 'Palindrome Partitioning', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/palindrome-partitioning/', solvedAt: '2026-01-29' },
      ],
    },
    {
      id: 't10',
      name: 'Sorting',
      solved: 18,
      total: 24,
      color: 'rose',
      problems: [
        { id: 'p91', title: 'Largest Number', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/largest-number/', solvedAt: '2026-05-18' },
        { id: 'p92', title: 'Counting Sort', difficulty: 'Easy', platform: 'CSES', url: 'https://cses.fi/problemset/task/1622', solvedAt: '2026-05-01' },
        { id: 'p93', title: 'Max Subarray', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/maximum-subarray/', solvedAt: '2026-04-19' },
        { id: 'p94', title: 'Kth Largest Element', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', solvedAt: '2026-04-07' },
        { id: 'p95', title: 'Merge Intervals', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/merge-intervals/', solvedAt: '2026-03-23' },
        { id: 'p96', title: 'Three Way Sort', difficulty: 'Medium', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/1660/A', solvedAt: '2026-03-09' },
        { id: 'p97', title: 'Wiggle Sort II', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/wiggle-sort-ii/', solvedAt: '2026-02-23' },
        { id: 'p98', title: 'H-Index', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/h-index/', solvedAt: '2026-02-11' },
        { id: 'p99', title: 'Sort Colors', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/sort-colors/', solvedAt: '2026-01-30' },
        { id: 'p100', title: 'Custom Sort String', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/custom-sort-string/', solvedAt: '2026-01-21' },
      ],
    },
    {
      id: 't11',
      name: 'Stacks & Queues',
      solved: 16,
      total: 22,
      color: 'indigo',
      problems: [
        { id: 'p101', title: 'Min Stack', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/min-stack/', solvedAt: '2026-05-12' },
        { id: 'p102', title: 'Valid Parentheses', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/valid-parentheses/', solvedAt: '2026-04-28' },
        { id: 'p103', title: 'Largest Rectangle in Histogram', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/', solvedAt: '2026-04-15' },
        { id: 'p104', title: 'Sliding Window Maximum', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/sliding-window-maximum/', solvedAt: '2026-04-02' },
        { id: 'p105', title: 'Stock Span', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/online-stock-span/', solvedAt: '2026-03-21' },
        { id: 'p106', title: 'Asteroid Collision', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/asteroid-collision/', solvedAt: '2026-03-10' },
        { id: 'p107', title: 'Next Greater Element', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1647', solvedAt: '2026-02-28' },
        { id: 'p108', title: 'Decode String', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/decode-string/', solvedAt: '2026-02-18' },
        { id: 'p109', title: 'Simplify Path', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/simplify-path/', solvedAt: '2026-02-07' },
        { id: 'p110', title: 'Implement Queue Using Stacks', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/implement-queue-using-stacks/', solvedAt: '2026-01-28' },
      ],
    },
    {
      id: 't12',
      name: 'Bit Manipulation',
      solved: 14,
      total: 20,
      color: 'purple',
      problems: [
        { id: 'p111', title: 'Single Number', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/single-number/', solvedAt: '2026-05-09' },
        { id: 'p112', title: 'Power of Two', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/power-of-two/', solvedAt: '2026-04-25' },
        { id: 'p113', title: 'Bitwise AND Range', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/bitwise-and-of-numbers-range/', solvedAt: '2026-04-12' },
        { id: 'p114', title: 'XOR Queries', difficulty: 'Medium', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/1660/E', solvedAt: '2026-04-01' },
        { id: 'p115', title: 'Missing Number', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/missing-number/', solvedAt: '2026-03-19' },
        { id: 'p116', title: 'Total Hamming Distance', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/total-hamming-distance/', solvedAt: '2026-03-07' },
        { id: 'p117', title: 'Reverse Bits', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/reverse-bits/', solvedAt: '2026-02-23' },
        { id: 'p118', title: 'Counting Bits', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/counting-bits/', solvedAt: '2026-02-12' },
        { id: 'p119', title: 'Subsets XOR Sum', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/sum-of-all-subset-xor-totals/', solvedAt: '2026-02-02' },
        { id: 'p120', title: 'Bitwise Complement', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/complement-of-base-10-integer/', solvedAt: '2026-01-22' },
      ],
    },
    {
      id: 't13',
      name: 'Hashing',
      solved: 19,
      total: 28,
      color: 'emerald',
      problems: [
        { id: 'p121', title: 'Two Sum', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/two-sum/', solvedAt: '2026-05-17' },
        { id: 'p122', title: 'Subarray Sum Equals K', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/subarray-sum-equals-k/', solvedAt: '2026-05-02' },
        { id: 'p123', title: 'Longest Consecutive Sequence', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-consecutive-sequence/', solvedAt: '2026-04-20' },
        { id: 'p124', title: 'Word Pattern', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/word-pattern/', solvedAt: '2026-04-08' },
        { id: 'p125', title: 'Contains Duplicate', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/contains-duplicate/', solvedAt: '2026-03-25' },
        { id: 'p126', title: 'LRU Cache', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/lru-cache/', solvedAt: '2026-03-12' },
        { id: 'p127', title: 'Insert Delete GetRandom O(1)', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/insert-delete-getrandom-o1/', solvedAt: '2026-02-27' },
        { id: 'p128', title: 'First Missing Positive', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/first-missing-positive/', solvedAt: '2026-02-15' },
        { id: 'p129', title: 'Happy Number', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/happy-number/', solvedAt: '2026-02-04' },
        { id: 'p130', title: 'Isomorphic Strings', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/isomorphic-strings/', solvedAt: '2026-01-25' },
      ],
    },
    {
      id: 't14',
      name: 'Tree Traversals',
      solved: 26,
      total: 38,
      color: 'sky',
      problems: [
        { id: 'p131', title: 'Maximum Depth of Binary Tree', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/', solvedAt: '2026-05-15' },
        { id: 'p132', title: 'Validate BST', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/validate-binary-search-tree/', solvedAt: '2026-05-01' },
        { id: 'p133', title: 'Lowest Common Ancestor', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/', solvedAt: '2026-04-19' },
        { id: 'p134', title: 'Binary Tree Level Order', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', solvedAt: '2026-04-06' },
        { id: 'p135', title: 'Serialize Deserialize Tree', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/', solvedAt: '2026-03-23' },
        { id: 'p136', title: 'Invert Binary Tree', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/invert-binary-tree/', solvedAt: '2026-03-09' },
        { id: 'p137', title: 'Tree Diameter', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1131', solvedAt: '2026-02-23' },
        { id: 'p138', title: 'Kth Smallest in BST', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/', solvedAt: '2026-02-10' },
        { id: 'p139', title: 'Path Sum III', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/path-sum-iii/', solvedAt: '2026-01-29' },
        { id: 'p140', title: 'Balanced Binary Tree', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/balanced-binary-tree/', solvedAt: '2026-01-19' },
      ],
    },
    {
      id: 't15',
      name: 'Two Pointers',
      solved: 23,
      total: 30,
      color: 'amber',
      problems: [
        { id: 'p141', title: 'Container With Most Water', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/container-with-most-water/', solvedAt: '2026-05-20' },
        { id: 'p142', title: '3Sum', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/3sum/', solvedAt: '2026-05-05' },
        { id: 'p143', title: 'Trapping Rain Water', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/trapping-rain-water/', solvedAt: '2026-04-22' },
        { id: 'p144', title: 'Valid Palindrome', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/valid-palindrome/', solvedAt: '2026-04-10' },
        { id: 'p145', title: 'Remove Duplicates', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/', solvedAt: '2026-03-28' },
        { id: 'p146', title: 'Two Sum II Input Sorted', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/', solvedAt: '2026-03-15' },
        { id: 'p147', title: 'Squares of Sorted Array', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/squares-of-a-sorted-array/', solvedAt: '2026-03-02' },
        { id: 'p148', title: '4Sum', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/4sum/', solvedAt: '2026-02-18' },
        { id: 'p149', title: 'Boats to Save People', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/boats-to-save-people/', solvedAt: '2026-02-06' },
        { id: 'p150', title: 'Three Way Partition', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/partition-labels/', solvedAt: '2026-01-26' },
      ],
    },
    {
      id: 't16',
      name: 'Tries',
      solved: 12,
      total: 18,
      color: 'rose',
      problems: [
        { id: 'p151', title: 'Implement Trie', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/implement-trie-prefix-tree/', solvedAt: '2026-05-08' },
        { id: 'p152', title: 'Word Search II', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/word-search-ii/', solvedAt: '2026-04-25' },
        { id: 'p153', title: 'Longest Word in Dictionary', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-word-in-dictionary/', solvedAt: '2026-04-12' },
        { id: 'p154', title: 'Prefix Tree Replace', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/replace-words/', solvedAt: '2026-03-30' },
        { id: 'p155', title: 'Add and Search Word', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/add-and-search-word-data-structure-design/', solvedAt: '2026-03-17' },
        { id: 'p156', title: 'Word Squares', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/word-squares/', solvedAt: '2026-03-04' },
        { id: 'p157', title: 'Maximum XOR Pair', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array/', solvedAt: '2026-02-19' },
        { id: 'p158', title: 'Count Distinct Substrings', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/2102', solvedAt: '2026-02-06' },
        { id: 'p159', title: 'Stream of Characters', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/stream-of-characters/', solvedAt: '2026-01-23' },
        { id: 'p160', title: 'Search Suggestions System', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/search-suggestions-system/', solvedAt: '2026-01-12' },
      ],
    },
    {
      id: 't17',
      name: 'Heaps',
      solved: 17,
      total: 24,
      color: 'indigo',
      problems: [
        { id: 'p161', title: 'Kth Largest Element in Array', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', solvedAt: '2026-05-12' },
        { id: 'p162', title: 'Top K Frequent Elements', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/top-k-frequent-elements/', solvedAt: '2026-04-28' },
        { id: 'p163', title: 'Median in Data Stream', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/find-median-from-data-stream/', solvedAt: '2026-04-14' },
        { id: 'p164', title: 'Task Scheduler', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/task-scheduler/', solvedAt: '2026-04-01' },
        { id: 'p165', title: 'Kth Smallest in Sorted Matrix', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/', solvedAt: '2026-03-19' },
        { id: 'p166', title: 'Last Stone Weight', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/last-stone-weight/', solvedAt: '2026-03-06' },
        { id: 'p167', title: 'Furthest Building', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/furthest-building-you-can-reach/', solvedAt: '2026-02-21' },
        { id: 'p168', title: 'Reorganize String', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/reorganize-string/', solvedAt: '2026-02-08' },
        { id: 'p169', title: 'IPO', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/ipo/', solvedAt: '2026-01-25' },
        { id: 'p170', title: 'Min Cost to Connect Sticks', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/minimum-cost-to-connect-sticks/', solvedAt: '2026-01-14' },
      ],
    },
    {
      id: 't18',
      name: 'Union Find',
      solved: 15,
      total: 22,
      color: 'purple',
      problems: [
        { id: 'p171', title: 'Number of Provinces', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/number-of-provinces/', solvedAt: '2026-05-10' },
        { id: 'p172', title: 'Accounts Merge', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/accounts-merge/', solvedAt: '2026-04-26' },
        { id: 'p173', title: 'Redundant Connection', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/redundant-connection/', solvedAt: '2026-04-13' },
        { id: 'p174', title: 'Most Stones Removed', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/most-stones-removed-with-same-row-or-column/', solvedAt: '2026-04-01' },
        { id: 'p175', title: 'Satisfiability of Equality', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/satisfiability-of-equality-equations/', solvedAt: '2026-03-20' },
        { id: 'p176', title: 'Friend Circles', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/friend-circles/', solvedAt: '2026-03-08' },
        { id: 'p177', title: 'Connecting Cities', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1676', solvedAt: '2026-02-24' },
        { id: 'p178', title: 'Region Reject Queries', difficulty: 'Hard', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/920/E', solvedAt: '2026-02-11' },
        { id: 'p179', title: 'Optimize Water Distribution', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/optimize-water-distribution-in-a-village/', solvedAt: '2026-01-30' },
        { id: 'p180', title: 'Lexicographically Smallest String', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/lexicographically-smallest-equivalent-string/', solvedAt: '2026-01-19' },
      ],
    },
    {
      id: 't19',
      name: 'Segment Tree',
      solved: 11,
      total: 18,
      color: 'emerald',
      problems: [
        { id: 'p181', title: 'Range Sum Query Mutable', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/range-sum-query-mutable/', solvedAt: '2026-05-04' },
        { id: 'p182', title: 'Dynamic Range Sum', difficulty: 'Hard', platform: 'CSES', url: 'https://cses.fi/problemset/task/1648', solvedAt: '2026-04-20' },
        { id: 'p183', title: 'Dynamic Min Queries', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1649', solvedAt: '2026-04-07' },
        { id: 'p184', title: 'Count of Smaller Numbers', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/count-of-smaller-numbers-after-self/', solvedAt: '2026-03-24' },
        { id: 'p185', title: 'Range Sum Query II', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/range-sum-query-2d-mutable/', solvedAt: '2026-03-11' },
        { id: 'p186', title: 'Inversion Counting', difficulty: 'Hard', platform: 'Codeforces', url: 'https://codeforces.com/problemset/problem/920/C', solvedAt: '2026-02-26' },
        { id: 'p187', title: 'Hotel Queries', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1143', solvedAt: '2026-02-13' },
        { id: 'p188', title: 'Forest Queries', difficulty: 'Medium', platform: 'CSES', url: 'https://cses.fi/problemset/task/1652', solvedAt: '2026-01-30' },
        { id: 'p189', title: 'The Skyline Problem', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/the-skyline-problem/', solvedAt: '2026-01-17' },
        { id: 'p190', title: 'Frequent Values', difficulty: 'Hard', platform: 'SPOJ', url: 'https://www.spoj.com/problems/FREQUENT/', solvedAt: '2026-01-05' },
      ],
    },
    {
      id: 't20',
      name: 'Game Theory',
      solved: 9,
      total: 14,
      color: 'sky',
      problems: [
        { id: 'p191', title: 'Nim Game I', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/nim-game/', solvedAt: '2026-05-01' },
        { id: 'p192', title: 'Stone Game', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/stone-game/', solvedAt: '2026-04-18' },
        { id: 'p193', title: 'Can I Win', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/can-i-win/', solvedAt: '2026-04-05' },
        { id: 'p194', title: 'Cat and Mouse', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/cat-and-mouse/', solvedAt: '2026-03-22' },
        { id: 'p195', title: 'Stone Game II', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/stone-game-ii/', solvedAt: '2026-03-09' },
        { id: 'p196', title: 'Stone Game III', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/stone-game-iii/', solvedAt: '2026-02-23' },
        { id: 'p197', title: 'Divisor Game', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/divisor-game/', solvedAt: '2026-02-09' },
        { id: 'p198', title: 'Stone Game IV', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/stone-game-iv/', solvedAt: '2026-01-26' },
        { id: 'p199', title: 'Game of Nim', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/game-of-nim/', solvedAt: '2026-01-12' },
        { id: 'p200', title: 'Stone Game V', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/stone-game-v/', solvedAt: '2026-01-02' },
      ],
    },
  ],

  codingProfiles: [
    { id: 'p1', platform: 'LeetCode', handle: 'eyasir329', url: 'https://leetcode.com/eyasir329', rating: '2042 Guardian', solved: 778, color: '#fbbf24' },
    { id: 'p2', platform: 'Codeforces', handle: 'eyasir329', url: 'https://codeforces.com/profile/eyasir329', rating: '1412 Specialist', solved: 215, color: '#ef4444' },
    { id: 'p3', platform: 'CodeChef', handle: 'eyasir329', url: 'https://www.codechef.com/users/eyasir329', rating: '3★ Rating 1680', solved: 140, color: '#fb923c' },
    { id: 'p4', platform: 'AtCoder', handle: 'eyasir329', url: 'https://atcoder.jp/users/eyasir329', rating: '945 (Green)', solved: 112, color: '#38bdf8' },
  ],

  /* 10 contests per platform. Listed oldest → newest within each platform so
     the rating chart's cumulative progression reads chronologically; the
     "Best results" list re-sorts by delta independently. Deltas include
     setbacks — a monotonically rising demo line makes the chart look fake and
     hides how the negative-delta styling renders. */
  contests: [
    // ── LeetCode ──
    { id: 'c1', host: 'LeetCode', name: 'Weekly Contest 341', rank: '4,120th / 20,400', rating: '+62' },
    { id: 'c2', host: 'LeetCode', name: 'Biweekly Contest 104', rank: '2,880th / 12,600', rating: '+48' },
    { id: 'c3', host: 'LeetCode', name: 'Weekly Contest 352', rank: '3,510th / 21,900', rating: '-24' },
    { id: 'c4', host: 'LeetCode', name: 'Biweekly Contest 110', rank: '1,640th / 13,200', rating: '+57' },
    { id: 'c5', host: 'LeetCode', name: 'Weekly Contest 364', rank: '1,220th / 22,800', rating: '+44' },
    { id: 'c6', host: 'LeetCode', name: 'Biweekly Contest 117', rank: '905th / 12,900', rating: '+39' },
    { id: 'c7', host: 'LeetCode', name: 'Weekly Contest 380', rank: '280th / 21,300', rating: '+38' },
    { id: 'c8', host: 'LeetCode', name: 'Biweekly Contest 124', rank: '184th / 19,500', rating: '+41' },
    { id: 'c9', host: 'LeetCode', name: 'Weekly Contest 386', rank: '760th / 23,100', rating: '-18' },
    { id: 'c10', host: 'LeetCode', name: 'Weekly Contest 392', rank: '312nd / 22,000', rating: '+36' },

    // ── Codeforces ──
    { id: 'c11', host: 'Codeforces', name: 'Div. 3 Round 878', rank: '2,410th / 19,800', rating: '+96' },
    { id: 'c12', host: 'Codeforces', name: 'Div. 2 Round 884', rank: '3,950th / 15,600', rating: '+74' },
    { id: 'c13', host: 'Codeforces', name: 'Educational Round 151', rank: '5,120th / 17,200', rating: '-41' },
    { id: 'c14', host: 'Codeforces', name: 'Div. 3 Round 895', rank: '1,180th / 20,500', rating: '+88' },
    { id: 'c15', host: 'Codeforces', name: 'Div. 2 Round 901', rank: '2,760th / 14,900', rating: '+35' },
    { id: 'c16', host: 'Codeforces', name: 'Div. 3 Round 912', rank: '94th / 18,700', rating: '+122' },
    { id: 'c17', host: 'Codeforces', name: 'Educational Round 160', rank: '4,330th / 16,800', rating: '-57' },
    { id: 'c18', host: 'Codeforces', name: 'Div. 2 Round 925', rank: '1,870th / 15,100', rating: '+63' },
    { id: 'c19', host: 'Codeforces', name: 'Div. 2 Round 934', rank: '2,240th / 14,700', rating: '-29' },
    { id: 'c20', host: 'Codeforces', name: 'Div. 2 Round 942', rank: '891st / 14,300', rating: '+55' },

    // ── CodeChef ──
    { id: 'c21', host: 'CodeChef', name: 'Starters 92 (Div. 3)', rank: '1,340th / 9,600', rating: '+118' },
    { id: 'c22', host: 'CodeChef', name: 'Starters 96 (Div. 3)', rank: '820th / 8,800', rating: '+86' },
    { id: 'c23', host: 'CodeChef', name: 'Starters 101 (Div. 2)', rank: '2,150th / 10,400', rating: '-52' },
    { id: 'c24', host: 'CodeChef', name: 'Starters 106 (Div. 2)', rank: '640th / 8,100', rating: '+91' },
    { id: 'c25', host: 'CodeChef', name: 'Cook-Off 152 (Div. 2)', rank: '410th / 6,700', rating: '+68' },
    { id: 'c26', host: 'CodeChef', name: 'Starters 115 (Div. 2)', rank: '74th / 7,900', rating: '+95' },
    { id: 'c27', host: 'CodeChef', name: 'Lunchtime 118 (Div. 2)', rank: '1,020th / 7,300', rating: '-37' },
    { id: 'c28', host: 'CodeChef', name: 'Starters 121 (Div. 2)', rank: '105th / 8,200', rating: '+82' },
    { id: 'c29', host: 'CodeChef', name: 'Starters 128 (Div. 2)', rank: '530th / 8,600', rating: '+29' },
    { id: 'c30', host: 'CodeChef', name: 'Starters 134 (Div. 2)', rank: '288th / 8,400', rating: '+47' },

    // ── AtCoder ──
    { id: 'c31', host: 'AtCoder', name: 'Beginner Contest 310', rank: '3,820th / 10,600', rating: '+72' },
    { id: 'c32', host: 'AtCoder', name: 'Beginner Contest 318', rank: '2,940th / 11,400', rating: '+54' },
    { id: 'c33', host: 'AtCoder', name: 'Beginner Contest 325', rank: '4,510th / 10,900', rating: '-33' },
    { id: 'c34', host: 'AtCoder', name: 'Regular Contest 168', rank: '1,760th / 4,200', rating: '+61' },
    { id: 'c35', host: 'AtCoder', name: 'Beginner Contest 334', rank: '1,480th / 11,800', rating: '+45' },
    { id: 'c36', host: 'AtCoder', name: 'Beginner Contest 342', rank: '223rd / 11,100', rating: '+48' },
    { id: 'c37', host: 'AtCoder', name: 'Regular Contest 173', rank: '2,090th / 3,900', rating: '-26' },
    { id: 'c38', host: 'AtCoder', name: 'Beginner Contest 350', rank: '890th / 12,200', rating: '+58' },
    { id: 'c39', host: 'AtCoder', name: 'Beginner Contest 357', rank: '1,310th / 11,600', rating: '-19' },
    { id: 'c40', host: 'AtCoder', name: 'Beginner Contest 364', rank: '405th / 11,900', rating: '+43' },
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
