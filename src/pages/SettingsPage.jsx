import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import Input from '../components/Input';
import { Bell, Lock, CreditCard, User, Check, X, Shield, Cpu, ChevronRight, LogOut, Mail, Globe, MapPin, Trash2, Briefcase, Plus, Settings, Phone, Calendar, Search, Camera, ChevronDown, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabaseClient';
import { api } from '../services/api';
import { sendLoginLink } from '../services/emailService';

// ─── Payment Section Component ─────────────────────────────────────
const PLANS = {
    candidates: {
        label: 'Candidates',
        subtitle: 'Students, Freshers, Job Seekers & Professionals',
        free: {
            name: 'Free',
            tagline: 'Start showcasing your skills',
            price: '$0',
            features: [
                'Profile Creation',
                'Explore Skill & Job Page',
                'Messaging',
                'Unlimited Video & Audio Uploads',
                '10 Skill Tags',
            ],
        },
        premium: {
            name: 'Premium',
            tagline: 'Supercharge your visibility',
            price: 'Coming Soon',
            badgeText: 'Unlock more Opportunities',
            features: [
                'Everything in Free, plus:',
                'Priority New Job Notification',
                'AI Skill-Analysis Tools',
                'Skill Performance Dashboard',
                'Verified Badge',
                'Profile Boosting Tools',
                'Search Optimization',
                'Higher-Quality Uploads',
                'Advanced Editing Tools',
                '20–30 Skill Tags',
                'Enhanced Support',
            ],
        },
    },
    recruiters: {
        label: 'Recruiters & Companies',
        subtitle: 'Hiring teams and talent acquisition professionals',
        free: {
            name: 'Free',
            tagline: 'Discover skill-first talent',
            price: '$0',
            features: [
                'Profile Creation',
                'Explore Page',
                'Job Page',
                'Messaging',
            ],
        },
        premium: {
            name: 'Premium',
            tagline: 'Hire Top Applicants',
            price: 'Coming Soon',
            badgeText: '⭐ Best Value',
            features: [
                'Everything in Free, plus:',
                'Job Postings & Sponsored Job Boosting',
                'Advanced Skill Tag Search & Filtering',
                'AI-Powered Candidate Matching',
                'Custom Video Application Questions',
                'AI Video, Audio Summaries & Fit Score',
                'Saved Talent Pools & Shortlist Folders',
                'Trending Talent Dashboard\n(Top Emerging Candidates by Skill)',
                'Skill Gap & Role-Fit Analysis',
                'Enhanced Company Profile & Branding',
                'Multi-User Access & Collaboration Controls',
            ],
        },
    },
};

const PlanCard = ({ plan, isPremium }) => (
    <div className={`relative flex flex-col rounded-2xl p-6 md:p-8 h-full transition-all duration-200 ${isPremium
        ? 'bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-700 text-white shadow-2xl shadow-purple-200 ring-2 ring-purple-400/30'
        : 'bg-white border border-gray-200 text-gray-900 shadow-sm'
        }`}>
        {isPremium && plan.badgeText && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg whitespace-nowrap">
                    {plan.badgeText}
                </span>
            </div>
        )}

        {/* Header */}
        <div className="mb-6">
            <h3 className={`text-2xl font-extrabold mb-1 ${isPremium ? 'text-white' : 'text-gray-900'}`}>
                {plan.name}
            </h3>
            <p className={`text-sm ${isPremium ? 'text-purple-200' : 'text-gray-500'}`}>
                {plan.tagline}
            </p>
        </div>

        {/* Price */}
        <div className="mb-6">
            <p className={`text-3xl font-extrabold tracking-tight ${isPremium ? 'text-white' : 'text-gray-900'}`}>
                {plan.price}
            </p>
        </div>

        {/* CTA Button */}
        <button
            disabled={isPremium}
            className={`w-full py-3 rounded-xl font-bold text-sm mb-8 transition-all ${isPremium
                ? 'bg-white/20 text-white/70 cursor-not-allowed border border-white/20'
                : 'bg-purple-600 text-white hover:bg-purple-700 shadow-md hover:shadow-lg'
                }`}
        >
            {isPremium ? 'Upgrade Premium' : 'Current Plan'}
        </button>

        {/* Divider */}
        <div className={`border-t mb-6 ${isPremium ? 'border-white/20' : 'border-gray-100'}`} />

        {/* Features */}
        <ul className="space-y-3 flex-1">
            {plan.features.map((feat, i) => (
                i === 0 && feat.endsWith(':') ? (
                    <li key={i} className={`text-xs font-bold uppercase tracking-wider ${isPremium ? 'text-purple-200' : 'text-gray-400'}`}>
                        {feat}
                    </li>
                ) : (
                    <li key={i} className="flex items-start gap-3">
                        <div className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${isPremium ? 'bg-white/20' : 'bg-purple-100'
                            }`}>
                            <Check size={10} className={isPremium ? 'text-white' : 'text-purple-600'} strokeWidth={3} />
                        </div>
                        <span className={`text-sm leading-snug whitespace-pre-line ${isPremium ? 'text-purple-50' : 'text-gray-600'}`}>
                            {feat}
                        </span>
                    </li>
                )
            ))}
        </ul>
    </div>
);

const PaymentSection = () => {
    const [activeTab, setActiveTab] = useState('candidates');
    const plan = PLANS[activeTab];

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-10 animate-in fade-in slide-in-from-right-4 duration-300">
            {/* Header */}
            <div className="mb-8 text-left">
                <h2 className="text-2xl font-bold text-gray-900">Plans & Pricing</h2>
                <p className="text-gray-500 mt-1">Choose the plan that fits your needs.</p>
            </div>

            {/* Tab Switcher */}
            <div className="flex justify-center mb-10">
                <div className="inline-flex bg-gray-100 rounded-xl p-1 gap-1">
                    {Object.entries(PLANS).map(([key, val]) => (
                        <button
                            key={key}
                            onClick={() => setActiveTab(key)}
                            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === key
                                ? 'bg-white text-purple-700 shadow-sm'
                                : 'text-gray-500 hover:text-gray-800'
                                }`}
                        >
                            {val.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Subtitle */}
            <p className="text-sm text-gray-400 mb-8 -mt-6 text-center">{plan.subtitle}</p>

            {/* Plan Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <PlanCard plan={plan.free} isPremium={false} />
                <PlanCard plan={plan.premium} isPremium={true} />
            </div>

            {/* Footer note */}
            <p className="text-xs text-gray-400 text-center mt-8">
                Premium pricing will be announced soon. We'll notify you when it's available.
            </p>
        </div>
    );
};
// ────────────────────────────────────────────────────────────────────

const SettingsPage = () => {
    const { user, updateUser, logout } = useAuth();
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState('Profile');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [passwordSaved, setPasswordSaved] = useState(false);
    const [passwordError, setPasswordError] = useState('');

    // Skills state
    const [skillInput, setSkillInput] = useState('');
    const [skills, setSkills] = useState(user?.skills || []);

    // Account Deactivation state
    const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);
    const [deactivatePassword, setDeactivatePassword] = useState('');

    // Submit Query state
    const [queryForm, setQueryForm] = useState({ subject: '', message: '' });
    const [querySaving, setQuerySaving] = useState(false);
    const [querySaved, setQuerySaved] = useState(false);
    const [queryError, setQueryError] = useState('');

    // Account Deletion state
    const [deleteStep, setDeleteStep] = useState(0); // 0: hidden, 1: form, 2: otp, 3: deleting
    const [deleteEmail, setDeleteEmail] = useState('');
    const [deletePassword, setDeletePassword] = useState('');
    const [deleteOtp, setDeleteOtp] = useState('');
    const [deleteOtpSent, setDeleteOtpSent] = useState('');
    const [deleteSending, setDeleteSending] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    // Data Privacy state
    const [dataRequestSending, setDataRequestSending] = useState(false);
    const [dataRequestSent, setDataRequestSent] = useState(false);
    const [dataRequestError, setDataRequestError] = useState('');

    // Profile form state
    const [profileForm, setProfileForm] = useState({
        first_name: '',
        last_name: '',
        username: '',
        email: '',
        country_code: '+1',
        phone_number: '',
        city: '',
        country: '',
        dob_day: '',
        dob_month: '',
        dob_year: '',
    });
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [avatarFile, setAvatarFile] = useState(null);
    const [profileSaving, setProfileSaving] = useState(false);
    const [profileSaved, setProfileSaved] = useState(false);

    // Dropdown states
    const [showCountryCodeDropdown, setShowCountryCodeDropdown] = useState(false);
    const [countryCodeSearch, setCountryCodeSearch] = useState('');
    const [showLocationDropdown, setShowLocationDropdown] = useState(false);
    const [locationSearch, setLocationSearch] = useState('');
    const countryCodeRef = useRef(null);
    const locationRef = useRef(null);

    // Country codes data
    const countryCodes = [
        { code: '+1', country: 'US', flag: '🇺🇸', name: 'United States' },
        { code: '+1', country: 'CA', flag: '🇨🇦', name: 'Canada' },
        { code: '+44', country: 'GB', flag: '🇬🇧', name: 'United Kingdom' },
        { code: '+91', country: 'IN', flag: '🇮🇳', name: 'India' },
        { code: '+61', country: 'AU', flag: '🇦🇺', name: 'Australia' },
        { code: '+49', country: 'DE', flag: '🇩🇪', name: 'Germany' },
        { code: '+33', country: 'FR', flag: '🇫🇷', name: 'France' },
        { code: '+81', country: 'JP', flag: '🇯🇵', name: 'Japan' },
        { code: '+86', country: 'CN', flag: '🇨🇳', name: 'China' },
        { code: '+82', country: 'KR', flag: '🇰🇷', name: 'South Korea' },
        { code: '+55', country: 'BR', flag: '🇧🇷', name: 'Brazil' },
        { code: '+52', country: 'MX', flag: '🇲🇽', name: 'Mexico' },
        { code: '+39', country: 'IT', flag: '🇮🇹', name: 'Italy' },
        { code: '+34', country: 'ES', flag: '🇪🇸', name: 'Spain' },
        { code: '+31', country: 'NL', flag: '🇳🇱', name: 'Netherlands' },
        { code: '+46', country: 'SE', flag: '🇸🇪', name: 'Sweden' },
        { code: '+47', country: 'NO', flag: '🇳🇴', name: 'Norway' },
        { code: '+45', country: 'DK', flag: '🇩🇰', name: 'Denmark' },
        { code: '+41', country: 'CH', flag: '🇨🇭', name: 'Switzerland' },
        { code: '+43', country: 'AT', flag: '🇦🇹', name: 'Austria' },
        { code: '+48', country: 'PL', flag: '🇵🇱', name: 'Poland' },
        { code: '+351', country: 'PT', flag: '🇵🇹', name: 'Portugal' },
        { code: '+353', country: 'IE', flag: '🇮🇪', name: 'Ireland' },
        { code: '+358', country: 'FI', flag: '🇫🇮', name: 'Finland' },
        { code: '+7', country: 'RU', flag: '🇷🇺', name: 'Russia' },
        { code: '+90', country: 'TR', flag: '🇹🇷', name: 'Turkey' },
        { code: '+966', country: 'SA', flag: '🇸🇦', name: 'Saudi Arabia' },
        { code: '+971', country: 'AE', flag: '🇦🇪', name: 'UAE' },
        { code: '+972', country: 'IL', flag: '🇮🇱', name: 'Israel' },
        { code: '+27', country: 'ZA', flag: '🇿🇦', name: 'South Africa' },
        { code: '+234', country: 'NG', flag: '🇳🇬', name: 'Nigeria' },
        { code: '+254', country: 'KE', flag: '🇰🇪', name: 'Kenya' },
        { code: '+20', country: 'EG', flag: '🇪🇬', name: 'Egypt' },
        { code: '+60', country: 'MY', flag: '🇲🇾', name: 'Malaysia' },
        { code: '+65', country: 'SG', flag: '🇸🇬', name: 'Singapore' },
        { code: '+66', country: 'TH', flag: '🇹🇭', name: 'Thailand' },
        { code: '+62', country: 'ID', flag: '🇮🇩', name: 'Indonesia' },
        { code: '+63', country: 'PH', flag: '🇵🇭', name: 'Philippines' },
        { code: '+84', country: 'VN', flag: '🇻🇳', name: 'Vietnam' },
        { code: '+92', country: 'PK', flag: '🇵🇰', name: 'Pakistan' },
        { code: '+880', country: 'BD', flag: '🇧🇩', name: 'Bangladesh' },
        { code: '+94', country: 'LK', flag: '🇱🇰', name: 'Sri Lanka' },
        { code: '+977', country: 'NP', flag: '🇳🇵', name: 'Nepal' },
        { code: '+64', country: 'NZ', flag: '🇳🇿', name: 'New Zealand' },
        { code: '+54', country: 'AR', flag: '🇦🇷', name: 'Argentina' },
        { code: '+56', country: 'CL', flag: '🇨🇱', name: 'Chile' },
        { code: '+57', country: 'CO', flag: '🇨🇴', name: 'Colombia' },
        { code: '+51', country: 'PE', flag: '🇵🇪', name: 'Peru' },
    ];

    // Location data
    const locations = [
        'New York, United States', 'Los Angeles, United States', 'Chicago, United States', 'San Francisco, United States',
        'Seattle, United States', 'Austin, United States', 'Boston, United States', 'Miami, United States',
        'London, United Kingdom', 'Manchester, United Kingdom', 'Edinburgh, United Kingdom',
        'Toronto, Canada', 'Vancouver, Canada', 'Montreal, Canada',
        'Mumbai, India', 'Bangalore, India', 'Delhi, India', 'Hyderabad, India', 'Chennai, India', 'Pune, India',
        'Sydney, Australia', 'Melbourne, Australia', 'Brisbane, Australia',
        'Berlin, Germany', 'Munich, Germany', 'Frankfurt, Germany',
        'Paris, France', 'Lyon, France', 'Marseille, France',
        'Tokyo, Japan', 'Osaka, Japan',
        'Beijing, China', 'Shanghai, China', 'Shenzhen, China',
        'Seoul, South Korea', 'Busan, South Korea',
        'São Paulo, Brazil', 'Rio de Janeiro, Brazil',
        'Mexico City, Mexico', 'Dubai, UAE', 'Abu Dhabi, UAE',
        'Singapore, Singapore', 'Kuala Lumpur, Malaysia',
        'Bangkok, Thailand', 'Jakarta, Indonesia',
        'Amsterdam, Netherlands', 'Stockholm, Sweden', 'Oslo, Norway',
        'Copenhagen, Denmark', 'Zurich, Switzerland', 'Dublin, Ireland',
        'Lisbon, Portugal', 'Madrid, Spain', 'Barcelona, Spain',
        'Rome, Italy', 'Milan, Italy', 'Tel Aviv, Israel',
        'Cape Town, South Africa', 'Lagos, Nigeria', 'Nairobi, Kenya', 'Cairo, Egypt',
    ];

    const filteredCountryCodes = countryCodes.filter(c =>
        c.name.toLowerCase().includes(countryCodeSearch.toLowerCase()) ||
        c.code.includes(countryCodeSearch) ||
        c.country.toLowerCase().includes(countryCodeSearch.toLowerCase())
    );

    const filteredLocations = locations.filter(l =>
        l.toLowerCase().includes(locationSearch.toLowerCase())
    );

    // Load user data into form
    useEffect(() => {
        if (user) {
            let dobDay = '', dobMonth = '', dobYear = '';
            if (user.date_of_birth) {
                const dob = new Date(user.date_of_birth);
                dobDay = String(dob.getDate());
                dobMonth = String(dob.getMonth() + 1);
                dobYear = String(dob.getFullYear());
            }
            setProfileForm({
                first_name: user.first_name || '',
                last_name: user.last_name || '',
                username: user.username || '',
                email: user.email || '',
                country_code: user.country_code || '+1',
                phone_number: user.phone_number || '',
                city: user.city || '',
                country: user.country || '',
                dob_day: dobDay,
                dob_month: dobMonth,
                dob_year: dobYear,
            });
            setAvatarPreview(user.avatar_url || null);
            if (user.city && user.country) {
                setLocationSearch(`${user.city}, ${user.country}`);
            }
        }
    }, [user]);

    // Close dropdowns on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (countryCodeRef.current && !countryCodeRef.current.contains(e.target)) {
                setShowCountryCodeDropdown(false);
            }
            if (locationRef.current && !locationRef.current.contains(e.target)) {
                setShowLocationDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleProfileChange = (field, value) => {
        setProfileForm(prev => ({ ...prev, [field]: value }));
        setProfileSaved(false);
    };

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (file && file.size <= 2 * 1024 * 1024) {
            setAvatarFile(file);
            setAvatarPreview(URL.createObjectURL(file));
            setProfileSaved(false);
        } else if (file) {
            alert('File size must be under 2MB');
        }
    };

    const handleSaveProfile = async () => {
        setProfileSaving(true);
        try {
            let avatarUrl = user?.avatar_url;

            // Upload avatar if changed
            if (avatarFile) {
                const fileExt = avatarFile.name.split('.').pop();
                const fileName = `avatar_${user.id}-${Date.now()}.${fileExt}`;
                const { data: uploadData, error: uploadError } = await supabase.storage
                    .from('media')
                    .upload(fileName, avatarFile, { upsert: true });

                if (uploadError) {
                    console.error('Avatar upload error:', uploadError);
                } else {
                    const { data: urlData } = supabase.storage.from('media').getPublicUrl(fileName);
                    avatarUrl = urlData.publicUrl;
                }
            }

            // Build date_of_birth
            let dateOfBirth = null;
            if (profileForm.dob_year && profileForm.dob_month && profileForm.dob_day) {
                dateOfBirth = `${profileForm.dob_year}-${String(profileForm.dob_month).padStart(2, '0')}-${String(profileForm.dob_day).padStart(2, '0')}`;
            }

            const updates = {
                first_name: profileForm.first_name,
                last_name: profileForm.last_name,
                full_name: `${profileForm.first_name} ${profileForm.last_name}`.trim(),
                username: profileForm.username,
                email: profileForm.email,
                country_code: profileForm.country_code,
                phone_number: profileForm.phone_number,
                city: profileForm.city,
                country: profileForm.country,
                avatar_url: avatarUrl,
                date_of_birth: dateOfBirth,
            };

            await updateUser(updates);
            setProfileSaved(true);
            setAvatarFile(null);
            setTimeout(() => setProfileSaved(false), 3000);
        } catch (err) {
            console.error('Save profile error:', err);
            alert('Failed to save profile. Please try again.');
        } finally {
            setProfileSaving(false);
        }
    };

    const days = Array.from({ length: 31 }, (_, i) => i + 1);
    const months = [
        { value: 1, label: 'January' }, { value: 2, label: 'February' }, { value: 3, label: 'March' },
        { value: 4, label: 'April' }, { value: 5, label: 'May' }, { value: 6, label: 'June' },
        { value: 7, label: 'July' }, { value: 8, label: 'August' }, { value: 9, label: 'September' },
        { value: 10, label: 'October' }, { value: 11, label: 'November' }, { value: 12, label: 'December' }
    ];
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: currentYear - 1930 + 1 }, (_, i) => currentYear - i);

    // Experience State
    const [showAddExp, setShowAddExp] = useState(false);
    const [editingExpIndex, setEditingExpIndex] = useState(null);
    const [expForm, setExpForm] = useState({ company: '', title: '', location: '', start_month: '', start_year: '', end_month: '', end_year: '', description: '' });
    const [expLocationSearch, setExpLocationSearch] = useState('');
    const [showExpLocationDropdown, setShowExpLocationDropdown] = useState(false);
    const expLocationRef = useRef(null);
    const [expSaving, setExpSaving] = useState(false);

    // Education State
    const [showAddEdu, setShowAddEdu] = useState(false);
    const [editingEduIndex, setEditingEduIndex] = useState(null);
    const [eduForm, setEduForm] = useState({ university: '', degree: '', field_of_study: '', start_month: '', start_year: '', end_month: '', end_year: '', description: '' });
    const [eduSaving, setEduSaving] = useState(false);

    // Month/Year options for experience & education date pickers
    const expMonths = [
        { value: '1', label: 'January' }, { value: '2', label: 'February' }, { value: '3', label: 'March' },
        { value: '4', label: 'April' }, { value: '5', label: 'May' }, { value: '6', label: 'June' },
        { value: '7', label: 'July' }, { value: '8', label: 'August' }, { value: '9', label: 'September' },
        { value: '10', label: 'October' }, { value: '11', label: 'November' }, { value: '12', label: 'December' }
    ];
    const expYears = Array.from({ length: 50 }, (_, i) => new Date().getFullYear() - i);

    const filteredExpLocations = locations.filter(l =>
        l.toLowerCase().includes(expLocationSearch.toLowerCase())
    );

    // Close experience location dropdown on outside click
    useEffect(() => {
        const handleExpLocClick = (e) => {
            if (expLocationRef.current && !expLocationRef.current.contains(e.target)) {
                setShowExpLocationDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleExpLocClick);
        return () => document.removeEventListener('mousedown', handleExpLocClick);
    }, []);

    const handleExpChange = (field, value) => {
        setExpForm(prev => ({ ...prev, [field]: value }));
    };

    const saveExperience = async () => {
        setExpSaving(true);
        try {
            let newExp = [...(user?.experience || [])];
            if (editingExpIndex !== null) {
                newExp[editingExpIndex] = expForm;
            } else {
                newExp.push(expForm);
            }
            await updateUser({ experience: newExp });
            setShowAddExp(false);
            setEditingExpIndex(null);
            setExpForm({ company: '', title: '', location: '', start_month: '', start_year: '', end_month: '', end_year: '', description: '' });
            setExpLocationSearch('');
        } catch (err) {
            console.error('Save experience error:', err);
        } finally {
            setExpSaving(false);
        }
    };

    const editExperience = (index) => {
        const exp = user.experience[index];
        setExpForm(exp);
        setExpLocationSearch(exp.location || '');
        setEditingExpIndex(index);
        setShowAddExp(true);
    };

    const deleteExperience = async (index) => {
        if (window.confirm("Are you sure you want to delete this experience?")) {
            const newExp = user.experience.filter((_, i) => i !== index);
            await updateUser({ experience: newExp });
        }
    };

    const handleEduChange = (field, value) => {
        setEduForm(prev => ({ ...prev, [field]: value }));
    };

    const saveEducation = async () => {
        setEduSaving(true);
        try {
            let newEdu = [...(user?.education || [])];
            if (editingEduIndex !== null) {
                newEdu[editingEduIndex] = eduForm;
            } else {
                newEdu.push(eduForm);
            }
            await updateUser({ education: newEdu });
            setShowAddEdu(false);
            setEditingEduIndex(null);
            setEduForm({ university: '', degree: '', field_of_study: '', start_month: '', start_year: '', end_month: '', end_year: '', description: '' });
        } catch (err) {
            console.error('Save education error:', err);
        } finally {
            setEduSaving(false);
        }
    };

    const editEducation = (index) => {
        setEduForm(user.education[index]);
        setEditingEduIndex(index);
        setShowAddEdu(true);
    };

    const deleteEducation = async (index) => {
        if (window.confirm("Are you sure you want to delete this education entry?")) {
            const newEdu = user.education.filter((_, i) => i !== index);
            await updateUser({ education: newEdu });
        }
    };

    useEffect(() => {
        if (user?.skills) {
            setSkills(user.skills);
        }
    }, [user]);

    // Password validation state
    const [validation, setValidation] = useState({
        length: false,
        uppercase: false,
        special: false,
        number: false
    });

    useEffect(() => {
        setValidation({
            length: newPassword.length >= 8,
            uppercase: /[A-Z]/.test(newPassword),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword),
            number: /[0-9]/.test(newPassword)
        });
    }, [newPassword]);

    const isPasswordValid = Object.values(validation).every(Boolean) && confirmPassword === newPassword && confirmPassword.length > 0 && currentPassword.length > 0;

    const handleChangePassword = async () => {
        if (!isPasswordValid) return;
        if (newPassword !== confirmPassword) {
            setPasswordError('Passwords do not match');
            return;
        }
        setPasswordSaving(true);
        setPasswordError('');
        try {
            const result = await api.auth.changePassword(user.id, currentPassword, newPassword);
            if (result.message === 'Password changed successfully') {
                setPasswordSaved(true);
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
                setTimeout(() => setPasswordSaved(false), 3000);
            } else {
                setPasswordError(result.message || 'Failed to change password');
            }
        } catch (err) {
            console.error('Change password error:', err);
            setPasswordError('Failed to change password. Please try again.');
        } finally {
            setPasswordSaving(false);
        }
    };

    // Submit Query handler
    const handleSubmitQuery = async () => {
        if (!queryForm.subject.trim() || !queryForm.message.trim()) {
            setQueryError('Please fill in both subject and message');
            return;
        }
        setQuerySaving(true);
        setQueryError('');
        try {
            const result = await api.account.submitQuery(user?.id, user?.email, queryForm.subject, queryForm.message);
            if (result.message === 'Query submitted successfully') {
                setQuerySaved(true);
                setQueryForm({ subject: '', message: '' });
                setTimeout(() => setQuerySaved(false), 4000);
            } else {
                setQueryError(result.message || 'Failed to submit query');
            }
        } catch (err) {
            console.error('Submit query error:', err);
            setQueryError('Failed to submit query. Please try again.');
        } finally {
            setQuerySaving(false);
        }
    };

    // Send OTP for account deletion
    const handleSendDeleteOtp = async () => {
        if (!deleteEmail || !deletePassword) {
            setDeleteError('Please enter your email and password');
            return;
        }
        if (deleteEmail !== user?.email) {
            setDeleteError('Email does not match your account');
            return;
        }
        setDeleteSending(true);
        setDeleteError('');
        try {
            const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
            setDeleteOtpSent(generatedOtp);
            const link = `${window.location.origin}/settings?action=delete&otp=${generatedOtp}`;
            const emailResult = await sendLoginLink(deleteEmail, link);
            if (emailResult.success) {
                setDeleteStep(2);
            } else {
                setDeleteError('Failed to send OTP email. Please try again.');
            }
        } catch (err) {
            console.error('Send delete OTP error:', err);
            setDeleteError('Failed to send OTP. Please try again.');
        } finally {
            setDeleteSending(false);
        }
    };

    // Verify OTP and delete account
    const handleDeleteAccountFinal = async () => {
        if (deleteOtp !== deleteOtpSent) {
            setDeleteError('Invalid OTP. Please check and try again.');
            return;
        }
        setDeleteSending(true);
        setDeleteError('');
        try {
            const result = await api.account.deleteAccount(user?.id, deleteEmail, deletePassword);
            if (result.message === 'Account deleted successfully') {
                alert('Your account has been deleted successfully.');
                logout();
                navigate('/');
            } else {
                setDeleteError(result.message || 'Failed to delete account');
            }
        } catch (err) {
            console.error('Delete account error:', err);
            setDeleteError('Failed to delete account. Please try again.');
        } finally {
            setDeleteSending(false);
        }
    };

    // Handle data copy request
    const handleDataRequest = async () => {
        setDataRequestSending(true);
        setDataRequestError('');
        try {
            const result = await api.account.submitQuery(
                user?.id,
                user?.email,
                'Data Request',
                `User ${user?.name || user?.email} has requested a copy of their data.`
            );
            if (result.message === 'Query submitted successfully') {
                setDataRequestSent(true);
            } else {
                setDataRequestError(result.message || 'Failed to submit request');
            }
        } catch (err) {
            console.error('Data request error:', err);
            setDataRequestError('Failed to submit request. Please try again.');
        } finally {
            setDataRequestSending(false);
        }
    };

    const handleAddSkill = () => {
        if (skillInput.trim() && !skills.includes(skillInput.trim())) {
            const newSkills = [...skills, skillInput.trim()];
            setSkills(newSkills);
            updateUser({ skills: newSkills });
            setSkillInput('');
        }
    };

    const handleRemoveSkill = (skillToRemove) => {
        const newSkills = skills.filter(skill => skill !== skillToRemove);
        setSkills(newSkills);
        updateUser({ skills: newSkills });
    };

    const handleDeactivateAccount = () => {
        if (deactivatePassword === 'password') { // Mock check
            alert('Account deactivated successfully.');
            logout();
            navigate('/');
        } else {
            alert('Incorrect password.');
        }
    };

    const renderContent = () => {
        switch (activeSection) {
            case 'Profile':
                return (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-12 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="mb-8 md:mb-10">
                            <h2 className="text-2xl font-bold text-gray-900">Edit Profiles</h2>
                            <p className="text-gray-500 mt-1">Update your profile info</p>
                        </div>

                        {/* Profile Picture */}
                        <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8 mb-8 md:mb-10 pb-8 md:pb-10 border-b border-gray-100">
                            <div className="relative group cursor-pointer" onClick={() => document.getElementById('avatar-upload').click()}>
                                <div className="w-24 h-24 bg-purple-100 rounded-full flex items-center justify-center text-3xl font-bold text-purple-600 ring-4 ring-white shadow-lg overflow-hidden transition-transform group-hover:scale-105">
                                    {avatarPreview ? (
                                        <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <span>{profileForm.first_name?.[0]?.toUpperCase() || ''}{profileForm.last_name?.[0]?.toUpperCase() || ''}</span>
                                    )}
                                </div>
                                <div className="absolute bottom-0 right-0 bg-white p-1.5 rounded-full shadow-md border border-gray-100 text-gray-500 group-hover:text-purple-600 transition-colors">
                                    <Camera size={16} />
                                </div>
                            </div>
                            <div className="text-center md:text-left">
                                <h3 className="font-bold text-gray-900 text-lg">Profile Picture</h3>
                                <p className="text-sm text-gray-500 mb-3">PNG, JPG or GIF. Max size of 2MB</p>
                                <Button variant="outline" className="text-sm border-gray-200 hover:border-gray-300 w-full md:w-auto" onClick={() => document.getElementById('avatar-upload').click()}>
                                    Upload new image
                                </Button>
                                <input type="file" id="avatar-upload" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                            </div>
                        </div>

                        {/* Form Fields */}
                        <div className="space-y-6 md:space-y-8">
                            {/* First & Last Name */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">First Name</label>
                                    <input
                                        type="text"
                                        value={profileForm.first_name}
                                        onChange={(e) => handleProfileChange('first_name', e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                                        placeholder="Enter your first name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Last Name</label>
                                    <input
                                        type="text"
                                        value={profileForm.last_name}
                                        onChange={(e) => handleProfileChange('last_name', e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                                        placeholder="Enter your last name"
                                    />
                                </div>
                            </div>

                            {/* Username */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Username</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">@</span>
                                    <input
                                        type="text"
                                        value={profileForm.username}
                                        onChange={(e) => handleProfileChange('username', e.target.value)}
                                        className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                                        placeholder="username"
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                                <div className="relative">
                                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="email"
                                        value={profileForm.email}
                                        readOnly
                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-100/80 text-gray-500 cursor-not-allowed focus:outline-none transition-all"
                                        placeholder="your@email.com"
                                    />
                                </div>
                                <p className="text-xs text-gray-400 mt-1.5">Email cannot be changed directly. Contact support if needed.</p>
                            </div>

                            {/* Contact Number with Country Code */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Number</label>
                                <div className="flex gap-3">
                                    {/* Country Code Dropdown */}
                                    <div className="relative" ref={countryCodeRef} style={{ minWidth: '140px' }}>
                                        <button
                                            type="button"
                                            onClick={() => { setShowCountryCodeDropdown(!showCountryCodeDropdown); setCountryCodeSearch(''); }}
                                            className="w-full flex items-center gap-2 px-3 py-3 rounded-xl border border-gray-200 bg-gray-50/50 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all text-sm"
                                        >
                                            <span className="text-lg">{countryCodes.find(c => c.code === profileForm.country_code)?.flag || '🌍'}</span>
                                            <span className="font-medium text-gray-700">{profileForm.country_code}</span>
                                            <ChevronDown size={14} className="ml-auto text-gray-400" />
                                        </button>
                                        {showCountryCodeDropdown && (
                                            <div className="absolute top-full left-0 mt-1 w-72 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                                                <div className="p-2 border-b border-gray-100">
                                                    <div className="relative">
                                                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                                        <input
                                                            type="text"
                                                            value={countryCodeSearch}
                                                            onChange={(e) => setCountryCodeSearch(e.target.value)}
                                                            placeholder="Search country..."
                                                            className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                                                            autoFocus
                                                        />
                                                    </div>
                                                </div>
                                                <div className="max-h-48 overflow-y-auto">
                                                    {filteredCountryCodes.map((c, i) => (
                                                        <button
                                                            key={`${c.country}-${i}`}
                                                            type="button"
                                                            onClick={() => {
                                                                handleProfileChange('country_code', c.code);
                                                                setShowCountryCodeDropdown(false);
                                                            }}
                                                            className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-purple-50 transition-colors ${profileForm.country_code === c.code ? 'bg-purple-50 text-purple-700' : 'text-gray-700'}`}
                                                        >
                                                            <span className="text-lg">{c.flag}</span>
                                                            <span className="flex-grow text-left">{c.name}</span>
                                                            <span className="text-gray-400 font-mono text-xs">{c.code}</span>
                                                        </button>
                                                    ))}
                                                    {filteredCountryCodes.length === 0 && (
                                                        <div className="px-3 py-4 text-center text-sm text-gray-400">No results found</div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {/* Phone Number */}
                                    <div className="relative flex-grow">
                                        <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="tel"
                                            value={profileForm.phone_number}
                                            onChange={(e) => handleProfileChange('phone_number', e.target.value)}
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                                            placeholder="Enter phone number"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Location */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                                <div className="relative" ref={locationRef}>
                                    <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10" />
                                    <input
                                        type="text"
                                        value={locationSearch}
                                        onChange={(e) => { setLocationSearch(e.target.value); setShowLocationDropdown(true); }}
                                        onFocus={() => setShowLocationDropdown(true)}
                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                                        placeholder="Search city, country..."
                                    />
                                    {showLocationDropdown && locationSearch.length > 0 && (
                                        <div className="absolute top-full left-0 mt-1 w-full bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                                            <div className="max-h-48 overflow-y-auto">
                                                {filteredLocations.map((loc, i) => (
                                                    <button
                                                        key={i}
                                                        type="button"
                                                        onClick={() => {
                                                            const [city, country] = loc.split(', ');
                                                            handleProfileChange('city', city);
                                                            handleProfileChange('country', country);
                                                            setLocationSearch(loc);
                                                            setShowLocationDropdown(false);
                                                        }}
                                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-purple-50 transition-colors text-left"
                                                    >
                                                        <MapPin size={14} className="text-gray-400 shrink-0" />
                                                        <span>{loc}</span>
                                                    </button>
                                                ))}
                                                {filteredLocations.length === 0 && (
                                                    <div className="px-4 py-4 text-center text-sm text-gray-400">No locations found</div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Date of Birth */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Date of Birth</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {/* Day */}
                                    <div className="relative">
                                        <select
                                            value={profileForm.dob_day}
                                            onChange={(e) => handleProfileChange('dob_day', e.target.value)}
                                            className="w-full appearance-none px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all text-sm cursor-pointer"
                                        >
                                            <option value="">DD</option>
                                            {days.map(d => <option key={d} value={d}>{String(d).padStart(2, '0')}</option>)}
                                        </select>
                                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                    </div>
                                    {/* Month */}
                                    <div className="relative">
                                        <select
                                            value={profileForm.dob_month}
                                            onChange={(e) => handleProfileChange('dob_month', e.target.value)}
                                            className="w-full appearance-none px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all text-sm cursor-pointer"
                                        >
                                            <option value="">MM</option>
                                            {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                                        </select>
                                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                    </div>
                                    {/* Year */}
                                    <div className="relative">
                                        <select
                                            value={profileForm.dob_year}
                                            onChange={(e) => handleProfileChange('dob_year', e.target.value)}
                                            className="w-full appearance-none px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all text-sm cursor-pointer"
                                        >
                                            <option value="">YYYY</option>
                                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                                        </select>
                                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Save Changes Button at Bottom */}
                        <div className="mt-10 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-end gap-3">
                            <Button
                                onClick={handleSaveProfile}
                                disabled={profileSaving}
                                className={`px-8 py-3 rounded-xl font-bold text-white transition-all w-full md:w-auto ${profileSaving ? 'bg-purple-400 cursor-not-allowed' : profileSaved ? 'bg-green-500 hover:bg-green-600 shadow-lg shadow-green-200' : 'bg-purple-600 hover:bg-purple-700 shadow-lg shadow-purple-200 hover:shadow-xl'}`}
                            >
                                {profileSaving ? (
                                    <span className="flex items-center gap-2">
                                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                                        Saving...
                                    </span>
                                ) : profileSaved ? (
                                    <span className="flex items-center gap-2"><Check size={16} /> Saved!</span>
                                ) : (
                                    'Save Changes'
                                )}
                            </Button>
                        </div>
                    </div>
                );

            case 'Skills':
                return (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-12 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="mb-8 md:mb-10">
                            <h2 className="text-2xl font-bold text-gray-900">Skills</h2>
                            <p className="text-gray-500 mt-1">Showcase your expertise. These will appear on your profile.</p>
                        </div>

                        <div className="mb-8 p-4 md:p-6 bg-gray-50 rounded-xl border border-gray-100">
                            <div className="flex flex-col md:flex-row gap-3">
                                <Input
                                    placeholder="Add a new skill (e.g. React, Python)"
                                    value={skillInput}
                                    onChange={(e) => setSkillInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                                    className="flex-grow bg-white mb-0"
                                />
                                <Button onClick={handleAddSkill} className="bg-purple-600 hover:bg-purple-700 text-white px-6 shadow-lg shadow-purple-200 w-full md:w-auto">Add</Button>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2 md:gap-3">
                            {skills.map((skill, index) => (
                                <div key={index} className="group bg-white border border-gray-200 hover:border-purple-200 hover:bg-purple-50 text-gray-700 hover:text-purple-700 px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-all cursor-default">
                                    {skill}
                                    <button
                                        onClick={() => handleRemoveSkill(skill)}
                                        className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-purple-200 transition-colors text-gray-400 hover:text-purple-700"
                                    >
                                        <X size={12} />
                                    </button>
                                </div>
                            ))}
                            {skills.length === 0 && (
                                <div className="text-center w-full py-12 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl">
                                    <Cpu className="mx-auto mb-2 opacity-20" size={48} />
                                    <p>No skills added yet. Start typing above!</p>
                                </div>
                            )}
                        </div>
                    </div>
                );
            case 'Experience':
                return (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-12 animate-in fade-in slide-in-from-right-4 duration-300">

                        {/* ========== EXPERIENCE SECTION ========== */}
                        <div className="mb-10">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">Experience</h2>
                                    <p className="text-gray-500 mt-1">Add your professional experience</p>
                                </div>
                                <Button
                                    onClick={() => { setShowAddExp(true); setEditingExpIndex(null); setExpForm({ company: '', title: '', location: '', start_month: '', start_year: '', end_month: '', end_year: '', description: '' }); setExpLocationSearch(''); }}
                                    className="bg-purple-600 hover:bg-purple-700 text-white shadow-xl shadow-purple-200/50 px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transform hover:-translate-y-0.5"
                                >
                                    <Plus size={18} /> Add Experience
                                </Button>
                            </div>

                            {/* Saved Experience Entries */}
                            <div className="space-y-4 mb-6">
                                {(user?.experience || []).map((job, index) => (
                                    <div key={index} className="group p-5 bg-white border border-gray-100 rounded-xl hover:shadow-md transition-all relative">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-bold text-lg text-gray-900">{job.title}</h3>
                                                <p className="text-purple-600 font-bold text-sm">{job.company}</p>
                                                {job.location && <p className="text-gray-500 text-xs mt-0.5 flex items-center gap-1"><MapPin size={12} />{job.location}</p>}
                                                <p className="text-gray-400 text-xs font-bold uppercase mt-1">
                                                    {job.start_month && expMonths.find(m => m.value === job.start_month)?.label} {job.start_year}
                                                    {' — '}
                                                    {job.end_month && expMonths.find(m => m.value === job.end_month)?.label} {job.end_year || 'Present'}
                                                </p>
                                                {job.description && <p className="text-gray-600 text-sm mt-3 leading-relaxed">{job.description}</p>}
                                            </div>
                                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => editExperience(index)} className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                                                    <Settings size={16} />
                                                </button>
                                                <button onClick={() => deleteExperience(index)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {(!user?.experience || user.experience.length === 0) && !showAddExp && (
                                    <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl">
                                        <Briefcase className="mx-auto mb-2 opacity-20" size={48} />
                                        <p>No experience added yet.</p>
                                    </div>
                                )}
                            </div>

                            {/* Position Details Form */}
                            {showAddExp && (
                                <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 mb-6 animate-in fade-in slide-in-from-top-4">
                                    <h3 className="font-bold text-lg text-gray-900 mb-1">Position Details</h3>
                                    <p className="text-gray-500 text-sm mb-6">Fill in your work experience details</p>

                                    <div className="space-y-5">
                                        {/* Company Name */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Company or Organisation Name</label>
                                            <input
                                                type="text"
                                                value={expForm.company}
                                                onChange={(e) => handleExpChange('company', e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                                                placeholder="Eg. Apple"
                                            />
                                        </div>

                                        {/* Title */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Title</label>
                                            <input
                                                type="text"
                                                value={expForm.title}
                                                onChange={(e) => handleExpChange('title', e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                                                placeholder="Eg. Software Engineer"
                                            />
                                        </div>

                                        {/* Location (searchable) */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                                            <div className="relative" ref={expLocationRef}>
                                                <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10" />
                                                <input
                                                    type="text"
                                                    value={expLocationSearch}
                                                    onChange={(e) => { setExpLocationSearch(e.target.value); setShowExpLocationDropdown(true); }}
                                                    onFocus={() => setShowExpLocationDropdown(true)}
                                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                                                    placeholder="Search city, country..."
                                                />
                                                {showExpLocationDropdown && expLocationSearch.length > 0 && (
                                                    <div className="absolute top-full left-0 mt-1 w-full bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                                                        <div className="max-h-48 overflow-y-auto">
                                                            {filteredExpLocations.map((loc, i) => (
                                                                <button
                                                                    key={i}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        handleExpChange('location', loc);
                                                                        setExpLocationSearch(loc);
                                                                        setShowExpLocationDropdown(false);
                                                                    }}
                                                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-purple-50 transition-colors text-left"
                                                                >
                                                                    <MapPin size={14} className="text-gray-400 shrink-0" />
                                                                    <span>{loc}</span>
                                                                </button>
                                                            ))}
                                                            {filteredExpLocations.length === 0 && (
                                                                <div className="px-4 py-4 text-center text-sm text-gray-400">No locations found</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Start Date */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Start Date</label>
                                            <div className="grid grid-cols-2 gap-3">
                                                <select
                                                    value={expForm.start_month}
                                                    onChange={(e) => handleExpChange('start_month', e.target.value)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all appearance-none cursor-pointer"
                                                >
                                                    <option value="">Month</option>
                                                    {expMonths.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                                                </select>
                                                <select
                                                    value={expForm.start_year}
                                                    onChange={(e) => handleExpChange('start_year', e.target.value)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all appearance-none cursor-pointer"
                                                >
                                                    <option value="">Year</option>
                                                    {expYears.map(y => <option key={y} value={y}>{y}</option>)}
                                                </select>
                                            </div>
                                        </div>

                                        {/* End Date */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">End Date</label>
                                            <div className="grid grid-cols-2 gap-3">
                                                <select
                                                    value={expForm.end_month}
                                                    onChange={(e) => handleExpChange('end_month', e.target.value)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all appearance-none cursor-pointer"
                                                >
                                                    <option value="">Month</option>
                                                    {expMonths.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                                                </select>
                                                <select
                                                    value={expForm.end_year}
                                                    onChange={(e) => handleExpChange('end_year', e.target.value)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all appearance-none cursor-pointer"
                                                >
                                                    <option value="">Year</option>
                                                    {expYears.map(y => <option key={y} value={y}>{y}</option>)}
                                                </select>
                                            </div>
                                        </div>

                                        {/* Description */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                                            <textarea
                                                value={expForm.description}
                                                onChange={(e) => handleExpChange('description', e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 resize-none h-28 transition-all"
                                                placeholder="Describe your responsibilities and achievements..."
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3 mt-6">
                                        <Button variant="ghost" onClick={() => { setShowAddExp(false); setEditingExpIndex(null); setExpForm({ company: '', title: '', location: '', start_month: '', start_year: '', end_month: '', end_year: '', description: '' }); setExpLocationSearch(''); }}>Cancel</Button>
                                        <Button onClick={saveExperience} className="bg-purple-600 text-white" disabled={expSaving}>
                                            {expSaving ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</span> : 'Save Changes'}
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Divider */}
                        <hr className="border-gray-100 mb-10" />

                        {/* ========== EDUCATION SECTION ========== */}
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">Education</h2>
                                    <p className="text-gray-500 mt-1">Add your education details</p>
                                </div>
                                <Button
                                    onClick={() => { setShowAddEdu(true); setEditingEduIndex(null); setEduForm({ university: '', degree: '', field_of_study: '', start_month: '', start_year: '', end_month: '', end_year: '', description: '' }); }}
                                    className="bg-purple-600 hover:bg-purple-700 text-white shadow-xl shadow-purple-200/50 px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transform hover:-translate-y-0.5"
                                >
                                    <Plus size={18} /> Add Education
                                </Button>
                            </div>

                            {/* Saved Education Entries */}
                            <div className="space-y-4 mb-6">
                                {(user?.education || []).map((edu, index) => (
                                    <div key={index} className="group p-5 bg-white border border-gray-100 rounded-xl hover:shadow-md transition-all relative">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-bold text-lg text-gray-900">{edu.university}</h3>
                                                <p className="text-purple-600 font-bold text-sm">{edu.degree}{edu.field_of_study ? ` in ${edu.field_of_study}` : ''}</p>
                                                <p className="text-gray-400 text-xs font-bold uppercase mt-1">
                                                    {edu.start_month && expMonths.find(m => m.value === edu.start_month)?.label} {edu.start_year}
                                                    {' — '}
                                                    {edu.end_month && expMonths.find(m => m.value === edu.end_month)?.label} {edu.end_year || 'Present'}
                                                </p>
                                                {edu.description && <p className="text-gray-600 text-sm mt-3 leading-relaxed">{edu.description}</p>}
                                            </div>
                                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => editEducation(index)} className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                                                    <Settings size={16} />
                                                </button>
                                                <button onClick={() => deleteEducation(index)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {(!user?.education || user.education.length === 0) && !showAddEdu && (
                                    <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl">
                                        <GraduationCap className="mx-auto mb-2 opacity-20" size={48} />
                                        <p>No education added yet.</p>
                                    </div>
                                )}
                            </div>

                            {/* Education Details Form */}
                            {showAddEdu && (
                                <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 mb-6 animate-in fade-in slide-in-from-top-4">
                                    <h3 className="font-bold text-lg text-gray-900 mb-1">Education Details</h3>
                                    <p className="text-gray-500 text-sm mb-6">Fill in your education details</p>

                                    <div className="space-y-5">
                                        {/* University */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">University</label>
                                            <input
                                                type="text"
                                                value={eduForm.university}
                                                onChange={(e) => handleEduChange('university', e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                                                placeholder="Eg. Stanford University"
                                            />
                                        </div>

                                        {/* Degree */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Degree</label>
                                            <input
                                                type="text"
                                                value={eduForm.degree}
                                                onChange={(e) => handleEduChange('degree', e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                                                placeholder="Eg. Master's"
                                            />
                                        </div>

                                        {/* Field of Study */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Field of Study</label>
                                            <input
                                                type="text"
                                                value={eduForm.field_of_study}
                                                onChange={(e) => handleEduChange('field_of_study', e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                                                placeholder="Eg. Computer Science"
                                            />
                                        </div>

                                        {/* Start Date */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Start Date</label>
                                            <div className="grid grid-cols-2 gap-3">
                                                <select
                                                    value={eduForm.start_month}
                                                    onChange={(e) => handleEduChange('start_month', e.target.value)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all appearance-none cursor-pointer"
                                                >
                                                    <option value="">Month</option>
                                                    {expMonths.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                                                </select>
                                                <select
                                                    value={eduForm.start_year}
                                                    onChange={(e) => handleEduChange('start_year', e.target.value)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all appearance-none cursor-pointer"
                                                >
                                                    <option value="">Year</option>
                                                    {expYears.map(y => <option key={y} value={y}>{y}</option>)}
                                                </select>
                                            </div>
                                        </div>

                                        {/* End Date */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">End Date</label>
                                            <div className="grid grid-cols-2 gap-3">
                                                <select
                                                    value={eduForm.end_month}
                                                    onChange={(e) => handleEduChange('end_month', e.target.value)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all appearance-none cursor-pointer"
                                                >
                                                    <option value="">Month</option>
                                                    {expMonths.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                                                </select>
                                                <select
                                                    value={eduForm.end_year}
                                                    onChange={(e) => handleEduChange('end_year', e.target.value)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all appearance-none cursor-pointer"
                                                >
                                                    <option value="">Year</option>
                                                    {expYears.map(y => <option key={y} value={y}>{y}</option>)}
                                                </select>
                                            </div>
                                        </div>

                                        {/* Description */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                                            <textarea
                                                value={eduForm.description}
                                                onChange={(e) => handleEduChange('description', e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 resize-none h-28 transition-all"
                                                placeholder="Describe your studies, projects, or achievements..."
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3 mt-6">
                                        <Button variant="ghost" onClick={() => { setShowAddEdu(false); setEditingEduIndex(null); setEduForm({ university: '', degree: '', field_of_study: '', start_month: '', start_year: '', end_month: '', end_year: '', description: '' }); }}>Cancel</Button>
                                        <Button onClick={saveEducation} className="bg-purple-600 text-white" disabled={eduSaving}>
                                            {eduSaving ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</span> : 'Save Changes'}
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                );
            case 'Security':
                return (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-12 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="flex justify-between items-start mb-8 md:mb-10">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">Change Password</h2>
                                <p className="text-gray-500 mt-1">Create a new password and secure your account.</p>
                            </div>
                        </div>

                        <div className="max-w-xl mx-auto space-y-6 md:space-y-8">
                            <Input
                                label="Current Password"
                                type="password"
                                placeholder="••••••••"
                                value={currentPassword}
                                onChange={(e) => { setCurrentPassword(e.target.value); setPasswordError(''); }}
                                className="bg-gray-50/50"
                            />

                            <div className="space-y-4 pt-4 border-t border-gray-100">
                                <Input
                                    label="New Password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={newPassword}
                                    onChange={(e) => { setNewPassword(e.target.value); setPasswordError(''); }}
                                    className="bg-gray-50/50"
                                />

                                {/* Password Strength UI */}
                                <div className="p-4 md:p-5 bg-gray-50 rounded-xl border border-gray-100 text-sm">
                                    <p className="font-bold text-gray-900 mb-3 text-xs uppercase tracking-wider">Password Strength</p>
                                    <div className="space-y-2.5">
                                        {[
                                            { label: 'At least 8 characters', valid: validation.length },
                                            { label: 'At least one uppercase letter (A-Z)', valid: validation.uppercase },
                                            { label: 'At least one special character (!@#...)', valid: validation.special },
                                            { label: 'At least one number (0-9)', valid: validation.number }
                                        ].map((req, i) => (
                                            <div key={i} className={`flex items-center gap-3 ${req.valid ? 'text-green-600' : 'text-gray-400'}`}>
                                                <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${req.valid ? 'bg-green-100' : 'bg-gray-200'}`}>
                                                    {req.valid && <Check size={10} strokeWidth={4} />}
                                                </div>
                                                <span className={`transition-colors ${req.valid ? 'font-medium' : ''}`}>{req.label}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <Input
                                    label="Confirm New Password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={confirmPassword}
                                    onChange={(e) => { setConfirmPassword(e.target.value); setPasswordError(''); }}
                                    className="bg-gray-50/50"
                                />

                                {confirmPassword && newPassword && confirmPassword !== newPassword && (
                                    <p className="text-red-500 text-sm font-medium">Passwords do not match</p>
                                )}
                            </div>

                            {passwordError && (
                                <div className="p-4 bg-red-50 rounded-xl border border-red-100 text-red-600 text-sm font-medium">
                                    {passwordError}
                                </div>
                            )}

                            {passwordSaved && (
                                <div className="p-4 bg-green-50 rounded-xl border border-green-100 text-green-600 text-sm font-medium flex items-center gap-2">
                                    <Check size={16} /> Password changed successfully!
                                </div>
                            )}

                            <div className="pt-6 flex flex-col md:flex-row justify-end gap-3 border-t border-gray-100">
                                <Button
                                    variant="ghost"
                                    className="text-gray-500 hover:text-gray-900 order-2 md:order-1"
                                    onClick={() => { setCurrentPassword(''); setNewPassword(''); setConfirmPassword(''); setPasswordError(''); }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant="primary"
                                    disabled={!isPasswordValid || passwordSaving}
                                    className={`${!isPasswordValid ? 'opacity-50 cursor-not-allowed' : 'shadow-lg hover:shadow-xl'} order-1 md:order-2`}
                                    onClick={handleChangePassword}
                                >
                                    {passwordSaving ? (
                                        <span className="flex items-center gap-2">
                                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Saving...
                                        </span>
                                    ) : 'Save Changes'}
                                </Button>
                            </div>
                        </div>
                    </div>
                );

            case 'Account':
                return (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-12 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="mb-8 md:mb-10">
                            <h2 className="text-2xl font-bold text-gray-900">Account Settings</h2>
                            <p className="text-gray-500 mt-1">Manage your account details</p>
                        </div>

                        <div className="space-y-8">
                            {/* Submit a Query */}
                            <div className="border border-gray-100 rounded-2xl p-6 md:p-8">
                                <div className="flex items-center gap-3 mb-1">
                                    <div className="p-2.5 bg-purple-100 text-purple-600 rounded-xl">
                                        <Mail size={20} />
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900">Submit a Query</h3>
                                </div>
                                <p className="text-gray-500 text-sm mb-6 ml-12">Share any suggestion, doubts or feedback</p>

                                <div className="space-y-4 max-w-xl">
                                    <Input
                                        label="Subject"
                                        placeholder="What's this about?"
                                        value={queryForm.subject}
                                        onChange={(e) => { setQueryForm({ ...queryForm, subject: e.target.value }); setQueryError(''); }}
                                        className="bg-gray-50/50"
                                    />
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Message</label>
                                        <textarea
                                            placeholder="Describe your suggestion, doubt or feedback..."
                                            value={queryForm.message}
                                            onChange={(e) => { setQueryForm({ ...queryForm, message: e.target.value }); setQueryError(''); }}
                                            className="w-full px-4 py-3 rounded-xl bg-gray-50/50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all min-h-[120px] text-sm resize-none"
                                        />
                                    </div>

                                    {queryError && (
                                        <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-red-600 text-sm font-medium">
                                            {queryError}
                                        </div>
                                    )}

                                    {querySaved && (
                                        <div className="p-3 bg-green-50 rounded-xl border border-green-100 text-green-600 text-sm font-medium flex items-center gap-2">
                                            <Check size={16} /> Query submitted successfully! We'll get back to you soon.
                                        </div>
                                    )}

                                    <div className="flex justify-end">
                                        <Button
                                            variant="primary"
                                            disabled={querySaving || !queryForm.subject.trim() || !queryForm.message.trim()}
                                            onClick={handleSubmitQuery}
                                            className={`${(!queryForm.subject.trim() || !queryForm.message.trim()) ? 'opacity-50 cursor-not-allowed' : 'shadow-lg hover:shadow-xl'}`}
                                        >
                                            {querySaving ? (
                                                <span className="flex items-center gap-2">
                                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                    Submitting...
                                                </span>
                                            ) : 'Submit'}
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Us */}
                            <div className="border border-gray-100 rounded-2xl p-6 md:p-8">
                                <div className="flex items-center gap-3 mb-1">
                                    <div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl">
                                        <Globe size={20} />
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900">Contact Us</h3>
                                </div>
                                <div className="ml-12">
                                    <a
                                        href="mailto:contactspotlytt@gmail.com"
                                        className="text-purple-600 font-medium hover:text-purple-700 transition-colors text-sm flex items-center gap-2"
                                    >
                                        <Mail size={14} />
                                        contactspotlytt@gmail.com
                                    </a>
                                </div>
                            </div>

                            {/* Account Deletion */}
                            <div className="border border-red-100 bg-red-50/30 rounded-2xl p-6 md:p-8">
                                <div className="flex items-center gap-3 mb-1">
                                    <div className="p-2.5 bg-red-100 text-red-600 rounded-xl">
                                        <Shield size={20} />
                                    </div>
                                    <h3 className="text-lg font-bold text-red-900">Account Deletion</h3>
                                </div>
                                <p className="text-red-700/70 text-sm mb-6 ml-12 leading-relaxed">
                                    Permanently delete your account and all associated data. This action cannot be undone.
                                </p>

                                {deleteStep === 0 && (
                                    <div className="ml-12">
                                        <Button
                                            variant="danger"
                                            className="px-8 py-3 font-bold !rounded-xl"
                                            onClick={() => setDeleteStep(1)}
                                        >
                                            <Trash2 size={18} /> Delete My Account
                                        </Button>
                                    </div>
                                )}

                                {deleteStep === 1 && (
                                    <div className="ml-12 max-w-md space-y-4 animate-in fade-in slide-in-from-top-2">
                                        <Input
                                            label="Email Address"
                                            type="email"
                                            placeholder="Enter your email"
                                            value={deleteEmail}
                                            onChange={(e) => { setDeleteEmail(e.target.value); setDeleteError(''); }}
                                            className="bg-white"
                                        />
                                        <Input
                                            label="Password"
                                            type="password"
                                            placeholder="Enter your password"
                                            value={deletePassword}
                                            onChange={(e) => { setDeletePassword(e.target.value); setDeleteError(''); }}
                                            className="bg-white"
                                        />

                                        {deleteError && (
                                            <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-red-600 text-sm font-medium">
                                                {deleteError}
                                            </div>
                                        )}

                                        <div className="flex gap-3 justify-end pt-2">
                                            <Button
                                                variant="ghost"
                                                onClick={() => { setDeleteStep(0); setDeleteEmail(''); setDeletePassword(''); setDeleteError(''); }}
                                                className="text-gray-500 hover:text-gray-900"
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-200"
                                                onClick={handleSendDeleteOtp}
                                                disabled={deleteSending || !deleteEmail || !deletePassword}
                                            >
                                                {deleteSending ? (
                                                    <span className="flex items-center gap-2">
                                                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                        Sending OTP...
                                                    </span>
                                                ) : 'Send OTP to Verify'}
                                            </Button>
                                        </div>
                                    </div>
                                )}

                                {deleteStep === 2 && (
                                    <div className="ml-12 max-w-md space-y-4 animate-in fade-in slide-in-from-top-2">
                                        <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 text-amber-700 text-sm">
                                            <p className="font-bold mb-1">OTP sent to your email</p>
                                            <p>Please check <span className="font-medium">{deleteEmail}</span> for the verification code.</p>
                                        </div>

                                        <Input
                                            label="Enter OTP"
                                            placeholder="Enter 6-digit code"
                                            value={deleteOtp}
                                            onChange={(e) => { setDeleteOtp(e.target.value); setDeleteError(''); }}
                                            className="bg-white text-center tracking-widest text-lg font-mono"
                                        />

                                        {deleteError && (
                                            <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-red-600 text-sm font-medium">
                                                {deleteError}
                                            </div>
                                        )}

                                        <div className="flex gap-3 justify-end pt-2">
                                            <Button
                                                variant="ghost"
                                                onClick={() => { setDeleteStep(0); setDeleteEmail(''); setDeletePassword(''); setDeleteOtp(''); setDeleteError(''); }}
                                                className="text-gray-500 hover:text-gray-900"
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-200"
                                                onClick={handleDeleteAccountFinal}
                                                disabled={deleteSending || !deleteOtp}
                                            >
                                                {deleteSending ? (
                                                    <span className="flex items-center gap-2">
                                                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                        Deleting...
                                                    </span>
                                                ) : 'Confirm & Delete Account'}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                );
            case 'Data Privacy':
                return (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-12 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="mb-8 md:mb-10">
                            <h2 className="text-2xl font-bold text-gray-900">Privacy Control</h2>
                            <p className="text-gray-500 mt-1">Manage your data and activity</p>
                        </div>

                        <div className="border border-gray-100 rounded-2xl p-6 md:p-8">
                            <div className="flex items-center gap-3 mb-1">
                                <div className="p-2.5 bg-indigo-100 text-indigo-600 rounded-xl">
                                    <Shield size={20} />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900">Get a copy of your data</h3>
                            </div>
                            <p className="text-gray-500 text-sm mb-6 ml-12 leading-relaxed">
                                Request a copy of all the data we collect about you. Our team will review your request and get in touch with you.
                            </p>

                            <div className="ml-12 max-w-lg">
                                {!dataRequestSent ? (
                                    <div className="space-y-4">
                                        {dataRequestError && (
                                            <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-red-600 text-sm font-medium">
                                                {dataRequestError}
                                            </div>
                                        )}
                                        <Button
                                            variant="primary"
                                            disabled={dataRequestSending}
                                            onClick={handleDataRequest}
                                            className="shadow-lg hover:shadow-xl"
                                        >
                                            {dataRequestSending ? (
                                                <span className="flex items-center gap-2">
                                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                    Submitting Request...
                                                </span>
                                            ) : 'Request My Data'}
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="p-5 bg-green-50 rounded-xl border border-green-100 text-green-700 text-sm">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Check size={18} className="text-green-600" />
                                            <span className="font-bold text-green-800">Request Submitted</span>
                                        </div>
                                        <p className="leading-relaxed">
                                            Thank you for reaching out. The team at Spotlytt will contact you regarding your data.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                );
            case 'Payment':
                return <PaymentSection />;
            default:
                return null;
        }
    };

    const sidebarItems = [
        { id: 'Profile', icon: User },
        { id: 'Skills', icon: Cpu },
        { id: 'Experience', icon: Briefcase },
        { id: 'Security', icon: Lock },
        { id: 'Payment', icon: CreditCard },
        { id: 'Account', icon: Shield },
        { id: 'Data Privacy', icon: Lock },
    ];

    return (
        <div className="min-h-screen bg-[var(--bg-gray)] font-sans pb-24 md:pb-20">
            <Navbar />

            <div className="container mx-auto px-4 pt-24 md:pt-32 max-w-6xl">
                <div className="mb-8 md:mb-12">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">Settings</h1>
                    <p className="text-gray-500 mt-2 text-base md:text-lg">Manage your account preferences and profile details.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-12 items-start">
                    {/* Sidebar */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:block md:col-span-3 lg:col-span-3 sticky top-32 gap-2 md:gap-0">
                        <nav className="contents md:block space-y-1">
                            {sidebarItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = activeSection === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => setActiveSection(item.id)}
                                        className={`w-full flex items-center justify-center md:justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                                            ? 'bg-white text-purple-600 font-bold shadow-sm ring-1 ring-gray-100'
                                            : 'text-gray-500 font-medium hover:bg-gray-100/50 hover:text-gray-900'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Icon size={18} className={`transition-colors ${isActive ? 'text-purple-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                                            <span className="hidden md:inline">{item.id}</span>
                                            <span className="md:hidden text-xs">{item.id}</span>
                                        </div>
                                        {isActive && <ChevronRight size={16} className="text-purple-400 hidden md:block" />}
                                    </button>
                                );
                            })}
                        </nav>


                    </div>

                    {/* Content */}
                    <div className="md:col-span-9 lg:col-span-9">
                        {renderContent()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
