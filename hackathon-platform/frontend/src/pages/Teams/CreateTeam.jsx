import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { teamsAPI } from '../../services/api';
import { 
  Users, 
  ArrowLeft, 
  Plus, 
  X, 
  Info,
  Lock,
  Globe
} from 'lucide-react';
import Button from '../../components/Common/Button';
import Card from '../../components/Common/Card';
import Badge from '../../components/Common/Badge';

const CreateTeam = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    maxMembers: 4,
    theme: '',
    requiredSkills: [],
    isRecruiting: true,
    isPublic: true
  });
  const [newSkill, setNewSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const themes = [
    'Web Development',
    'Mobile App Development', 
    'AI & Machine Learning',
    'Blockchain',
    'IoT Solutions',
    'Cybersecurity',
    'Game Development',
    'Data Science',
    'DevOps & Cloud',
    'AR/VR',
    'Fintech',
    'Healthtech',
    'Edtech',
    'Social Impact',
    'Open Source',
    'Other'
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.requiredSkills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        requiredSkills: [...prev.requiredSkills, newSkill.trim()]
      }));
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      requiredSkills: prev.requiredSkills.filter(skill => skill !== skillToRemove)
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Team name is required';
    } else if (formData.name.length < 3) {
      newErrors.name = 'Team name must be at least 3 characters';
    } else if (formData.name.length > 50) {
      newErrors.name = 'Team name must be less than 50 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Team description is required';
    } else if (formData.description.length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    } else if (formData.description.length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }

    if (formData.maxMembers < 2) {
      newErrors.maxMembers = 'Team must have at least 2 members';
    } else if (formData.maxMembers > 10) {
      newErrors.maxMembers = 'Team cannot have more than 10 members';
    }

    if (!formData.theme) {
      newErrors.theme = 'Please select a theme';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      const response = await teamsAPI.createTeam(formData);
      const teamId = response.data.data.team._id;
      
      showSuccess('Team created successfully!');
      navigate(`/team/${teamId}`);
    } catch (error) {
      console.error('Failed to create team:', error);
      showError(error.response?.data?.message || 'Failed to create team');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/teams')}
            className="mb-4"
          >
            Back to Teams
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Create New Team</h1>
          <p className="mt-2 text-gray-600">
            Set up your hackathon team and start collaborating with other participants.
          </p>
        </div>

        {/* Form */}
        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Team Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Team Name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-primary-500 focus:border-primary-500 ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter a creative team name"
                maxLength={50}
              />
              <div className="mt-1 flex justify-between text-sm">
                {errors.name ? (
                  <span className="text-red-600">{errors.name}</span>
                ) : (
                  <span className="text-gray-500">Choose a memorable name for your team</span>
                )}
                <span className="text-gray-400">{formData.name.length}/50</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                required
                rows={4}
                value={formData.description}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-primary-500 focus:border-primary-500 ${
                  errors.description ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Describe your team's goals, project ideas, or what you're looking for in teammates..."
                maxLength={500}
              />
              <div className="mt-1 flex justify-between text-sm">
                {errors.description ? (
                  <span className="text-red-600">{errors.description}</span>
                ) : (
                  <span className="text-gray-500">Help others understand your team's vision</span>
                )}
                <span className="text-gray-400">{formData.description.length}/500</span>
              </div>
            </div>

            {/* Team Settings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Max Members */}
              <div>
                <label htmlFor="maxMembers" className="block text-sm font-medium text-gray-700 mb-2">
                  Maximum Members *
                </label>
                <select
                  id="maxMembers"
                  name="maxMembers"
                  value={formData.maxMembers}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-primary-500 focus:border-primary-500 ${
                    errors.maxMembers ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  {[2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                    <option key={num} value={num}>{num} members</option>
                  ))}
                </select>
                {errors.maxMembers && (
                  <span className="mt-1 text-sm text-red-600">{errors.maxMembers}</span>
                )}
              </div>

              {/* Theme */}
              <div>
                <label htmlFor="theme" className="block text-sm font-medium text-gray-700 mb-2">
                  Primary Theme *
                </label>
                <select
                  id="theme"
                  name="theme"
                  value={formData.theme}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-primary-500 focus:border-primary-500 ${
                    errors.theme ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select a theme</option>
                  {themes.map(theme => (
                    <option key={theme} value={theme}>{theme}</option>
                  ))}
                </select>
                {errors.theme && (
                  <span className="mt-1 text-sm text-red-600">{errors.theme}</span>
                )}
              </div>
            </div>

            {/* Required Skills */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Required Skills (Optional)
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  placeholder="e.g., React, Python, UI/UX Design"
                  maxLength={30}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={addSkill}
                  disabled={!newSkill.trim()}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {formData.requiredSkills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.requiredSkills.map((skill, index) => (
                    <Badge
                      key={index}
                      variant="primary"
                      className="flex items-center gap-1 pr-1"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="hover:bg-primary-200 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              <p className="text-sm text-gray-500">
                Add skills you're looking for in teammates
              </p>
            </div>

            {/* Team Visibility Settings */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Team Settings</h3>
              <div className="space-y-4">
                {/* Public/Private */}
                <div className="flex items-start space-x-3">
                  <div className="flex items-center h-5">
                    <input
                      id="isPublic"
                      name="isPublic"
                      type="checkbox"
                      checked={formData.isPublic}
                      onChange={handleChange}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <label htmlFor="isPublic" className="text-sm font-medium text-gray-700 flex items-center">
                      {formData.isPublic ? (
                        <><Globe className="h-4 w-4 mr-2" /> Public Team</>
                      ) : (
                        <><Lock className="h-4 w-4 mr-2" /> Private Team</>
                      )}
                    </label>
                    <p className="text-sm text-gray-500">
                      {formData.isPublic 
                        ? 'Anyone can see and join your team'
                        : 'Only people with the team code can join'
                      }
                    </p>
                  </div>
                </div>

                {/* Recruiting */}
                <div className="flex items-start space-x-3">
                  <div className="flex items-center h-5">
                    <input
                      id="isRecruiting"
                      name="isRecruiting"
                      type="checkbox"
                      checked={formData.isRecruiting}
                      onChange={handleChange}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <label htmlFor="isRecruiting" className="text-sm font-medium text-gray-700">
                      Open for Recruitment
                    </label>
                    <p className="text-sm text-gray-500">
                      Allow new members to join your team
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex">
                <Info className="h-5 w-5 text-blue-400 mr-3 mt-0.5" />
                <div className="text-sm">
                  <h4 className="font-medium text-blue-800 mb-1">Team Creation Tips</h4>
                  <ul className="text-blue-700 space-y-1">
                    <li>• You'll automatically become the team leader</li>
                    <li>• A unique team code will be generated for invitations</li>
                    <li>• You can modify team settings later</li>
                    <li>• Team members can contribute to submissions together</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/teams')}
                fullWidth
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={loading}
                leftIcon={<Users className="h-4 w-4" />}
                fullWidth
              >
                Create Team
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default CreateTeam;
