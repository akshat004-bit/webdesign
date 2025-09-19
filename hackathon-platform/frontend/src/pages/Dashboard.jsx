import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Users, 
  Trophy, 
  Code, 
  Bell, 
  TrendingUp,
  Clock,
  CheckCircle
} from 'lucide-react';

const Dashboard = () => {
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalTeams: 0,
    totalSubmissions: 0,
    totalParticipants: 0,
    activeEvents: 0
  });

  useEffect(() => {
    // Fetch dashboard stats
    const fetchStats = async () => {
      try {
        // This would normally be an API call
        setStats({
          totalTeams: 125,
          totalSubmissions: 89,
          totalParticipants: 450,
          activeEvents: 3
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };

    fetchStats();
  }, []);

  const getDashboardCards = () => {
    const baseCards = [
      {
        title: 'My Team',
        value: user?.team ? 'Team Member' : 'No Team',
        icon: Users,
        color: 'bg-blue-500',
        action: user?.team ? () => navigate(`/team/${user.team}`) : () => navigate('/teams'),
        actionText: user?.team ? 'View Team' : 'Join/Create Team'
      },
      {
        title: 'Submissions',
        value: 'View Progress',
        icon: Code,
        color: 'bg-green-500',
        action: () => navigate('/submissions'),
        actionText: 'Go to Submissions'
      },
      {
        title: 'Schedule',
        value: 'Upcoming Events',
        icon: Calendar,
        color: 'bg-purple-500',
        action: () => navigate('/schedule'),
        actionText: 'View Schedule'
      },
      {
        title: 'Leaderboard',
        value: 'Current Rankings',
        icon: Trophy,
        color: 'bg-yellow-500',
        action: () => navigate('/leaderboard'),
        actionText: 'View Rankings'
      }
    ];

    // Add admin/judge specific cards
    if (hasRole('admin')) {
      baseCards.push({
        title: 'Admin Panel',
        value: 'Manage Platform',
        icon: TrendingUp,
        color: 'bg-red-500',
        action: () => navigate('/admin'),
        actionText: 'Admin Dashboard'
      });
    }

    if (hasRole('judge') || hasRole('admin')) {
      baseCards.push({
        title: 'Judge Panel',
        value: 'Review Submissions',
        icon: CheckCircle,
        color: 'bg-indigo-500',
        action: () => navigate('/judge'),
        actionText: 'Judge Dashboard'
      });
    }

    return baseCards;
  };

  const quickStats = [
    { label: 'Total Teams', value: stats.totalTeams, icon: Users, change: '+12%' },
    { label: 'Submissions', value: stats.totalSubmissions, icon: Code, change: '+8%' },
    { label: 'Participants', value: stats.totalParticipants, icon: TrendingUp, change: '+15%' },
    { label: 'Active Events', value: stats.activeEvents, icon: Calendar, change: '0%' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-gray-600 mt-2">
            Here's what's happening in your hackathon journey
          </p>
        </div>

        {/* Email Verification Banner */}
        {user && !user.isEmailVerified && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <Bell className="h-5 w-5 text-yellow-400 mr-3" />
              <div>
                <p className="text-sm text-yellow-800">
                  Please verify your email address to access all features.
                </p>
                <button 
                  className="text-sm text-yellow-600 underline hover:text-yellow-500"
                  onClick={() => {
                    // Resend verification email logic would go here
                    console.log('Resending verification email...');
                  }}
                >
                  Resend verification email
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {quickStats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className="p-3 bg-gray-100 rounded-full">
                    <Icon className="h-6 w-6 text-gray-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className={`font-medium ${
                    stat.change.startsWith('+') ? 'text-green-600' : 
                    stat.change.startsWith('-') ? 'text-red-600' : 
                    'text-gray-600'
                  }`}>
                    {stat.change}
                  </span>
                  <span className="text-gray-500 ml-1">from last week</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {getDashboardCards().map((card, index) => {
            const Icon = card.icon;
            return (
              <div key={index} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-full ${card.color}`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <Clock className="h-4 w-4 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{card.title}</h3>
                  <p className="text-gray-600 mb-4">{card.value}</p>
                  <button
                    onClick={card.action}
                    className="w-full bg-gray-900 text-white py-2 px-4 rounded-lg hover:bg-gray-800 transition-colors duration-200"
                  >
                    {card.actionText}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="p-2 bg-blue-100 rounded-full">
                  <Users className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Welcome to HackPlatform!
                  </p>
                  <p className="text-sm text-gray-500">
                    Complete your profile and join or create a team to get started
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="p-2 bg-green-100 rounded-full">
                  <Calendar className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Check the schedule
                  </p>
                  <p className="text-sm text-gray-500">
                    Don't miss important hackathon events and deadlines
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="p-2 bg-purple-100 rounded-full">
                  <Code className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Start building
                  </p>
                  <p className="text-sm text-gray-500">
                    Create your first submission when you're ready
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
