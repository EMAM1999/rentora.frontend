import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { FaUser, FaLock } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useEffect } from 'react';

export default function ProfilePage() {
  const { user, updateProfile, changePassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    gender: user?.gender || '',
    date_of_birth: user?.date_of_birth ? user.date_of_birth.split('T')[0] : ''
  });
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        full_name: user.full_name || '',
        phone: user.phone || '',
        gender: user.gender || '',
        date_of_birth: user.date_of_birth ? user.date_of_birth.split('T')[0] : ''
      });
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await updateProfile(profileData);
    setLoading(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (passwordData.new_password !== passwordData.confirm_password) {
      toast.error('Passwords do not match');
      return;
    }

    if (passwordData.new_password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const result = await changePassword(
      passwordData.current_password,
      passwordData.new_password
    );
    if (result.success) {
      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
    }
    setLoading(false);
  };

  return (
    <div className="profile">
      <h1 className="profile-title">Profile Settings</h1>

      <div className="profile-grid">
        <div className="profile-card">
          <h2 className="profile-card-title">
            <FaUser /> Personal Information
          </h2>

          <form onSubmit={handleProfileUpdate}>
            <div className="profile-form-group">
              <label className="profile-label">Full Name</label>
              <input
                type="text"
                value={profileData.full_name}
                onChange={(e) => setProfileData({ ...profileData, full_name: e.target.value })}
                className="profile-input"
                required
              />
            </div>

            <div className="profile-form-group">
              <label className="profile-label">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="profile-input"
              />
              <p className="profile-hint">Email cannot be changed</p>
            </div>

            <div className="profile-form-group">
              <label className="profile-label">Phone</label>
              <input
                type="tel"
                value={profileData.phone}
                onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                className="profile-input"
              />
            </div>

            <div className="profile-form-group">
              <label className="profile-label">Gender</label>
              <select
                value={profileData.gender}
                onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                className="profile-select"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </div>

            <div className="profile-form-group">
              <label className="profile-label">Date of Birth</label>
              <input
                type="date"
                value={profileData.date_of_birth}
                onChange={(e) => setProfileData({
                  ...profileData, date_of_birth: e.target.value ? e.target.value.split('T')[0] : ''
                 })}
                className="profile-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="profile-btn profile-btn-primary"
            >
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
          </form>
        </div>

        <div className="profile-card">
          <h2 className="profile-card-title">
            <FaLock /> Change Password
          </h2>

          <form onSubmit={handlePasswordChange}>
            <div className="profile-form-group">
              <label className="profile-label">Current Password</label>
              <input
                type="password"
                value={passwordData.current_password}
                onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                className="profile-input"
                required
              />
            </div>

            <div className="profile-form-group">
              <label className="profile-label">New Password</label>
              <input
                type="password"
                value={passwordData.new_password}
                onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                className="profile-input"
                required
                minLength="6"
              />
            </div>

            <div className="profile-form-group">
              <label className="profile-label">Confirm New Password</label>
              <input
                type="password"
                value={passwordData.confirm_password}
                onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                className="profile-input"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="profile-btn profile-btn-success"
            >
              {loading ? 'Changing...' : 'Change Password'}
            </button>
          </form>

          <div className="profile-info-box">
            <p className="profile-info-box-title">Account Information</p>
            <p className="profile-info-box-item">Member since: {new Date(user?.created_at).toLocaleDateString()}</p>
            <p className="profile-info-box-item">Account type: {user?.is_verified ? 'Verified' : 'Not Verified'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}