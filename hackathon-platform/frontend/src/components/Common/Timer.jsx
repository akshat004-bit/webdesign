import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

const Timer = ({ startDate, endDate }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    // Validate date inputs
    if (!startDate || !endDate) {
      console.error('Timer: startDate and endDate are required');
      return;
    }

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const startTime = new Date(startDate).getTime();
      const endTime = new Date(endDate).getTime();

      // Validate dates
      if (isNaN(startTime) || isNaN(endTime)) {
        console.error('Timer: Invalid date format');
        return;
      }

      if (now < startTime) {
        setStatus('not_started');
        return startTime - now;
      } else if (now >= startTime && now <= endTime) {
        setStatus('in_progress');
        return endTime - now;
      } else {
        setStatus('ended');
        return 0;
      }
    };

    const updateTimer = () => {
      const difference = calculateTimeLeft();
      
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000)
        });
      } else if (status !== 'ended') {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        setStatus('ended');
      }
    };

    // Initial update
    updateTimer();

    // Set up interval
    const timerInterval = setInterval(updateTimer, 1000);

    // Cleanup
    return () => clearInterval(timerInterval);
  }, [startDate, endDate, status]);

  const getTimerHeading = () => {
    switch (status) {
      case 'not_started':
        return 'Hackathon starts in:';
      case 'in_progress':
        return 'Time remaining:';
      case 'ended':
        return 'Hackathon has ended';
      default:
        return 'Loading...';
    }
  };

  const padNumber = (num) => String(num).padStart(2, '0');

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
        {getTimerHeading()}
      </h3>
      {status !== 'ended' && (
        <div className="grid grid-cols-4 gap-4 text-center">
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {padNumber(timeLeft.days)}
            </span>
            <p className="text-sm text-gray-600 dark:text-gray-300">Days</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {padNumber(timeLeft.hours)}
            </span>
            <p className="text-sm text-gray-600 dark:text-gray-300">Hours</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {padNumber(timeLeft.minutes)}
            </span>
            <p className="text-sm text-gray-600 dark:text-gray-300">Minutes</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {padNumber(timeLeft.seconds)}
            </span>
            <p className="text-sm text-gray-600 dark:text-gray-300">Seconds</p>
          </div>
        </div>
      )}
    </div>
  );
};

Timer.propTypes = {
  startDate: PropTypes.string.isRequired,
  endDate: PropTypes.string.isRequired
};

export default Timer;

// Example usage in your component
import Timer from '../components/Common/Timer';

function YourComponent() {
  return (
    <Timer 
      startDate="2025-09-20T10:00:00Z" // Use ISO string format
      endDate="2025-09-22T18:00:00Z"   // Use ISO string format
    />
  );
}