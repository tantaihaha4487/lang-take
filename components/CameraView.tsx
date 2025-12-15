'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'framer-motion';
import { getLanguageCode } from '@/lib/languages';

const videoConstraints = {
    width: 1280,
    height: 720,
    facingMode: "environment"
};

export default function CameraView() {
    const webcamRef = useRef<Webcam>(null);
    const [imgSrc, setImgSrc] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{ subject: string; language: string } | null>(null);
    const [language, setLanguage] = useState('English');
    const [isCameraActive, setCameraActive] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [retryAfter, setRetryAfter] = useState<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const enableCamera = useCallback(async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setCameraError("Camera access requires a secure connection (HTTPS) or localhost. If you are on a local network, please use the Upload button instead.");
            return;
        }
        try {
            await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
            setCameraActive(true);
            setCameraError(null);
        } catch (err) {
            console.error("Permission denied:", err);
            setCameraError("Permission denied. Please check your browser settings.");
        }
    }, []);

    const handleUserMediaError = useCallback((error: string | DOMException) => {
        console.error("Camera Error:", error);
        setCameraError("Camera access denied or not available. Please check permissions.");
        setCameraActive(false);
    }, []);

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (imageSrc) {
            setImgSrc(imageSrc);
        }
    }, [webcamRef]);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImgSrc(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const retake = () => {
        setImgSrc(null);
        setResult(null);
    };

    const processImage = async () => {
        if (!imgSrc) return;
        setLoading(true);
        setErrorMessage(null);
        setRetryAfter(null);

        try {
            // Convert base64 to blob
            const res = await fetch(imgSrc);
            const blob = await res.blob();
            const file = new File([blob], "capture.jpg", { type: "image/jpeg" });

            const formData = new FormData();
            formData.append('image', file);
            formData.append('language', language);

            const response = await fetch('/api/process-image', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();
            if (data.success) {
                setResult({ subject: data.data.subject, language: data.data.language });
            } else {
                // Handle error responses
                if (response.status === 429) {
                    setErrorMessage(data.error || 'Rate limit exceeded');
                    if (data.retryAfter) {
                        setRetryAfter(data.retryAfter);
                    }
                } else {
                    setErrorMessage(data.error || 'Error processing image');
                }
            }
        } catch (error) {
            console.error(error);
            setErrorMessage('Network error. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    // Countdown timer for retry delay
    useEffect(() => {
        if (retryAfter && retryAfter > 0) {
            const timer = setInterval(() => {
                setRetryAfter(prev => {
                    if (prev && prev > 1) {
                        return prev - 1;
                    } else {
                        setErrorMessage(null);
                        return null;
                    }
                });
            }, 1000);

            return () => clearInterval(timer);
        }
    }, [retryAfter]);


    const speak = () => {
        if (result) {
            const utterance = new SpeechSynthesisUtterance(result.subject);
            utterance.lang = getLanguageCode(result.language);
            window.speechSynthesis.speak(utterance);
        }
    };

    return (
        <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-2 h-full justify-between relative">

            {/* Language Selector - Top Center */}
            <div className="form-control w-full max-w-xs z-10 flex-none pt-2">
                <label className="label py-1">
                    <span className="label-text font-semibold shadow-black/50 drop-shadow-md text-white/90">Target Language</span>
                </label>
                <select
                    className="select select-bordered select-sm w-full shadow-md bg-base-100/90 backdrop-blur"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                >
                    <option>English</option>
                    <option>Japanese</option>
                    <option>Spanish</option>
                    <option>French</option>
                    <option>German</option>
                    <option>Chinese</option>
                    <option>Thai</option>
                </select>
            </div>

            {/* Camera/Image Area */}
            <div className="relative w-full flex-1 min-h-0 bg-base-300 rounded-3xl overflow-hidden shadow-2xl border-4 border-base-100 flex items-center justify-center">
                <AnimatePresence mode="wait">
                    {!imgSrc ? (
                        <motion.div
                            key="camera"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="w-full h-full absolute inset-0"
                        >
                            {!isCameraActive ? (
                                <div className="flex flex-col items-center justify-center h-full gap-4 p-6 text-center">
                                    <div className="w-20 h-20 bg-base-200 rounded-full flex items-center justify-center mb-2">
                                        <svg suppressHydrationWarning xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-base-content/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-bold">Camera Access Required</h3>
                                    <p className="text-base-content/70 max-w-xs">
                                        We need permission to use your camera to identify objects.
                                    </p>
                                    <button
                                        onClick={enableCamera}
                                        className="btn btn-primary btn-lg shadow-lg mt-2"
                                    >
                                        Enable Camera
                                    </button>
                                    {cameraError && (
                                        <p className="text-error text-sm mt-2 font-semibold">{cameraError}</p>
                                    )}
                                </div>
                            ) : (
                                <Webcam
                                    audio={false}
                                    ref={webcamRef}
                                    screenshotFormat="image/jpeg"
                                    videoConstraints={videoConstraints}
                                    onUserMediaError={handleUserMediaError}
                                    className="w-full h-full object-cover"
                                    playsInline={true}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="preview"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="w-full h-full max-h-full relative flex items-center justify-center overflow-hidden"
                        >
                            <img src={imgSrc} alt="Captured" className="w-full h-full object-cover bg-black" />
                            {loading && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm">
                                    <span className="loading loading-infinity loading-lg text-primary"></span>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Controls */}
            <div className="w-full relative h-24 flex-none">
                {!imgSrc ? (
                    <>
                        {/* Upload Button - Bottom Left */}
                        <div className="absolute bottom-0 left-4">
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="btn btn-circle btn-secondary btn-lg shadow-lg border-4 border-base-100 hover:scale-110 transition-transform"
                                title="Upload Image"
                            >
                                <svg suppressHydrationWarning xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                            </button>
                            <input
                                type="file"
                                accept="image/*"
                                ref={fileInputRef}
                                className="hidden"
                                onChange={handleFileUpload}
                            />
                        </div>

                        {/* Capture Button - Bottom Center (Big) */}
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2">
                            <button
                                onClick={capture}
                                className="btn btn-circle btn-primary w-20 h-20 md:w-24 md:h-24 shadow-xl border-8 border-base-100 hover:scale-105 transition-transform"
                                title="Take Picture"
                            >
                                <svg suppressHydrationWarning xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col gap-4 w-full items-center">
                        {!result ? (
                            <>
                                <div className="flex justify-center gap-4 w-full">
                                    <button onClick={retake} className="btn btn-outline btn-error btn-lg flex-1 max-w-xs">Retake</button>
                                    <button onClick={processImage} className="btn btn-primary btn-lg flex-1 max-w-xs" disabled={loading || (retryAfter !== null && retryAfter > 0)}>
                                        {loading ? 'Processing...' : retryAfter && retryAfter > 0 ? `Wait ${retryAfter}s` : 'Identify'}
                                    </button>
                                </div>
                                {errorMessage && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="alert alert-error shadow-lg max-w-md"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <div className="flex flex-col">
                                            <span className="font-bold">{errorMessage}</span>
                                            {retryAfter && retryAfter > 0 && (
                                                <span className="text-sm">Retry available in {Math.floor(retryAfter / 60)}:{String(retryAfter % 60).padStart(2, '0')}</span>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </>
                        ) : (
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                className="card bg-base-100 shadow-xl border border-base-200 w-[95%] max-w-md absolute bottom-4 z-20"
                            >
                                <div className="card-body items-center text-center p-4 relative">
                                    <button
                                        onClick={() => setResult(null)}
                                        className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
                                    >
                                        ✕
                                    </button>
                                    <h2 className="card-title text-3xl font-bold text-primary">{result.subject}</h2>
                                    <p className="text-base-content/70">in {result.language}</p>
                                    <div className="card-actions justify-center mt-4">
                                        <button onClick={speak} className="btn btn-circle btn-accent btn-lg">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                                            </svg>
                                        </button>
                                        <button onClick={retake} className="btn btn-ghost btn-lg text-base-content">New Photo</button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
