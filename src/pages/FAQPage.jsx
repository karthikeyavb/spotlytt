import React from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const FAQItem = ({ question, answer, listItems }) => (
    <div className="mb-8 border-b border-gray-100 pb-8 last:border-0 last:mb-0">
        <h3 className="text-xl font-bold text-gray-900 mb-3">{question}</h3>
        <p className="text-gray-600 leading-relaxed mb-3">{answer}</p>
        {listItems && (
            <ol className="list-decimal pl-5 space-y-1 text-gray-600">
                {listItems.map((item, index) => (
                    <li key={index}>{item}</li>
                ))}
            </ol>
        )}
    </div>
);

const PlanSection = ({ title, items }) => (
    <div className="mb-6">
        <h4 className="font-bold text-lg text-gray-800 mb-2">{title}</h4>
        <ul className="list-disc pl-5 space-y-1 text-gray-600">
            {items.map((item, index) => (
                <li key={index}>{item}</li>
            ))}
        </ul>
    </div>
);

const FAQPage = () => {
    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <Navbar />

            <div className="pt-28 pb-16 md:pt-36 md:pb-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <h1 className="text-4xl md:text-5xl font-extrabold text-center text-gray-900 mb-4">
                        Frequently Asked Questions
                    </h1>
                    <p className="text-xl text-gray-500 text-center mb-16 max-w-2xl mx-auto">
                        Everything you need to know about Spotlytt.
                    </p>

                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12 mb-12">
                        <FAQItem
                            question="What is Spotlytt?"
                            answer="Spotlytt is a skill discovery platform for modern professionals to show how you think, learn and apply your skills through short videos and audio."
                        />
                        <FAQItem
                            question="What problem is Spotlytt solving for professionals?"
                            answer="Modern professionals are judged by documents. Resumes, cover letters, and static profiles fail to show How someone thinks; articulate ideas and applies logic. Spotlytt replaces description with demonstration."
                        />
                        <FAQItem
                            question="What problem is Spotlytt solving for recruiters and companies?"
                            answer="Resumes don’t show articulation, reasoning, or clarity. Spotlytt allows recruiters to:"
                            listItems={[
                                "Search by skill tags",
                                "Watch short skill demonstrations",
                                "Evaluate communication instantly",
                                "Receive video-based job applications"
                            ]}
                        />
                        <FAQItem
                            question="Do I need work experience to join?"
                            answer="Spotlytt is built for ability, not background. Students, fresher, job seekers and experienced professionals can all showcase their skills."
                        />
                        <FAQItem
                            question="How is Spotlytt different from other platforms?"
                            answer="On Spotlytt, you demonstrate your ability and skills first. Instead of saying “public speaker” or “data scientist,” you show it."
                        />
                        <FAQItem
                            question="How do I showcase a skill?"
                            answer="Each skill is tagged under a skill category. For every skill tag, you can upload unlimited short videos or audio clips demonstrating:"
                            listItems={[
                                "How you think",
                                "How you solve problems",
                                "How you communicate",
                                "How you apply the skill"
                            ]}
                        />
                        <FAQItem
                            question="Why are videos and audio limited to 20–90 seconds?"
                            answer="The goal is articulation, not length. Short formats encourage precision, structured thinking and better evaluation. Helps you keep clarity and focus."
                        />
                        <FAQItem
                            question="What are Followers and Following?"
                            answer="Followers: Users who like your skills and want to learn from you. Following: Users whom you think are good to learn from."
                        />
                        <FAQItem
                            question="Can I get feedback?"
                            answer="Yes, the platform is designed to encourage open feedback and iterative improvement. Premium users also receive AI-based insights and performance metrics."
                        />
                        <FAQItem
                            question="How does visibility grow?"
                            answer="Visibility increases through consistent relevant skill posting and community engagement."
                        />
                        <FAQItem
                            question="How do job applications work?"
                            answer="Candidates can apply using short video responses demonstrating relevant skills. This helps recruiters quickly assess clarity, confidence, and fit."
                        />
                        <FAQItem
                            question="Is Spotlytt free for candidates, recruiters and companies?"
                            answer="Yes, basic functionality is free for all."
                        />
                    </div>

                    {/* Plans Section */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 md:p-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-8">Plans & Features</h2>

                        <div className="grid md:grid-cols-2 gap-12">
                            <div>
                                <h3 className="text-xl font-bold text-purple-600 mb-4 uppercase tracking-wide">Candidates</h3>
                                <p className="text-sm text-gray-500 mb-6">Students, Fresher, Job Seekers and Experienced Professionals</p>

                                <PlanSection
                                    title="Free Plan"
                                    items={[
                                        "Profile Creation",
                                        "Explore Skill & Job Page",
                                        "Messaging",
                                        "Unlimited Video & Audio Uploads",
                                        "10 Skill Tags"
                                    ]}
                                />
                                <PlanSection
                                    title="Premium Plan"
                                    items={[
                                        "Priority New Job Notification",
                                        "AI Skill-Analysis Tools",
                                        "Skill Performance Dashboard",
                                        "Verified Badges",
                                        "Profile Boosting Tools",
                                        "Search Optimization",
                                        "Higher-Quality Uploads",
                                        "Advanced Editing Tools",
                                        "20 - 30 Skill Tags",
                                        "Enhanced Support"
                                    ]}
                                />
                            </div>

                            <div>
                                <h3 className="text-xl font-bold text-indigo-600 mb-4 uppercase tracking-wide">Recruiters and Companies</h3>

                                <PlanSection
                                    title="Free Plan"
                                    items={[
                                        "Profile Creation",
                                        "Explore Page",
                                        "Job Page",
                                        "Messaging"
                                    ]}
                                />
                                <PlanSection
                                    title="Premium Plan"
                                    items={[
                                        "Job Postings & Sponsored Job Boosting",
                                        "Advanced Skill Tag Search & Filtering",
                                        "AI-Powered Candidate Matching",
                                        "Custom Video Application Questions",
                                        "AI Video, Audio Summaries & Fit Score",
                                        "Saved Talent Pools & Shortlist Folders",
                                        "Trending Talent Dashboard (Top Emerging Candidates by Skill)",
                                        "Skill Gap & Role-Fit Analysis",
                                        "Enhanced Company Profile and Branding Tools",
                                        "Multi-User Access & Collaboration Controls"
                                    ]}
                                />
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            <Footer />
        </div>
    );
};

export default FAQPage;
