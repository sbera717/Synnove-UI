// Daily inspirational taglines that change based on the day
const TAGLINES = [
  "Each day offers its own gifts.", // Sunday
  "Start your week with purpose and passion.", // Monday  
  "Progress, not perfection, is the goal.", // Tuesday
  "Midweek momentum builds great things.", // Wednesday
  "Almost there - keep pushing forward!", // Thursday
  "End the week strong and celebrate wins.", // Friday
  "Rest, recharge, and reflect on growth." // Saturday
];

const TECH_TAGLINES = [
  "Code is poetry written in logic.",
  "Debug your mind, optimize your day.",
  "Every bug is a feature waiting to be discovered.",
  "Compile your dreams into reality.",
  "Version control your life - commit to growth.",
  "Refactor your habits, deploy your potential.",
  "Stay curious, stay coding."
];

export const getDailyTagline = (): string => {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
  
  // Use tech taglines occasionally for variety
  if (Math.random() < 0.3) {
    return TECH_TAGLINES[Math.floor(Math.random() * TECH_TAGLINES.length)];
  }
  
  return TAGLINES[dayOfWeek];
};

export const getMotivationalQuote = (): { quote: string; author: string } => {
  const quotes = [
    { quote: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { quote: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs" },
    { quote: "Code is like humor. When you have to explain it, it's bad.", author: "Cory House" },
    { quote: "First, solve the problem. Then, write the code.", author: "John Johnson" },
    { quote: "Experience is the name everyone gives to their mistakes.", author: "Oscar Wilde" },
    { quote: "The best error message is the one that never shows up.", author: "Thomas Fuchs" },
    { quote: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
    { quote: "Make it work, make it right, make it fast.", author: "Kent Beck" }
  ];
  
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  
  return quotes[dayOfYear % quotes.length];
};
