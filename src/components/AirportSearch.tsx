"use client";

import { useState, useEffect, useRef } from 'react';
import { Search, Plane } from 'lucide-react';
import { Airport, searchAirports } from '@/lib/flight-api';
import { motion, AnimatePresence } from 'framer-motion';

interface AirportSearchProps {
    label: string;
    placeholder: string;
    value: string;
    onSelect: (code: string) => void;
    className?: string;
}

export default function AirportSearch({ label, placeholder, value, onSelect, className }: AirportSearchProps) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Airport[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.length >= 2) {
                setIsLoading(true);
                const data = await searchAirports(query);
                setResults(data);
                setIsLoading(false);
                setIsOpen(true);
            } else {
                setResults([]);
                setIsOpen(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [query]);

    // Close dropdown on outside click
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className={`relative ${className}`} ref={containerRef}>
            <label className="text-sm font-medium text-white/70 mb-1 block">{label}</label>
            <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                    <Plane className="w-4 h-4" />
                </div>
                <input
                    type="text"
                    className="glass-input w-full pl-10 pr-4 py-3 rounded-xl text-white placeholder:text-white/20"
                    placeholder={placeholder}
                    value={query || value}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.length >= 2 && setIsOpen(true)}
                />
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        className="absolute z-50 w-full mt-2 bg-[#0f172a] border border-white/10 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto"
                    >
                        {isLoading ? (
                            <div className="p-4 text-center text-white/40">Searching...</div>
                        ) : results.length > 0 ? (
                            results.map((airport) => (
                                <button
                                    key={airport.fs}
                                    className="w-full text-left p-4 hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"
                                    onClick={() => {
                                        onSelect(airport.fs);
                                        setQuery(airport.fs);
                                        setIsOpen(false);
                                    }}
                                >
                                    <div className="font-bold text-white">{airport.fs}</div>
                                    <div className="text-sm text-white/60">{airport.name}</div>
                                </button>
                            ))
                        ) : (
                            <div className="p-4 text-center text-white/40">No airports found</div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
