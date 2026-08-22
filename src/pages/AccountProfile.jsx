import React, { useState, useEffect, useContext } from 'react';
import { UserCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { QueueContext } from '../context/QueueContext';
import './AccountProfile.css';

export default function AccountProfile() {
  const [userData, setUserData] = useState({
    fullName: '',
    email: '',
    company: '',
    corpPhone: '',
    position: '',
    country: '',
    state: '',
  });

  const [notificationSettings, setNotificationSettings] = useState({
    onceADay: false,
    onceAWeek: false,
    onceAMonth: false,
    other: false,
    otherText: '',
    timeZone: 'UTC',
  });

  const [isSaved, setIsSaved] = useState(false);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const { setShowLedger, setActiveTab } = useContext(QueueContext);
  const navigate = useNavigate();

  useEffect(() => {
    setActiveTab("accountprofile");
    return () => setActiveTab(null);
  }, [setActiveTab]);

  // Fetch countries from CountriesNow API
  useEffect(() => {
    fetch('https://countriesnow.space/api/v0.1/countries')
      .then(res => res.json())
      .then(data => {
        if (data?.data) {
          setCountries(data.data.map(c => c.country).sort());
        }
      })
      .catch(err => console.error('Failed to fetch countries:', err));
  }, []);

  // Show ledger only while success screen is visible; hide on unmount/navigate away
  useEffect(() => {
    setShowLedger(isSaved);
    return () => setShowLedger(false);
  }, [isSaved]);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setUserData({
        fullName: user.fullName || user.name || '',
        email: user.email || '',
        company: user.company || '',
        corpPhone: user.corpPhone || user.phone || '',
        position: user.position || '',
        country: user.country || '',
        state: user.state || '',
      });
      // Fetch states if country is already set
      if (user.country) {
        fetch('https://countriesnow.space/api/v0.1/countries/states', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ country: user.country }),
        })
          .then(res => res.json())
          .then(data => {
            if (data?.data?.states) {
              setStates(data.data.states.map(s => s.name).sort());
            }
          })
          .catch(err => console.error('Failed to fetch states:', err));
      }
    }

    const storedNotifications = localStorage.getItem('notificationSettings');
    if (storedNotifications) {
      setNotificationSettings(JSON.parse(storedNotifications));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedData = { ...userData, [name]: value };
    // Reset state when country changes
    if (name === 'country') {
      updatedData.state = '';
      setStates([]);
      if (value) {
        fetch('https://countriesnow.space/api/v0.1/countries/states', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ country: value }),
        })
          .then(res => res.json())
          .then(data => {
            if (data?.data?.states) {
              setStates(data.data.states.map(s => s.name).sort());
            }
          })
          .catch(err => console.error('Failed to fetch states:', err));
      }
    }
    setUserData(updatedData);
    localStorage.setItem('user', JSON.stringify(updatedData));
  };

  const handleNotificationChange = (e) => {
    const { name, type, checked, value } = e.target;
    const updatedSettings = {
      ...notificationSettings,
      [name]: type === 'checkbox' ? checked : value,
    };
    setNotificationSettings(updatedSettings);
    localStorage.setItem('notificationSettings', JSON.stringify(updatedSettings));
  };

  const handleSave = () => {
    setIsSaved(true);
  };

  return (
    <div className={`account-profile-container ${isSaved ? 'success-state' : ''}`}>
      {isSaved ? (
        <div className="success-screen">
          <div
            className="success-header"
            onClick={() => navigate('/pause-opportunities')}
            style={{ cursor: 'pointer' }}
          >
            <h1>Let's Get Started</h1>
          </div>
          <p className="success-tagline">"Turning pause moments into verified conversions"</p>
        </div>
      ) : (
        <>
          <div className="profile-header-section">
            <UserCircle size={28} className="profile-header-icon" />
            <h1 className="profile-header-title">Account Profile</h1>
          </div>
          <div className="profile-content">
        <form className="profile-form">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              value={userData.fullName}
              onChange={handleChange}
              placeholder="Enter full name"
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={userData.email}
              onChange={handleChange}
              placeholder="Enter email address"
            />
          </div>

          <div className="form-group">
            <label>Company</label>
            <input
              type="text"
              name="company"
              value={userData.company}
              onChange={handleChange}
              placeholder="Enter company name"
            />
          </div>

          <div className="form-group">
            <label>Corp Phone</label>
            <input
              type="tel"
              name="corpPhone"
              value={userData.corpPhone}
              onChange={handleChange}
              placeholder="Enter corporate phone"
            />
          </div>

          <div className="form-group">
            <label>Position</label>
            <select
              name="position"
              value={userData.position}
              onChange={handleChange}
              className="position-select"
            >
              <option value="">Select a position</option>
              <option value="Brand Manager">Brand Manager</option>
              <option value="Marketing Director">Marketing Director</option>
              <option value="Media Buyer">Media Buyer</option>
              <option value="Media Planner">Media Planner</option>
              <option value="Performance Marketing Manager">Performance Marketing Manager</option>
              <option value="Digital Marketing Manager">Digital Marketing Manager</option>
              <option value="CMO (Chief Marketing Officer)">CMO (Chief Marketing Officer)</option>
              <option value="Agency Account Executive">Agency Account Executive</option>
              <option value="Agency Account Manager">Agency Account Manager</option>
              <option value="Strategy / Planning Director">Strategy / Planning Director</option>
              <option value="Programmatic Trader">Programmatic Trader</option>
              <option value="Analytics / Insights Manager">Analytics / Insights Manager</option>
              <option value="Procurement / Finance">Procurement / Finance</option>
              <option value="Creative Director">Creative Director</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Country</label>
            <select
              name="country"
              value={userData.country}
              onChange={handleChange}
              className="position-select"
            >
              <option value="">Select a country</option>
              {countries.map((country) => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>State</label>
            <select
              name="state"
              value={userData.state}
              onChange={handleChange}
              className="position-select"
              disabled={states.length === 0}
              size={1}
            >
              <option value="">{states.length === 0 ? 'Select a country first' : 'Select a state'}</option>
              {states.map((state) => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
          </div>
        </form>

        <div className="conversion-notification-section">
          <h2>Conversion Notification</h2>
          <div className="notification-options">
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="onceADay"
                name="onceADay"
                checked={notificationSettings.onceADay}
                onChange={handleNotificationChange}
              />
              <label htmlFor="onceADay">Once a day</label>
            </div>

            <div className="checkbox-group">
              <input
                type="checkbox"
                id="onceAWeek"
                name="onceAWeek"
                checked={notificationSettings.onceAWeek}
                onChange={handleNotificationChange}
              />
              <label htmlFor="onceAWeek">Once a week</label>
            </div>

            <div className="checkbox-group">
              <input
                type="checkbox"
                id="onceAMonth"
                name="onceAMonth"
                checked={notificationSettings.onceAMonth}
                onChange={handleNotificationChange}
              />
              <label htmlFor="onceAMonth">Once a month</label>
            </div>
          </div>

          <div className="other-notification">
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="other"
                name="other"
                checked={notificationSettings.other}
                onChange={handleNotificationChange}
              />
              <label htmlFor="other">Other</label>
            </div>
            <input
              type="text"
              name="otherText"
              value={notificationSettings.otherText}
              onChange={handleNotificationChange}
              placeholder="Specify other frequency"
              className="other-input"
            />
          </div>

          <div className="notification-actions">
            <button className="save-notification-btn" onClick={handleSave}>Save</button>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
