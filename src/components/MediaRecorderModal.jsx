import React, { useState, useRef, useEffect } from 'react';
import { X, Video, Mic, StopCircle, Play, Pause, Save, RotateCcw, UploadCloud } from 'lucide-react';
import Button from './Button';

const MediaRecorderModal = ({ isOpen, onClose, mode, onSave }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [mediaBlob, setMediaBlob] = useState(null);
    const [mediaUrl, setMediaUrl] = useState(null);
    const [stream, setStream] = useState(null);
    const [recordingTime, setRecordingTime] = useState(0);
    const mediaRecorderRef = useRef(null);
    const videoRef = useRef(null);
    const chunksRef = useRef([]);
    const timerRef = useRef(null);

    useEffect(() => {
        if (isOpen && mode) {
            startStream();
        } else {
            stopStream();
        }
        return () => stopStream();
    }, [isOpen, mode]);

    const startStream = async () => {
        try {
            const constraints = {
                video: mode === 'video',
                audio: true
            };
            const newStream = await navigator.mediaDevices.getUserMedia(constraints);
            setStream(newStream);
            if (videoRef.current && mode === 'video') {
                videoRef.current.srcObject = newStream;
            }
        } catch (err) {
            console.error("Error accessing media devices:", err);
            alert("Could not access camera/microphone. Please check permissions.");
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

        // Simple fallback for mimeTypes - let browser choose or hint generic webm
        const options = {};
        if (MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')) {
            options.mimeType = 'video/webm;codecs=vp8,opus';
        } else if (MediaRecorder.isTypeSupported('video/webm')) {
            options.mimeType = 'video/webm';
        }

        try {
            const recorder = new MediaRecorder(stream, options);
            mediaRecorderRef.current = recorder;

            recorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) {
                    chunksRef.current.push(e.data);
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
                stopStream();
            };

            // Vital: pass 1000ms timeslice to ensure dataavailable fires periodically
            recorder.start(1000);

            setIsRecording(true);
            setRecordingTime(0);
            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);
        } catch (error) {
            console.error("MediaRecorder Error:", error);
            alert("Failed to start recording: " + error.message);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            clearInterval(timerRef.current);
        }
    };

    const handleRetake = () => {
        setMediaBlob(null);
        setMediaUrl(null);
        startStream();
    };

    const handleSave = () => {
        if (mediaBlob) {
            // In a real app, we'd upload this blob to a server/storage
            // For now, we pass the blob to the parent handler
            onSave(mediaBlob, mediaUrl);
            onClose();
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        {mode === 'video' ? <Video size={20} className="text-purple-600" /> : <Mic size={20} className="text-purple-600" />}
                        Record {mode === 'video' ? 'Video' : 'Audio'}
                    </h3>
                    <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col items-center">
                    {!mediaUrl ? (
                        /* Live Preview */
                        <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden mb-6 flex items-center justify-center border-4 border-gray-100 shadow-inner">
                            {mode === 'video' ? (
                                <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover transform scale-x-[-1]" />
                            ) : (
                                <div className="flex flex-col items-center text-white animate-pulse">
                                    <Mic size={48} />
                                    <p className="mt-2 text-sm font-medium">Ready to record audio</p>
                                </div>
                            )}

                            {isRecording && (
                                <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 shadow-lg animate-pulse">
                                    <div className="w-2 h-2 bg-white rounded-full"></div>
                                    REC {formatTime(recordingTime)}
                                </div>
                            )}
                        </div>
                    ) : (
                        /* Recorded Preview */
                        <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden mb-6 flex items-center justify-center border-4 border-purple-100 shadow-inner">
                            {mode === 'video' ? (
                                <video src={mediaUrl} controls className="w-full h-full object-contain" />
                            ) : (
                                <audio src={mediaUrl} controls className="w-full" />
                            )}
                        </div>
                    )}

                    {/* Controls */}
                    <div className="flex gap-4">
                        {!mediaUrl ? (
                            !isRecording ? (
                                <button
                                    onClick={startRecording}
                                    className="w-16 h-16 rounded-full bg-red-600 border-4 border-red-200 flex items-center justify-center text-white hover:scale-110 transition-transform shadow-lg hover:shadow-red-200"
                                >
                                    <div className="w-6 h-6 bg-white rounded-full"></div>
                                </button>
                            ) : (
                                <button
                                    onClick={stopRecording}
                                    className="w-16 h-16 rounded-full bg-white border-4 border-red-600 flex items-center justify-center text-red-600 hover:bg-red-50 transition-colors shadow-lg"
                                >
                                    <StopCircle size={32} />
                                </button>
                            )
                        ) : (
                            <>
                                <Button variant="outline" onClick={handleRetake} className="flex items-center gap-2 border-gray-200">
                                    <RotateCcw size={18} /> Retake
                                </Button>
                                <Button onClick={handleSave} className="bg-purple-600 text-white flex items-center gap-2 shadow-lg shadow-purple-200">
                                    <Save size={18} /> Save & Post
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MediaRecorderModal;
