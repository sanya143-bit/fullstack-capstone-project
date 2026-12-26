import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Profile.css';
import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';

const Profile = () => {
    const navigate = useNavigate();
    const { setUserName } = useAppContext();

    const [userDetails, setUserDetails] = useState({
        name: '',
        email: ''
    });
    const [updatedDetails, setUpdatedDetails] = useState({
        name: '',
        email: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const name = sessionStorage.getItem('name') || '';
        const email = sessionStorage.getItem('email') || '';

        setUserDetails({ name, email });
        setUpdatedDetails({ name, email });
    }, []);

    const handleChange = (event) => {
        setUpdatedDetails({
            ...updatedDetails,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage('');
        setError('');

        const authtoken = sessionStorage.getItem('auth-token');

        if (!authtoken) {
            navigate('/app/login');
            return;
        }

        try {
            const response = await fetch(
                `${urlConfig.backendUrl}/api/auth/update`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${authtoken}`,
                        'Email': userDetails.email
                    },
                    body: JSON.stringify(updatedDetails)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Profile update failed');
            }

            const newName = updatedDetails.name;

            setUserDetails(updatedDetails);
            setUserName(newName);
            sessionStorage.setItem('name', newName);

            if (data.email) {
                sessionStorage.setItem('email', data.email);
            }

            setIsEditing(false);
            setMessage('Name Changed Successfully!');
        } catch (err) {
            setError(err.message || 'Something went wrong');
        }
    };

    return (
        <div className="profile-container">
            <h2>My Profile</h2>

            {!isEditing ? (
                <div className="profile-details">
                    <p>Name: {userDetails.name}</p>
                    <p>Email: {userDetails.email}</p>
                    <button onClick={() => setIsEditing(true)}>
                        Edit Profile
                    </button>
                </div>
            ) : (
                <form onSubmit={handleSubmit}>
                    <div>
                        <label>Name</label>
                        <input
                            type="text"
                            name="name"
                            value={updatedDetails.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={updatedDetails.email}
                            disabled
                        />
                    </div>

                    <button type="submit">Save Changes</button>
                    <button
                        type="button"
                        onClick={() => {
                            setUpdatedDetails(userDetails);
                            setIsEditing(false);
                        }}
                    >
                        Cancel
                    </button>
                </form>
            )}

            {message && <p>{message}</p>}
            {error && <p>{error}</p>}
        </div>
    );
};

export default Profile;
