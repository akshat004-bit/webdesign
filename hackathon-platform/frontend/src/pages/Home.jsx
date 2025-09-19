import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Code. Compete. Create.
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100">
              Join the ultimate hackathon experience and build innovative solutions
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="bg-white text-primary-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition-colors">
                Register Now
              </Link>
              <Link to="/themes" className="border-2 border-white text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-white hover:text-primary-600 transition-colors">
                View Themes
              </Link>
            </div>
          </div>
        </div>
        
        {/* Countdown Timer */}
        <div className="bg-white bg-opacity-10 backdrop-blur-sm border-t border-white border-opacity-20">
          <div className="max-w-7xl mx-auto px-4 py-6 text-center">
            <h3 className="text-lg font-semibold mb-4">Hackathon starts in:</h3>
            <div className="flex justify-center space-x-8">
              <div className="text-center">
                <div className="text-3xl font-bold">15</div>
                <div className="text-sm">Days</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">12</div>
                <div className="text-sm">Hours</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">34</div>
                <div className="text-sm">Minutes</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">56</div>
                <div className="text-sm">Seconds</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Join Our Hackathon?</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Experience the future of collaborative coding with our feature-rich platform
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Team Collaboration</h3>
              <p className="text-gray-600">
                Form teams, invite members, and collaborate in real-time with our built-in tools
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Live Coding Environment</h3>
              <p className="text-gray-600">
                Code directly in the browser with our integrated Monaco editor and Judge0 API
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Real-time Judging</h3>
              <p className="text-gray-600">
                Get instant feedback and watch the live leaderboard as judges score submissions
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Themes Preview */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Hackathon Themes</h2>
            <p className="text-lg text-gray-600">
              Choose from diverse themes and showcase your skills
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: 'Web Development', description: 'Build innovative web applications', color: 'bg-blue-500' },
              { title: 'AI & Machine Learning', description: 'Create intelligent solutions', color: 'bg-green-500' },
              { title: 'Mobile Apps', description: 'Develop mobile experiences', color: 'bg-purple-500' },
              { title: 'Blockchain', description: 'Decentralized innovations', color: 'bg-yellow-500' },
              { title: 'IoT Solutions', description: 'Connected device projects', color: 'bg-red-500' },
              { title: 'Cybersecurity', description: 'Security-focused applications', color: 'bg-indigo-500' },
            ].map((theme, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 ${theme.color} rounded-lg mb-4`}></div>
                <h3 className="text-lg font-semibold mb-2">{theme.title}</h3>
                <p className="text-gray-600">{theme.description}</p>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <Link to="/themes" className="btn-primary">
              Explore All Themes
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Building?</h2>
          <p className="text-xl mb-8 text-primary-100">
            Join thousands of developers in the ultimate coding challenge
          </p>
          <Link to="/register" className="bg-white text-primary-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition-colors">
            Register for Free
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;