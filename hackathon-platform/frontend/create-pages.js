const fs = require('fs');
const path = require('path');

// Define all the page exports and their file paths
const pages = [
  // Auth pages
  { export: 'Register', path: 'src/pages/Auth/Register.jsx' },
  { export: 'VerifyEmail', path: 'src/pages/Auth/VerifyEmail.jsx' },
  { export: 'ResetPassword', path: 'src/pages/Auth/ResetPassword.jsx' },
  
  // Main pages
  { export: 'Dashboard', path: 'src/pages/Dashboard.jsx' },
  { export: 'Profile', path: 'src/pages/Profile.jsx' },
  { export: 'Teams', path: 'src/pages/Teams.jsx' },
  { export: 'Themes', path: 'src/pages/Themes.jsx' },
  { export: 'Schedule', path: 'src/pages/Schedule.jsx' },
  { export: 'Leaderboard', path: 'src/pages/Leaderboard.jsx' },
  { export: 'Submissions', path: 'src/pages/Submissions.jsx' },
  { export: 'NotFound', path: 'src/pages/NotFound.jsx' },
  
  // Team pages
  { export: 'CreateTeam', path: 'src/pages/Teams/CreateTeam.jsx' },
  { export: 'JoinTeam', path: 'src/pages/Teams/JoinTeam.jsx' },
  { export: 'TeamDashboard', path: 'src/pages/Teams/TeamDashboard.jsx' },
  
  // Submission pages  
  { export: 'CreateSubmission', path: 'src/pages/Submissions/CreateSubmission.jsx' },
  
  // Judge pages
  { export: 'JudgeDashboard', path: 'src/pages/Judge/JudgeDashboard.jsx' },
  
  // Admin pages
  { export: 'AdminDashboard', path: 'src/pages/Admin/AdminDashboard.jsx' },
];

// Create each page file
pages.forEach(({ export: exportName, path: filePath }) => {
  const content = `import { ${exportName} } from '../StubPages';\nexport default ${exportName};`;
  
  // Ensure directory exists
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  
  // Write file
  fs.writeFileSync(filePath, content);
  console.log(`Created: ${filePath}`);
});

console.log('All page files created successfully!');