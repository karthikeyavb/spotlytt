import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import Input from '../components/Input';
import { Bell, Lock, CreditCard, User, Check, X, Shield, Cpu, ChevronRight, LogOut, Mail, Globe, MapPin, Trash2, Briefcase, Plus, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SettingsPage = () => {
    const { user, updateUser, logout } = useAuth();
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState('Profile');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Skills state
    const [skillInput, setSkillInput] = useState('');
    const [skills, setSkills] = useState(user?.skills || []);

    // Account Deactivation state
    const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);
    const [deactivatePassword, setDeactivatePassword] = useState('');

    // Experience State
    const [showAddExp, setShowAddExp] = useState(false);
    const [editingExpIndex, setEditingExpIndex] = useState(null);
    const [expForm, setExpForm] = useState({ role: '', company: '', date: '', desc: '', type: '' });

    const handleExpChange = (e) => {
        setExpForm({ ...expForm, [e.target.name]: e.target.value });
    };

    const saveExperience = () => {
        let newExp = [...(user?.experience || [])];
        if (editingExpIndex !== null) {
            newExp[editingExpIndex] = expForm;
        } else {
            newExp.push(expForm);
        }
        updateUser({ experience: newExp });
        setShowAddExp(false);
        setEditingExpIndex(null);
        setExpForm({ role: '', company: '', date: '', desc: '', type: '' });
    };

    const editExperience = (index) => {
        setExpForm(user.experience[index]);
        setEditingExpIndex(index);
        setShowAddExp(true);
    };

    const deleteExperience = (index) => {
        if (window.confirm("Are you sure?")) {
            const newExp = user.experience.filter((_, i) => i !== index);
            updateUser({ experience: newExp });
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

    const isPasswordValid = Object.values(validation).every(Boolean);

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
                        <div className="flex flex-col md:flex-row justify-between items-start mb-8 md:mb-10 gap-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">Edit Profile</h2>
                                <p className="text-gray-500 mt-1">Update your personal information and public profile.</p>
                            </div>
                            <Button variant="primary" className="px-8 w-full md:w-auto">Save Changes</Button>
                        </div>

                        <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8 mb-8 md:mb-10 pb-8 md:pb-10 border-b border-gray-100">
                            <div className="relative group cursor-pointer">
                                <div className="w-24 h-24 bg-purple-100 rounded-full flex items-center justify-center text-3xl font-bold text-purple-600 ring-4 ring-white shadow-lg overflow-hidden transition-transform group-hover:scale-105">
                                    {user?.avatar || 'JD'}
                                </div>
                                <div className="absolute bottom-0 right-0 bg-white p-1.5 rounded-full shadow-md border border-gray-100 text-gray-500 group-hover:text-purple-600">
                                    <User size={16} />
                                </div>
                            </div>
                            <div className="text-center md:text-left">
                                <h3 className="font-bold text-gray-900 text-lg">Profile Picture</h3>
                                <p className="text-sm text-gray-500 mb-3">PNG, JPG or GIF. Max size of 2MB</p>
                                <Button variant="outline" className="text-sm border-gray-200 hover:border-gray-300 w-full md:w-auto">Upload new image</Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                            <Input label="First Name" defaultValue={user?.name?.split(' ')[0] || "John"} className="bg-gray-50/50" />
                            <Input label="Last Name" defaultValue={user?.name?.split(' ')[1] || "Doe"} className="bg-gray-50/50" />
                            <div className="md:col-span-2">
                                <Input label="Bio" defaultValue="Senior Software Engineer | Passionate about System Design & AI" className="bg-gray-50/50" />
                            </div>
                            <div className="relative">
                                <MapPin size={16} className="absolute top-[38px] right-4 text-gray-400 pointer-events-none" />
                                <Input label="Location" defaultValue="San Francisco, CA" className="bg-gray-50/50" />
                            </div>
                            <div className="relative">
                                <Globe size={16} className="absolute top-[38px] right-4 text-gray-400 pointer-events-none" />
                                <Input label="Website" defaultValue="github.com/johndoe" className="bg-gray-50/50" />
                            </div>
                        </div>
                    </div>
                );
            case 'Notifications':
                return (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-12 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="flex flex-col md:flex-row justify-between items-start mb-8 md:mb-10 gap-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
                                <p className="text-gray-500 mt-1">Manage exactly what emails you want to receive.</p>
                            </div>
                            <Button variant="primary" className="w-full md:w-auto">Save Preferences</Button>
                        </div>

                        <div className="space-y-6">
                            {[
                                { title: 'New Follower', desc: 'Email me when someone starts following me' },
                                { title: 'Direct Messages', desc: 'Email me when I get a message from someone' },
                                { title: 'Product Updates', desc: 'Monthly newsletter about new features' },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50/50 transition-colors">
                                    <div className="pr-4">
                                        <h4 className="font-bold text-gray-900">{item.title}</h4>
                                        <p className="text-sm text-gray-500">{item.desc}</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                        <input type="checkbox" className="sr-only peer" defaultChecked />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                                    </label>
                                </div>
                            ))}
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
                        <div className="mb-8 md:mb-10 flex justify-between items-center">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">Experience</h2>
                                <p className="text-gray-500 mt-1">Add your professional journey.</p>
                            </div>
                            <Button onClick={() => setShowAddExp(true)} className="bg-purple-600 text-white shadow-md hover:shadow-lg">
                                <Plus size={18} className="mr-2" /> Add Job
                            </Button>
                        </div>

                        {showAddExp && (
                            <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 mb-8 animate-in fade-in slide-in-from-top-4">
                                <h3 className="font-bold mb-4">{editingExpIndex !== null ? 'Edit Job' : 'Add New Job'}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <Input label="Role" name="role" value={expForm.role} onChange={handleExpChange} placeholder="e.g. Senior Developer" className="bg-white" />
                                    <Input label="Company" name="company" value={expForm.company} onChange={handleExpChange} placeholder="e.g. Google" className="bg-white" />
                                    <Input label="Date Range" name="date" value={expForm.date} onChange={handleExpChange} placeholder="e.g. Jan 2020 - Present" className="bg-white" />
                                    <Input label="Type" name="type" value={expForm.type} onChange={handleExpChange} placeholder="e.g. Full-time" className="bg-white" />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                                    <textarea
                                        name="desc"
                                        value={expForm.desc}
                                        onChange={handleExpChange}
                                        className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] resize-none h-24"
                                        placeholder="Describe your responsibilities..."
                                    />
                                </div>
                                <div className="flex justify-end gap-3">
                                    <Button variant="ghost" onClick={() => { setShowAddExp(false); setEditingExpIndex(null); setExpForm({ role: '', company: '', date: '', desc: '', type: '' }); }}>Cancel</Button>
                                    <Button onClick={saveExperience} className="bg-purple-600 text-white">Save</Button>
                                </div>
                            </div>
                        )}

                        <div className="space-y-4">
                            {(user?.experience || []).map((job, index) => (
                                <div key={index} className="group p-5 bg-white border border-gray-100 rounded-xl hover:shadow-md transition-all relative">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-lg text-gray-900">{job.role}</h3>
                                            <p className="text-purple-600 font-bold text-sm">{job.company}</p>
                                            <p className="text-gray-400 text-xs font-bold uppercase mt-1">{job.date} • {job.type}</p>
                                            <p className="text-gray-600 text-sm mt-3 leading-relaxed">{job.desc}</p>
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
                    </div>
                );
            case 'Security':
                return (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-12 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="flex justify-between items-start mb-8 md:mb-10">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">Security</h2>
                                <p className="text-gray-500 mt-1">Update your password and secure your account.</p>
                            </div>
                        </div>

                        <div className="max-w-xl mx-auto space-y-6 md:space-y-8">
                            <Input label="Current Password" type="password" placeholder="••••••••" className="bg-gray-50/50" />

                            <div className="space-y-4 pt-4 border-t border-gray-100">
                                <Input
                                    label="New Password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="bg-gray-50/50"
                                />

                                {/* Modern Password Strength UI */}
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
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="bg-gray-50/50"
                                />
                            </div>

                            <div className="pt-6 flex flex-col md:flex-row justify-end gap-3 border-t border-gray-100">
                                <Button variant="ghost" className="text-gray-500 hover:text-gray-900 order-2 md:order-1">Cancel</Button>
                                <Button variant="primary" disabled={!isPasswordValid} className={`${!isPasswordValid ? 'opacity-50 cursor-not-allowed' : 'shadow-lg hover:shadow-xl'} order-1 md:order-2`}>
                                    Update Password
                                </Button>
                            </div>
                        </div>
                    </div>
                );
            case 'Payment':
                return (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-12 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="mb-8 md:mb-10">
                            <h2 className="text-2xl font-bold text-gray-900">Payment & Billing</h2>
                            <p className="text-gray-500 mt-1">Manage your subscription plan and payment methods.</p>
                        </div>

                        {/* Premium Card UI */}
                        <div className="bg-purple-600 rounded-2xl p-6 md:p-8 text-white shadow-xl mb-8 md:mb-10 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-32 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
                            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                                <div>
                                    <p className="text-white text-xs font-bold uppercase tracking-widest mb-2">CURRENT PLAN</p>
                                    <h3 className="text-4xl font-bold mb-1">Free Tier</h3>
                                    <p className="text-white text-sm">Basic access to all features</p>
                                </div>
                                <div className="text-left md:text-right">
                                    <h3 className="text-4xl font-bold mb-1">$0.00</h3>
                                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">PER MONTH</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-4 mb-8 md:mb-12">
                            <Button className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-purple-200 w-full md:w-auto">
                                Upgrade Plan
                            </Button>
                            <Button variant="outline" className="border-gray-200 hover:border-gray-300 rounded-xl px-6 py-3 w-full md:w-auto">
                                Manage Subscription
                            </Button>
                        </div>

                        <div>
                            <h3 className="font-bold text-gray-900 mb-6 text-lg">Billing History</h3>
                            <div className="bg-gray-50 rounded-xl p-8 text-center border border-dashed border-gray-200">
                                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-4 text-gray-400">
                                    <CreditCard size={20} />
                                </div>
                                <p className="text-gray-500 font-medium">No past invoices found</p>
                                <p className="text-sm text-gray-400 mt-1">Billing history will appear here once you subscribe.</p>
                            </div>
                        </div>
                    </div>
                );
            case 'Account':
                return (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-12 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="mb-8 md:mb-10">
                            <h2 className="text-2xl font-bold text-gray-900">Account Settings</h2>
                            <p className="text-gray-500 mt-1">Manage accessing your account and deletion.</p>
                        </div>

                        <div className="border border-red-100 bg-red-50/50 rounded-2xl p-6 md:p-8">
                            <div className="flex flex-col md:flex-row gap-4 items-start">
                                <div className="p-3 bg-red-100 text-red-600 rounded-xl shrink-0">
                                    <Shield size={24} />
                                </div>
                                <div className="flex-grow">
                                    <h3 className="text-lg font-bold text-red-900 mb-1">Deactivate Account</h3>
                                    <p className="text-red-700/80 mb-6 text-sm leading-relaxed max-w-lg">
                                        Deactivating your account will remove your profile and all your data from Spotlight. This action cannot be undone and you will lose access to all your content.
                                    </p>

                                    {!showDeactivateConfirm ? (
                                        <Button
                                            className="bg-white !border-red-200 !text-red-600 hover:bg-red-50 font-bold shadow-sm w-full md:w-auto"
                                            onClick={() => setShowDeactivateConfirm(true)}
                                        >
                                            Deactivate Account
                                        </Button>
                                    ) : (
                                        <div className="bg-white p-6 rounded-xl border border-red-100 shadow-sm max-w-md animate-in fade-in slide-in-from-top-2">
                                            <p className="font-bold text-sm text-gray-900 mb-3">To confirm, please enter your password:</p>
                                            <Input
                                                type="password"
                                                placeholder="Enter password to confirm"
                                                value={deactivatePassword}
                                                onChange={(e) => setDeactivatePassword(e.target.value)}
                                                className="mb-4"
                                            />
                                            <div className="flex gap-3 justify-end">
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => {
                                                        setShowDeactivateConfirm(false);
                                                        setDeactivatePassword('');
                                                    }}
                                                    className="text-gray-500 hover:text-gray-900"
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-200"
                                                    onClick={handleDeactivateAccount}
                                                >
                                                    Confirm Deactivation
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    const sidebarItems = [
        { id: 'Profile', icon: User },
        { id: 'Notifications', icon: Bell },
        { id: 'Skills', icon: Cpu },
        { id: 'Experience', icon: Briefcase }, // Added
        { id: 'Security', icon: Lock },
        { id: 'Payment', icon: CreditCard },
        { id: 'Account', icon: Shield },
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

                        <div className="col-span-2 sm:col-span-3 md:col-span-1 mt-4 md:mt-8 pt-0 md:pt-8 border-t border-gray-200 px-0 md:px-4 hidden md:block">
                            <button
                                onClick={() => {
                                    logout();
                                    navigate('/');
                                }}
                                className="flex items-center gap-3 text-gray-400 hover:text-red-600 transition-colors font-medium text-sm w-full"
                            >
                                <LogOut size={16} />
                                <span>Sign Out</span>
                            </button>
                        </div>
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
