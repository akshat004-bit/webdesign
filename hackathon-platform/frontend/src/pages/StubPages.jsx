import React from 'react';

// Auth Pages
export const Login = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div className="max-w-md w-full space-y-8">
      <div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Sign in to your account
        </h2>
      </div>
      <form className="mt-8 space-y-6">
        <input type="email" placeholder="Email" className="input-field" />
        <input type="password" placeholder="Password" className="input-field" />
        <button type="submit" className="btn-primary w-full">
          Sign In
        </button>
      </form>
    </div>
  </div>
);

export const Register = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div className="max-w-md w-full space-y-8">
      <div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Create your account
        </h2>
      </div>
      <form className="mt-8 space-y-6">
        <input type="text" placeholder="First Name" className="input-field" />
        <input type="text" placeholder="Last Name" className="input-field" />
        <input type="email" placeholder="Email" className="input-field" />
        <input type="password" placeholder="Password" className="input-field" />
        <button type="submit" className="btn-primary w-full">
          Register
        </button>
      </form>
    </div>
  </div>
);

export const VerifyEmail = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <h2 className="text-2xl font-bold mb-4">Verifying Email...</h2>
      <p>Please wait while we verify your email address.</p>
    </div>
  </div>
);

export const ResetPassword = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <h2 className="text-2xl font-bold mb-4">Reset Password</h2>
      <p>Reset password functionality coming soon.</p>
    </div>
  </div>
);

// Main Pages
export const Dashboard = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
    <div className="grid md:grid-cols-3 gap-6">
      <div className="card">
        <h3 className="text-lg font-semibold mb-2">Your Team</h3>
        <p className="text-gray-600">No team yet</p>
      </div>
      <div className="card">
        <h3 className="text-lg font-semibold mb-2">Submissions</h3>
        <p className="text-gray-600">0 submissions</p>
      </div>
      <div className="card">
        <h3 className="text-lg font-semibold mb-2">Rank</h3>
        <p className="text-gray-600">Not ranked</p>
      </div>
    </div>
  </div>
);

export const Profile = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-8">Profile</h1>
    <div className="card max-w-2xl">
      <form className="space-y-6">
        <input type="text" placeholder="First Name" className="input-field" />
        <input type="text" placeholder="Last Name" className="input-field" />
        <input type="email" placeholder="Email" className="input-field" />
        <button type="submit" className="btn-primary">
          Update Profile
        </button>
      </form>
    </div>
  </div>
);

export const Teams = () => (
  <div className="container mx-auto px-4 py-8">
    <div className="flex justify-between items-center mb-8">
      <h1 className="text-3xl font-bold">Teams</h1>
      <div className="space-x-4">
        <button className="btn-secondary">Join Team</button>
        <button className="btn-primary">Create Team</button>
      </div>
    </div>
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map(i => (
        <div key={i} className="card">
          <h3 className="text-lg font-semibold mb-2">Team {i}</h3>
          <p className="text-gray-600 mb-4">Looking for developers</p>
          <button className="btn-secondary w-full">View Team</button>
        </div>
      ))}
    </div>
  </div>
);

export const CreateTeam = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-8">Create Team</h1>
    <div className="card max-w-2xl">
      <form className="space-y-6">
        <input type="text" placeholder="Team Name" className="input-field" />
        <textarea placeholder="Team Description" className="input-field h-32"></textarea>
        <select className="input-field">
          <option>Select Theme</option>
          <option>Web Development</option>
          <option>AI & ML</option>
          <option>Mobile Apps</option>
        </select>
        <button type="submit" className="btn-primary">
          Create Team
        </button>
      </form>
    </div>
  </div>
);

export const JoinTeam = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-8">Join Team</h1>
    <div className="card max-w-md mx-auto text-center">
      <input type="text" placeholder="Enter Team Code" className="input-field" />
      <button className="btn-primary w-full mt-4">
        Join Team
      </button>
    </div>
  </div>
);

export const TeamDashboard = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-8">Team Dashboard</h1>
    <div className="grid md:grid-cols-2 gap-8">
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Team Members</h3>
        <div className="space-y-2">
          {['John Doe (Leader)', 'Jane Smith', 'Bob Johnson'].map(member => (
            <div key={member} className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span>{member}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Project Progress</h3>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between mb-2">
              <span>Overall Progress</span>
              <span>65%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-primary-600 h-2 rounded-full" style={{width: '65%'}}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const Themes = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-8">Hackathon Themes</h1>
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[
        { title: 'Web Development', description: 'Build innovative web applications' },
        { title: 'AI & Machine Learning', description: 'Create intelligent solutions' },
        { title: 'Mobile Apps', description: 'Develop mobile experiences' },
        { title: 'Blockchain', description: 'Decentralized innovations' },
        { title: 'IoT Solutions', description: 'Connected device projects' },
        { title: 'Cybersecurity', description: 'Security-focused applications' },
      ].map((theme, index) => (
        <div key={index} className="card hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold mb-2">{theme.title}</h3>
          <p className="text-gray-600 mb-4">{theme.description}</p>
          <button className="btn-secondary w-full">Learn More</button>
        </div>
      ))}
    </div>
  </div>
);

export const Schedule = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-8">Schedule</h1>
    <div className="space-y-6">
      {[
        { time: '9:00 AM', event: 'Registration Opens', date: 'Day 1' },
        { time: '10:00 AM', event: 'Opening Ceremony', date: 'Day 1' },
        { time: '11:00 AM', event: 'Hackathon Begins', date: 'Day 1' },
        { time: '6:00 PM', event: 'Team Check-in', date: 'Day 1' },
        { time: '10:00 AM', event: 'Mid-point Presentations', date: 'Day 2' },
        { time: '2:00 PM', event: 'Submissions Due', date: 'Day 2' },
        { time: '4:00 PM', event: 'Final Presentations', date: 'Day 2' },
      ].map((item, index) => (
        <div key={index} className="card flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">{item.event}</h3>
            <p className="text-gray-600">{item.date}</p>
          </div>
          <div className="text-right">
            <span className="text-lg font-semibold">{item.time}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const Leaderboard = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-8">Leaderboard</h1>
    <div className="card">
      <div className="space-y-4">
        {[
          { rank: 1, team: 'Code Warriors', score: 95 },
          { rank: 2, team: 'Tech Titans', score: 92 },
          { rank: 3, team: 'Dev Dynasty', score: 88 },
          { rank: 4, team: 'Binary Builders', score: 85 },
          { rank: 5, team: 'Algorithm Aces', score: 82 },
        ].map((team, index) => (
          <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <span className="text-2xl font-bold text-primary-600">#{team.rank}</span>
              <span className="text-lg font-semibold">{team.team}</span>
            </div>
            <span className="text-xl font-bold">{team.score} pts</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const Submissions = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-8">Submissions</h1>
    <div className="mb-6">
      <button className="btn-primary">Create Submission</button>
    </div>
    <div className="card">
      <p className="text-gray-600 text-center py-8">No submissions yet</p>
    </div>
  </div>
);

export const CreateSubmission = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-8">Create Submission</h1>
    <div className="card max-w-4xl">
      <form className="space-y-6">
        <input type="text" placeholder="Project Title" className="input-field" />
        <textarea placeholder="Project Description" className="input-field h-32"></textarea>
        <input type="url" placeholder="GitHub Repository URL" className="input-field" />
        <input type="url" placeholder="Live Demo URL" className="input-field" />
        <button type="submit" className="btn-primary">
          Create Submission
        </button>
      </form>
    </div>
  </div>
);

export const JudgeDashboard = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-8">Judge Dashboard</h1>
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map(i => (
        <div key={i} className="card">
          <h3 className="text-lg font-semibold mb-2">Submission #{i}</h3>
          <p className="text-gray-600 mb-4">Team Alpha Project</p>
          <button className="btn-primary w-full">Score Submission</button>
        </div>
      ))}
    </div>
  </div>
);

export const AdminDashboard = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div className="card">
        <h3 className="text-lg font-semibold mb-2">Total Users</h3>
        <p className="text-3xl font-bold text-primary-600">1,234</p>
      </div>
      <div className="card">
        <h3 className="text-lg font-semibold mb-2">Active Teams</h3>
        <p className="text-3xl font-bold text-green-600">156</p>
      </div>
      <div className="card">
        <h3 className="text-lg font-semibold mb-2">Submissions</h3>
        <p className="text-3xl font-bold text-blue-600">89</p>
      </div>
      <div className="card">
        <h3 className="text-lg font-semibold mb-2">Judges</h3>
        <p className="text-3xl font-bold text-purple-600">12</p>
      </div>
    </div>
  </div>
);

export const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
      <h2 className="text-2xl font-bold text-gray-700 mb-4">Page Not Found</h2>
      <p className="text-gray-600 mb-8">The page you're looking for doesn't exist.</p>
      <a href="/" className="btn-primary">Go Home</a>
    </div>
  </div>
);