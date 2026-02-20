import React, { useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useLocation } from 'react-router-dom';

const TermsPage = () => {
    const { hash } = useLocation();

    useEffect(() => {
        if (hash) {
            const element = document.getElementById(hash.substring(1));
            if (element) {
                setTimeout(() => {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
            }
        } else {
            window.scrollTo(0, 0);
        }
    }, [hash]);

    const sections = [
        { id: 'introduction', title: '1. Introduction' },
        { id: 'obligations', title: '2. Obligations' },
        { id: 'rights-limits', title: '3. Rights and Limits' },
        { id: 'disclaimer', title: '4. Disclaimer and Liability' },
        { id: 'governing-law', title: '5. Governing Law' },
        { id: 'general-terms', title: '6. General Terms' },
        { id: 'dos-donts', title: '7. Spotlytt Dos and Don’ts' },
        { id: 'contact', title: '8. Contact Us' },
    ];

    return (
        <div className="min-h-screen flex flex-col font-sans text-gray-900 bg-white">
            <Navbar />

            {/* Header Section */}
            <div className="bg-gray-50 py-16 md:py-24 border-b border-gray-100">
                <div className="container mx-auto px-4 max-w-6xl">
                    <h1 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
                        Terms and Conditions
                    </h1>
                    <p className="text-xl text-gray-600 max-w-3xl leading-relaxed">
                        Welcome to Spotlytt. Please read these terms carefully as they govern your use of our platform and services.
                    </p>
                    {/* <p className="mt-4 text-sm text-gray-500">Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p> */}
                </div>
            </div>

            <main className="flex-grow container mx-auto px-4 py-12 max-w-6xl">
                <div className="flex flex-col lg:flex-row gap-12 relative">

                    {/* Sidebar / TOC */}
                    <aside className="w-full lg:w-1/4 flex-shrink-0">
                        <div className="sticky top-24">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Contents</h3>
                            <nav className="space-y-1 border-l-2 border-gray-100">
                                {sections.map((section) => (
                                    <a
                                        key={section.id}
                                        href={`#${section.id}`}
                                        className={`block pl-4 py-2 text-sm transition-colors duration-200 border-l-2 -ml-[2px] ${hash === `#${section.id}`
                                            ? 'border-[var(--primary)] text-[var(--primary)] font-semibold'
                                            : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                                            }`}
                                    >
                                        {section.title}
                                    </a>
                                ))}
                            </nav>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <div className="w-full lg:w-3/4">
                        <div className="prose prose-lg prose-gray max-w-none prose-headings:font-bold prose-headings:text-gray-900 prose-a:text-[var(--primary)] hover:prose-a:text-purple-700">

                            <p className="lead text-xl text-gray-600 mb-10">
                                Welcome to Spotlytt, we are a skill discovery platform built for modern professionals globally with a mission to help them showcase their skills in a more productive and successful way through the form of videos and audio.
                            </p>

                            <section id="introduction" className="scroll-mt-24 mb-16">
                                <h2 className="text-3xl font-bold mb-6 pb-2 border-b border-gray-100">1. Introduction</h2>
                                <p>
                                    The Terms and Conditions ("Terms") govern your access to and use of our skill discovery platform. When you use our Services you agree to all of these terms. Your use of our Services is also subject to our Cookie Policy and our Privacy Policy.
                                </p>
                                <p>
                                    By creating a Spotlytt account or accessing or using our Services, you are agreeing to enter into a legally binding contract with Spotlytt. As a Visitor or Member, the collection, use, and sharing of your personal data is subject to our Privacy Policy.
                                </p>

                                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 my-6 rounded-r-lg">
                                    <p className="text-blue-800 text-sm m-0">
                                        <strong>Note:</strong> If you do not agree to these terms, do not create an account or access our services. You can terminate this agreement at any time by closing your account.
                                    </p>
                                </div>

                                <h3 className="text-xl mt-8 mb-4">Services</h3>
                                <p>This Contract applies to Spotlytt.com, Spotlytt-branded apps, and other Spotlytt-related sites, apps, communications, and services (collectively, "Services").</p>

                                <h3 className="text-xl mt-8 mb-4">Changes</h3>
                                <p>
                                    We may modify these terms from time to time. If we make material changes, we will provide notice through our Services, or by other means, to provide you the opportunity to review the changes before they become effective.
                                </p>
                            </section>

                            <section id="obligations" className="scroll-mt-24 mb-16">
                                <h2 className="text-3xl font-bold mb-6 pb-2 border-b border-gray-100">2. Obligations</h2>

                                <h3 className="text-xl mt-8 mb-4">Service Eligibility</h3>
                                <p>To use the Services, you agree that:</p>
                                <ul className="list-disc pl-6 space-y-2">
                                    <li>You must be the "Minimum Age" (16 years old) or older.</li>
                                    <li>You will only have one Spotlytt account, which must be in your real name.</li>
                                    <li>You are not already restricted by Spotlytt from using the Services.</li>
                                </ul>

                                <h3 className="text-xl mt-8 mb-4">Your Account</h3>
                                <p>You agree to:</p>
                                <ul className="list-disc pl-6 space-y-2">
                                    <li>Protect against wrongful access to your account (e.g., use a strong password).</li>
                                    <li>Not share or transfer your account.</li>
                                    <li>Follow the law and our "Dos and Don’ts".</li>
                                </ul>

                                <h3 className="text-xl mt-8 mb-4">Payment</h3>
                                <p>
                                    If you buy any of our paid Services, you agree to pay us the applicable fees and taxes. Failure to pay these fees will result in the termination of your paid Services. Your purchase may be subject to foreign exchange fees or differences in prices based on location.
                                </p>
                            </section>

                            <section id="rights-limits" className="scroll-mt-24 mb-16">
                                <h2 className="text-3xl font-bold mb-6 pb-2 border-b border-gray-100">3. Rights and Limits</h2>

                                <h3 className="text-xl mt-8 mb-4">Your License to Spotlytt</h3>
                                <p>
                                    You own all of your original content that you provide to us, but you also grant us a non-exclusive license to it. We will honour the choices you make about who gets to see your content.
                                </p>
                                <p>
                                    You grant Spotlytt a worldwide, transferable and sub-licensable right to use, copy, modify, distribute, publicly perform and display, host, and process your content without any further consent, notice and/or compensation.
                                </p>

                                <h3 className="text-xl mt-8 mb-4">Service Availability</h3>
                                <p>
                                    We may change or limit the availability of some features, or end any Service. We may also limit the availability of features, content and other information so that they are not available to all Visitors or Members.
                                </p>
                            </section>

                            <section id="disclaimer" className="scroll-mt-24 mb-16">
                                <h2 className="text-3xl font-bold mb-6 pb-2 border-b border-gray-100">4. Disclaimer and Liability</h2>
                                <div className="bg-gray-100 p-6 rounded-lg text-gray-700">
                                    <h4 className="font-bold text-gray-900 mb-2 uppercase text-sm tracking-wide">No Warranty</h4>
                                    <p className="text-sm mb-4">
                                        SPOTLYTT AND ITS AFFILIATES MAKE NO REPRESENTATION OR WARRANTY ABOUT THE SERVICES, INCLUDING ANY REPRESENTATION THAT THE SERVICES WILL BE UNINTERRUPTED OR ERROR-FREE. WE PROVIDE THE SERVICES ON AN “AS IS” AND “AS AVAILABLE” BASIS.
                                    </p>

                                    <h4 className="font-bold text-gray-900 mb-2 uppercase text-sm tracking-wide">Exclusion of Liability</h4>
                                    <p className="text-sm m-0">
                                        TO THE FULLEST EXTENT PERMITTED BY LAW, SPOTLYTT WILL NOT BE LIABLE FOR LOST PROFITS, LOST BUSINESS OPPORTUNITIES, REPUTATION, LOSS OF DATA OR ANY INDIRECT, INCIDENTAL, CONSEQUENTIAL, SPECIAL OR PUNITIVE DAMAGES.
                                    </p>
                                </div>
                            </section>

                            <section id="governing-law" className="scroll-mt-24 mb-16">
                                <h2 className="text-3xl font-bold mb-6 pb-2 border-b border-gray-100">5. Governing Law</h2>
                                <p>
                                    These Terms shall be governed by and construed in accordance with the laws of <strong>India</strong>, without regard to its conflict of law provisions. Any disputes shall be subject to the exclusive jurisdiction of the courts in India.
                                </p>
                            </section>

                            <section id="general-terms" className="scroll-mt-24 mb-16">
                                <h2 className="text-3xl font-bold mb-6 pb-2 border-b border-gray-100">6. General Terms</h2>
                                <p>
                                    If a court finds any part of these Terms unenforceable, the court should modify the Terms to make that part enforceable while still achieving its intent. If not possible, that part will be removed, and the rest enforced.
                                </p>
                                <p>
                                    These Terms are the only agreement between us regarding the Services and supersede all prior agreements. We reserve the right to modify or replace these Terms at any time.
                                </p>
                            </section>

                            <section id="dos-donts" className="scroll-mt-24 mb-16">
                                <h2 className="text-3xl font-bold mb-6 pb-2 border-b border-gray-100">7. Spotlytt Dos and Don’ts</h2>

                                <div className="grid md:grid-cols-2 gap-8 my-8">
                                    <div className="bg-green-50 p-6 rounded-xl border border-green-100">
                                        <h3 className="text-green-800 font-bold text-lg mb-4 flex items-center gap-2">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                            Dos
                                        </h3>
                                        <ul className="space-y-3 text-sm text-green-900">
                                            <li className="flex gap-2"><span className="text-green-500">•</span> Comply with all applicable laws.</li>
                                            <li className="flex gap-2"><span className="text-green-500">•</span> Provide accurate contact and identity information.</li>
                                            <li className="flex gap-2"><span className="text-green-500">•</span> Use your real name.</li>
                                            <li className="flex gap-2"><span className="text-green-500">•</span> Use the Services in a professional manner.</li>
                                        </ul>
                                    </div>

                                    <div className="bg-red-50 p-6 rounded-xl border border-red-100">
                                        <h3 className="text-red-800 font-bold text-lg mb-4 flex items-center gap-2">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                            Don’ts
                                        </h3>
                                        <ul className="space-y-3 text-sm text-red-900">
                                            <li className="flex gap-2"><span className="text-red-500">•</span> Create a false identity.</li>
                                            <li className="flex gap-2"><span className="text-red-500">•</span> Scrape or copy the Services.</li>
                                            <li className="flex gap-2"><span className="text-red-500">•</span> Override security features.</li>
                                            <li className="flex gap-2"><span className="text-red-500">•</span> Violate intellectual property rights.</li>
                                            <li className="flex gap-2"><span className="text-red-500">•</span> Post harmful code or viruses.</li>
                                        </ul>
                                    </div>
                                </div>
                            </section>

                            <section id="contact" className="scroll-mt-24 mb-16">
                                <h2 className="text-3xl font-bold mb-6 pb-2 border-b border-gray-100">8. Contact Us</h2>
                                <p>
                                    If you have questions or complaints regarding this Terms, please contact Spotlytt online or by physical mail. We respect the intellectual property rights of others and require that information shared by Members be accurate.
                                </p>
                                <div className="mt-6">
                                    <a href="/contact" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-[var(--primary)] hover:bg-purple-700 transition-colors">
                                        Contact Support
                                    </a>
                                </div>
                            </section>

                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default TermsPage;
