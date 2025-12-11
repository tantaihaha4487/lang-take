'use client';

import React, { useEffect, useState } from 'react';
import NavBar from '@/components/NavBar';
import { motion } from 'framer-motion';
import { getLanguageCode } from '@/lib/languages';

interface ImageRecord {
    _id: string;
    imageUrl: string;
    subject: string;
    language: string;
    createdAt: string;
}

export default function Album() {
    const [records, setRecords] = useState<ImageRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/history')
            .then((res) => res.json())
            .then((data) => {
                if (data.success) {
                    setRecords(data.data);
                }
            })
            .catch((err) => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    const speak = (text: string, language: string) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = getLanguageCode(language);
        window.speechSynthesis.speak(utterance);
    };

    return (
        <main className="min-h-screen bg-base-200 pb-20">
            <NavBar />
            <div className="container mx-auto px-4">
                <h1 className="text-3xl font-bold mb-6 text-center">Your Collection</h1>

                {loading ? (
                    <div className="flex justify-center mt-20">
                        <span className="loading loading-dots loading-lg text-primary"></span>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {records.map((record, index) => (
                            <motion.div
                                key={record._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow duration-300"
                            >
                                <figure className="aspect-square relative overflow-hidden">
                                    <img src={record.imageUrl} alt={record.subject} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                                    <div className="absolute top-2 right-2 badge badge-secondary">{record.language}</div>
                                </figure>
                                <div className="card-body p-4">
                                    <h2 className="card-title justify-between">
                                        {record.subject}
                                        <button
                                            onClick={() => speak(record.subject, record.language)}
                                            className="btn btn-circle btn-sm btn-ghost text-primary"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                                            </svg>
                                        </button>
                                    </h2>
                                    <p className="text-xs text-base-content/50">
                                        {new Date(record.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                {!loading && records.length === 0 && (
                    <div className="text-center mt-20 opacity-50">
                        <p>No photos yet. Go take some!</p>
                    </div>
                )}
            </div>
        </main>
    );
}
