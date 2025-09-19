import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { teamsAPI } from '../services/api';
import { 
  Users, 
  Plus, 
  Search, 
  MapPin, 
  Calendar, 
  Code, 
  UserPlus,
  Eye,
  Filter,
  Star,
  Trophy,
  Clock
} from 'lucide-react';
import Button from '../components/Common/Button';
import Card from '../components/Common/Card';
import Badge from '../components/Common/Badge';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import Modal from '../components/Common/Modal';

const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    availability: 'all', // all, open, closed
    skills: [],
    sortBy: 'newest' // newest, oldest, mostMembers, leastMembers
  });
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joiningTeam, setJoiningTeam] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0
  });

  const { user, hasRole } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  // Fetch teams
  useEffect(() => {
    fetchTeams();
  }, [filters, pagination.page, searchTerm]);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        search: searchTerm,
        availability: filters.availability === 'all' ? undefined : filters.availability,
        sortBy: filters.sortBy
      };

      const response = await teamsAPI.getTeams(params);
      setTeams(response.data.data.teams);
      setPagination(prev => ({
        ...prev,
        total: response.data.data.pagination.total,
        totalPages: response.data.data.pagination.totalPages
      }));
    } catch (error) {
      console.error('Failed to fetch teams:', error);
      showError('Failed to load teams');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinTeam = async (teamId) => {
    try {
      await teamsAPI.joinTeam(teamId);
      showSuccess('Successfully joined the team!');
      fetchTeams();
    } catch (error) {
      showError(error.response?.data?.message || 'Failed to join team');
    }
  };

  const handleJoinByCode = async () => {
    if (!joinCode.trim()) {
      showError('Please enter a team code');
      return;
    }

    try {
      setJoiningTeam(true);
      await teamsAPI.joinTeam(joinCode);
      showSuccess('Successfully joined the team!');
      setIsJoinModalOpen(false);
      setJoinCode('');
      fetchTeams();
    } catch (error) {
      showError(error.response?.data?.message || 'Failed to join team');
    } finally {
      setJoiningTeam(false);
    }
  };

  const filteredTeams = teams.filter(team => 
    team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    team.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTeamStatusBadge = (team) => {
    if (team.members.length >= team.maxMembers) {
      return <Badge variant="danger">Full</Badge>;
    }
    if (team.isRecruiting) {
      return <Badge variant="success">Recruiting</Badge>;
    }
    return <Badge variant="secondary">Closed</Badge>;
  };

  const canJoinTeam = (team) => {
    return team.isRecruiting && 
           team.members.length < team.maxMembers &&
           !team.members.some(member => member._id === user?._id);
  };

  const isUserInTeam = (team) => {
    return team.members.some(member => member._id === user?._id);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Teams</h1>
              <p className="mt-2 text-gray-600">
                {user?.team ? 
                  'Browse other teams or manage your current team' : 
                  'Find a team to join or create your own'
                }
              </p>
            </div>
            <div className="mt-4 sm:mt-0 flex space-x-3">
              <Button
                variant="outline"
                leftIcon={<UserPlus className="h-4 w-4" />}
                onClick={() => setIsJoinModalOpen(true)}
              >
                Join by Code
              </Button>
              <Button
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => navigate('/teams/create')}
              >
                Create Team
              </Button>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search teams..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={filters.availability}
              onChange={(e) => setFilters(prev => ({ ...prev, availability: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="all">All Teams</option>
              <option value="open">Recruiting</option>
              <option value="closed">Closed</option>
            </select>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="mostMembers">Most Members</option>
              <option value="leastMembers">Least Members</option>
            </select>
          </div>
        </div>

        {/* Teams Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" text="Loading teams..." />
          </div>
        ) : filteredTeams.length === 0 ? (
          <Card className="text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No teams found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm 
                ? `No teams match "${searchTerm}". Try a different search term.` 
                : 'No teams are available yet. Be the first to create one!'
              }
            </p>
            <Button onClick={() => navigate('/teams/create')}>
              Create First Team
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeams.map((team) => (
              <Card key={team._id} className="hover:shadow-md transition-shadow" hover>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {team.name}
                    </h3>
                    {getTeamStatusBadge(team)}
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Users className="h-4 w-4 mr-1" />
                    {team.members.length}/{team.maxMembers}
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {team.description || 'No description provided.'}
                </p>

                {/* Team Leader */}
                <div className="flex items-center mb-3">
                  <div className="bg-primary-100 text-primary-600 rounded-full p-1 mr-2">
                    <Star className="h-3 w-3" />
                  </div>
                  <span className="text-sm text-gray-600">
                    Led by {team.leader.firstName} {team.leader.lastName}
                  </span>
                </div>

                {/* Skills */}
                {team.requiredSkills && team.requiredSkills.length > 0 && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-1">
                      {team.requiredSkills.slice(0, 3).map((skill, index) => (
                        <Badge key={index} variant="info" size="xs">
                          {skill}
                        </Badge>
                      ))}
                      {team.requiredSkills.length > 3 && (
                        <Badge variant="secondary" size="xs">
                          +{team.requiredSkills.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {/* Team Theme */}
                {team.theme && (
                  <div className="flex items-center mb-3 text-sm text-gray-600">
                    <Code className="h-4 w-4 mr-2" />
                    {team.theme}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 mt-4">
                  {isUserInTeam(team) ? (
                    <Button
                      variant="outline"
                      size="sm"
                      fullWidth
                      leftIcon={<Eye className="h-4 w-4" />}
                      onClick={() => navigate(`/team/${team._id}`)}
                    >
                      View Team
                    </Button>
                  ) : canJoinTeam(team) ? (
                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      leftIcon={<UserPlus className="h-4 w-4" />}
                      onClick={() => handleJoinTeam(team._id)}
                    >
                      Join Team
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      fullWidth
                      leftIcon={<Eye className="h-4 w-4" />}
                      onClick={() => navigate(`/team/${team._id}`)}
                    >
                      View Details
                    </Button>
                  )}
                </div>

                {/* Created date */}
                <div className="flex items-center text-xs text-gray-500 mt-3 pt-3 border-t">
                  <Clock className="h-3 w-3 mr-1" />
                  Created {new Date(team.createdAt).toLocaleDateString()}
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-center mt-8">
            <div className="flex space-x-2">
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setPagination(prev => ({ ...prev, page }))}
                  className={`px-3 py-2 text-sm font-medium rounded-md ${
                    page === pagination.page
                      ? 'bg-primary-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Join by Code Modal */}
      <Modal
        isOpen={isJoinModalOpen}
        onClose={() => {
          setIsJoinModalOpen(false);
          setJoinCode('');
        }}
        title="Join Team by Code"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Enter the team code provided by the team leader to join their team.
          </p>
          <div>
            <label htmlFor="teamCode" className="block text-sm font-medium text-gray-700 mb-2">
              Team Code
            </label>
            <input
              id="teamCode"
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Enter 6-character team code"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              maxLength={6}
            />
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setIsJoinModalOpen(false);
                setJoinCode('');
              }}
              fullWidth
            >
              Cancel
            </Button>
            <Button
              onClick={handleJoinByCode}
              loading={joiningTeam}
              disabled={!joinCode.trim() || joinCode.length < 6}
              fullWidth
            >
              Join Team
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Teams;
