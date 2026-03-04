import React, { useState, useRef, useEffect } from 'react';
import { X, Video, Mic, Square, Play, Pause, RotateCcw, ArrowRight, Volume2, MapPin, Tag, FileText, Type, Search, ArrowLeft } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import Button from './Button';
import { locations } from '../constants/locations';

const MediaRecorderModal = ({ isOpen, onClose, mode, onSave }) => {
    const { showToast } = useToast();
    // Step: 'record' or 'details'
    const [step, setStep] = useState('record');
    const [isRecording, setIsRecording] = useState(false);
    const [mediaBlob, setMediaBlob] = useState(null);
    const [mediaUrl, setMediaUrl] = useState(null);
    const [stream, setStream] = useState(null);
    const [recordingTime, setRecordingTime] = useState(0);
    const [currentSize, setCurrentSize] = useState(0);

    // Details form state
    const [skillTag, setSkillTag] = useState('');
    const [location, setLocation] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [isPosting, setIsPosting] = useState(false);

    const mediaRecorderRef = useRef(null);
    const videoRef = useRef(null);
    const previewVideoRef = useRef(null);
    const chunksRef = useRef([]);
    const timerRef = useRef(null);
    const sizeRef = useRef(0);
    const autoNextRef = useRef(false);

    const MAX_TIME_SECONDS = 90;
    const MAX_SIZE_BYTES = 30 * 1024 * 1024;

    const [locationSearch, setLocationSearch] = useState('');
    const [showLocationDropdown, setShowLocationDropdown] = useState(false);
    const locationRef = useRef(null);

    const filteredLocations = locations.filter(l =>
        l.toLowerCase().includes(locationSearch.toLowerCase())
    );

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (locationRef.current && !locationRef.current.contains(e.target)) {
                setShowLocationDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (isOpen && mode) {
            resetAll();
            startStream();
        } else {
            stopStream();
            resetAll();
        }
        return () => stopStream();
    }, [isOpen, mode]);

    useEffect(() => {
        if (isRecording) {
            if (recordingTime >= MAX_TIME_SECONDS || currentSize >= MAX_SIZE_BYTES) {
                autoNextRef.current = true;
                stopRecording();
            }
        }
    }, [recordingTime, currentSize, isRecording]);

    const resetAll = () => {
        setStep('record');
        setIsRecording(false);
        setMediaBlob(null);
        setMediaUrl(null);
        setRecordingTime(0);
        setCurrentSize(0);
        setSkillTag('');
        setLocation('');
        setTitle('');
        setDescription('');
        setIsPosting(false);
        setLocationSearch('');
        sizeRef.current = 0;
        chunksRef.current = [];
    };

    const startStream = async () => {
        try {
            const constraints = {
                video: mode === 'video' ? {
                    width: { max: 640 },
                    height: { max: 480 },
                    facingMode: "user"
                } : false,
                audio: true
            };
            const newStream = await navigator.mediaDevices.getUserMedia(constraints);
            setStream(newStream);
            if (videoRef.current && mode === 'video') {
                videoRef.current.srcObject = newStream;
            }
        } catch (err) {
            console.error("Error accessing media devices:", err);
            showToast("Could not access camera/microphone. Please check permissions.", "error");
            onClose();
        }
    };

    const stopStream = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        if (timerRef.current) clearInterval(timerRef.current);
    };

    const startRecording = () => {
        if (!stream) return;

        chunksRef.current = [];
        sizeRef.current = 0;
        setCurrentSize(0);

        const options = {};
        if (MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')) {
            options.mimeType = 'video/webm;codecs=vp8,opus';
        } else if (MediaRecorder.isTypeSupported('video/webm')) {
            options.mimeType = 'video/webm';
        }

        if (mode === 'video') {
            options.videoBitsPerSecond = 200000; // 0.2 Mbps to heavily reduce buffering and loading times
        }

        try {
            const recorder = new MediaRecorder(stream, options);
            mediaRecorderRef.current = recorder;

            recorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) {
                    chunksRef.current.push(e.data);
                    sizeRef.current += e.data.size;
                    setCurrentSize(sizeRef.current);
                }
            };

            recorder.onstop = () => {
                const type = mediaRecorderRef.current.mimeType || (mode === 'video' ? 'video/webm' : 'audio/webm');
                const blob = new Blob(chunksRef.current, { type });

                if (blob.size === 0) {
                    console.error("Recording failed: Empty file generated.");
                    return;
                }

                setMediaBlob(blob);
                setMediaUrl(URL.createObjectURL(blob));
                setCurrentSize(blob.size);
                stopStream();

                if (autoNextRef.current) {
                    setStep('details');
                    autoNextRef.current = false;
                }
                // Do not auto-transition to details step, let user preview in record step
            };

            // 1000ms timeslice for periodic data + size tracking
            recorder.start(1000);

            setIsRecording(true);
            setRecordingTime(0);
            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);
        } catch (error) {
            console.error("MediaRecorder Error:", error);
            showToast("Failed to start recording: " + error.message, "error");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            clearInterval(timerRef.current);
        }
    };

    const handleRetry = () => {
        setMediaBlob(null);
        setMediaUrl(null);
        setRecordingTime(0);
        setCurrentSize(0);
        sizeRef.current = 0;
        chunksRef.current = [];
        startStream();
    };

    const handleBack = () => {
        if (step === 'details') {
            setStep('record');
            // If they go back from details, they might want to re-record. 
            // We can clear media or keep it. Let's keep it so they can see preview in record view too, 
            // actually they want "back arrow where it takes to previous page".
            // If we keep the media, the record view shows "Retry / Next".
        } else {
            onClose();
        }
    };

    const handleNext = () => {
        setStep('details');
    };

    const handlePost = async () => {
        if (!mediaBlob) return;
        if (!skillTag.trim() || !description.trim()) {
            showToast("Please fill in all required fields (Skill Tag, Description)", "error");
            return;
        }

        setIsPosting(true);
        try {
            const metadata = {
                skillTag: skillTag.trim(),
                title: title.trim(),
                description: description.trim(),
                location: location.trim(),
                duration: recordingTime,
                fileSize: mediaBlob.size
            };
            await onSave(mediaBlob, mediaUrl, metadata);
            showToast(`Successfully prepared ${mode === 'video' ? 'video' : 'audio'}!`, "success");
            onClose();
        } catch (error) {
            console.error("Failed to post:", error);
            showToast("Failed to post: " + (error.message || 'Unknown error'), "error");
        } finally {
            setIsPosting(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const formatSize = (bytes) => {
        if (bytes === 0) return '0 B';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="p-4 border-b border-gray-100 flex items-center bg-gray-50 flex-shrink-0 relative">
                    <button onClick={handleBack} className="p-2 hover:bg-gray-200 rounded-full transition-colors absolute left-4">
                        <ArrowLeft size={20} />
                    </button>
                    <h3 className="font-bold text-lg w-full text-center">
                        {step === 'record'
                            ? `Record ${mode === 'video' ? 'Video' : 'Audio'}`
                            : `New ${mode === 'video' ? 'Video' : 'Audio'}`
                        }
                    </h3>
                    <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors absolute right-4">
                        <X size={20} />
                    </button>
                </div>

                {/* STEP 1: Recording */}
                {step === 'record' && (
                    <div className="p-6 flex flex-col items-center overflow-y-auto">
                        {/* Live Preview / Recorded Preview Area */}
                        <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden mb-4 flex items-center justify-center border-4 border-gray-100 shadow-inner">
                            {!mediaUrl ? (
                                /* Live Preview */
                                <>
                                    {mode === 'video' ? (
                                        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover transform scale-x-[-1]" />
                                    ) : (
                                        <div className="flex flex-col items-center text-white">
                                            <div className={`w-20 h-20 rounded-full bg-white/10 flex items-center justify-center mb-3 ${isRecording ? 'animate-pulse ring-4 ring-red-500/30' : ''}`}>
                                                <Mic size={40} className={isRecording ? 'text-red-400' : 'text-white/70'} />
                                            </div>
                                            <p className="text-sm font-medium text-white/60">
                                                {isRecording ? 'Recording...' : 'Ready to record audio'}
                                            </p>
                                            {/* Audio Waveform Visualization */}
                                            {isRecording && (
                                                <div className="flex gap-1 items-end h-12 mt-4 justify-center">
                                                    {[...Array(24)].map((_, i) => (
                                                        <div
                                                            key={i}
                                                            className="w-1 bg-red-400/80 rounded-full"
                                                            style={{
                                                                height: `${Math.max(8, Math.random() * 48)}px`,
                                                                animation: `wave ${0.3 + Math.random() * 0.5}s ease-in-out infinite alternate`,
                                                                animationDelay: `${i * 0.05}s`
                                                            }}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </>
                            ) : (
                                /* Recorded Preview */
                                <>
                                    {mode === 'video' ? (
                                        <video src={mediaUrl} controls className="w-full h-full object-contain" />
                                    ) : (
                                        <div className="flex flex-col items-center text-white gap-4 w-full px-6">
                                            <div className="w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center">
                                                <Volume2 size={32} className="text-purple-400" />
                                            </div>
                                            <audio src={mediaUrl} controls className="w-full" />
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        {/* Timer & Size Bar / Controls merged */}
                        <div className="w-full flex items-center justify-between px-2 mb-4">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2">
                                    <Volume2 size={16} className="text-gray-400" />
                                    <input type="range" className="w-16 accent-purple-600 h-1" title="Microphone Volume" />
                                    {/* Waveform mini bar */}
                                    <div className="flex gap-0.5 items-center h-4 ml-2">
                                        {[...Array(16)].map((_, i) => (
                                            <div
                                                key={i}
                                                className={`w-0.5 rounded-full ${isRecording ? 'bg-red-400' : 'bg-gray-300'}`}
                                                style={{
                                                    height: `${isRecording ? Math.max(4, Math.random() * 16) : 4 + Math.sin(i * 0.8) * 4}px`,
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <span className={`font-mono font-bold ${isRecording ? 'text-red-500' : 'text-gray-600'}`}>
                                    {formatTime(recordingTime)} / {formatTime(MAX_TIME_SECONDS)}
                                </span>
                                {(isRecording || mediaBlob) && (
                                    <span className="text-gray-400 font-medium bg-gray-100 px-2 py-0.5 rounded-md text-xs">
                                        {formatSize(currentSize)} / {formatSize(MAX_SIZE_BYTES)}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Controls */}
                        <div className="flex gap-4 items-center justify-center w-full">
                            {!mediaUrl ? (
                                !isRecording ? (
                                    /* Start recording button - smaller solid red button */
                                    <button
                                        onClick={startRecording}
                                        className="w-14 h-14 rounded-full bg-red-600 border-4 border-red-200 flex items-center justify-center text-white hover:scale-110 transition-transform shadow-lg hover:shadow-red-200"
                                    >
                                        <div className="w-5 h-5 bg-white rounded-full"></div>
                                    </button>
                                ) : (
                                    /* Stop recording button - smaller solid red button with square */
                                    <button
                                        onClick={stopRecording}
                                        className="w-14 h-14 rounded-full bg-red-600 border-4 border-red-200 flex items-center justify-center text-white hover:scale-110 transition-transform shadow-lg hover:shadow-red-200"
                                    >
                                        <Square size={20} fill="currentColor" />
                                    </button>
                                )
                            ) : (
                                /* Post-recording: Retry + Next */
                                <div className="flex justify-between w-full px-4">
                                    <Button
                                        variant="outline"
                                        onClick={handleRetry}
                                        className="flex items-center gap-2 border-gray-200 px-6 py-3 rounded-full font-bold"
                                    >
                                        <RotateCcw size={18} /> Retry
                                    </Button>
                                    <Button
                                        onClick={handleNext}
                                        className="bg-purple-600 text-white flex items-center gap-2 shadow-lg shadow-purple-200 px-6 py-3 rounded-full font-bold"
                                    >
                                        Next <ArrowRight size={18} />
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* STEP 2: Details / Preview */}
                {step === 'details' && (
                    <div className="p-6 flex flex-col gap-5 overflow-y-auto">
                        {/* Preview */}
                        <div className="w-full rounded-2xl overflow-hidden border border-gray-200 bg-black shrink-0">
                            {mode === 'video' ? (
                                <video
                                    ref={previewVideoRef}
                                    src={mediaUrl}
                                    controls
                                    className="w-full aspect-video object-contain bg-black"
                                />
                            ) : (
                                <div className="p-6 flex flex-col items-center gap-3">
                                    <p className="text-white/60 text-sm font-medium">Audio Preview</p>
                                    <div className="flex gap-0.5 items-end h-10 justify-center w-full px-4">
                                        {[...Array(32)].map((_, i) => (
                                            <div
                                                key={i}
                                                className="w-1 bg-purple-400/60 rounded-full"
                                                style={{ height: `${8 + Math.sin(i * 0.6) * 16 + Math.random() * 8}px` }}
                                            />
                                        ))}
                                    </div>
                                    <audio src={mediaUrl} controls className="w-full mt-2" />
                                </div>
                            )}
                        </div>

                        {/* Recording Info */}
                        <div className="flex gap-3 text-xs text-gray-500">
                            <span className="bg-gray-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                                ⏱ {formatTime(recordingTime)}
                            </span>
                            <span className="bg-gray-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                                📁 {formatSize(mediaBlob?.size || 0)}
                            </span>
                        </div>

                        {/* Skill Tag Input */}
                        <div>
                            <label className="text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                <Tag size={14} className="text-purple-500" /> Skill Tag <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={skillTag}
                                onChange={(e) => setSkillTag(e.target.value)}
                                placeholder="Enter your skill, eg: Python / App Design"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-sm bg-gray-50 mb-3"
                            />
                        </div>

                        {/* Fields for BOTH video and audio */}
                        <div className="grid grid-cols-2 gap-3 mb-3">
                            {/* Location */}
                            <div className="relative z-50">
                                <label className="text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                    <MapPin size={14} className="text-pink-500" /> Location <span className="text-gray-400 font-normal text-xs ml-1">(Optional)</span>
                                </label>
                                <div className="relative" ref={locationRef}>
                                    <input
                                        type="text"
                                        value={locationSearch}
                                        onChange={(e) => {
                                            setLocationSearch(e.target.value);
                                            setShowLocationDropdown(true);
                                            setLocation(e.target.value);
                                        }}
                                        onFocus={() => setShowLocationDropdown(true)}
                                        placeholder="Enter your location"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-sm bg-gray-50"
                                    />
                                    {showLocationDropdown && locationSearch.length > 0 && (
                                        <div className="absolute top-full left-0 mt-1 w-full bg-white rounded-xl shadow-xl border border-gray-100 max-h-48 overflow-y-auto">
                                            {filteredLocations.map((loc, i) => (
                                                <button
                                                    key={i}
                                                    type="button"
                                                    onClick={() => {
                                                        setLocation(loc);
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
                                    )}
                                </div>
                            </div>
                            {/* Title */}
                            <div>
                                <label className="text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                    <Type size={14} className="text-blue-500" /> Title <span className="text-gray-400 font-normal text-xs ml-1">(Optional)</span>
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Eg. Python Part 1"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-sm bg-gray-50"
                                />
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                <FileText size={14} className="text-green-500" /> Description <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Share something..."
                                rows={3}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-sm bg-gray-50 resize-none"
                            />
                        </div>

                        {/* Post Button */}
                        <Button
                            onClick={handlePost}
                            disabled={isPosting}
                            className="w-full bg-purple-600 text-white py-3.5 rounded-full font-bold text-base shadow-lg shadow-purple-200 hover:bg-purple-700 transition-colors disabled:opacity-50"
                        >
                            {isPosting ? 'Posting...' : 'Post'}
                        </Button>
                    </div>
                )}
            </div>

            {/* Keyframe animation for audio waveform */}
            <style>{`
                @keyframes wave {
                    0% { height: 4px; }
                    100% { height: 32px; }
                }
            `}</style>
        </div>
    );
};

export default MediaRecorderModal;
