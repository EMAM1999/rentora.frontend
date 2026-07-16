import React, { useState, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { FaUser, FaLock, FaCamera, FaUserCircle } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useEffect } from 'react';
import imageCompression from 'browser-image-compression';

export default function ProfilePage() {
  const { user, updateProfile, changePassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const fileInputRef = useRef(null);

  const [profileData, setProfileData] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    gender: user?.gender || '',
    date_of_birth: user?.date_of_birth ? user.date_of_birth.split('T')[0] : '',
    profile_image: user?.profile_image || ''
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
        date_of_birth: user.date_of_birth ? user.date_of_birth.split('T')[0] : '',
        profile_image: user.profile_image || ''
      });
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    console.log(profileData);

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

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    setImageLoading(true);

    try {
      // Create a unique filename
      const timestamp = Date.now();
      const extension = file.name.split('.').pop();
      const filename = `avatar_${user?.id || user?.full_name}_${timestamp}.${extension}`;

      // Show preview immediately
      // Read the file as data URL for preview
      const reader = new FileReader();
      reader.onloadend = () => {
        console.log(reader.result);

        setProfileData(prev => ({
          ...prev,
          profile_image: reader.result // Show temporary preview
        }));
      };
      reader.readAsDataURL(file);

      // Save the image to assets/images path
      const base64Data = await saveImage(file, filename);

      const result = await updateProfile({
        ...profileData,
        profile_image: reader.result // Save the path to database
      });

      if (result.success) {
        toast.success('Profile image updated successfully');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
      // Revert preview on error
      setProfileData(prev => ({
        ...prev,
        profile_image: user?.profile_image || ''
      }));
    } finally {
      setImageLoading(false);
    }
  };

  const saveImage = async (file, filename) => {
    try {
      // Compression options
      const options = {
        maxSizeMB: 0.1,           // 100KB max size
        maxWidthOrHeight: 400,    // Max width/height in pixels
        useWebWorker: true,
        fileType: 'image/jpeg',
        initialQuality: 0.8
      };

      // Compress the image
      const compressedFile = await imageCompression(file, options);

      // Convert to base64
      const base64Data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(compressedFile);
      });

      return base64Data;

    } catch (error) {
      console.error('Error compressing image:', error);
      toast.error('Failed to compress image');
      throw error;
    }
  };


  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="profile">
      {/* <h1 className="profile-title">Profile Settings</h1> */}

      <div className="profile-grid">
        <div className="profile-card">
          {/* Profile Image Section */}
          <div className="profile-avatar-section">
            <div className="profile-avatar-container">
              {console.log(profileData.profile_image)}
              {profileData.profile_image ? (
                <img
                  src={profileData.profile_image}
                  alt="Profile"
                  className="profile-avatar-image"
                />
              ) : (
                <FaUserCircle className="profile-avatar-placeholder" />
              )}
              <button
                className="profile-avatar-upload-btn"
                onClick={triggerFileInput}
                disabled={imageLoading}
                title="Upload profile image"
              >
                <FaCamera />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="profile-avatar-input"
                disabled={imageLoading}
              />
            </div>
            {imageLoading && <p className="profile-avatar-loading">Uploading...</p>}
          </div>
          <div className="profile-info-box">
            <p className="profile-info-box-title">Account Information</p>
            <p className="profile-info-box-item">Member since: {new Date(user?.created_at).toLocaleDateString()}</p>
            <p className="profile-info-box-item">Account type: {user?.is_verified ? 'Verified' : 'Not Verified'}</p>
          </div>
        </div>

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
              <label className="profile-label">Email
                {" "}
                <span className="profile-hint">(Unchangable)</span></label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="profile-input"
              />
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
        </div>
      </div>
    </div>
  );
}

