"use client";

import { useState } from 'react';
import { Calendar, Search, ArrowRightLeft, ArrowRight } from 'lucide-react';
import AirportSearch from './AirportSearch';
import PassengerSelector from './PassengerSelector';
import { motion } from 'framer-motion';

interface FlightSearchFormProps {
    onSearch: (data: any) => void;
    isLoading?: boolean;
}

export default function FlightSearchForm({ onSearch, isLoading }: FlightSearchFormProps) {
    const [tripType, setTripType] = useState<'one-way' | 'round-trip'>('one-way');
    const [searchData, setSearchData] = useState({
        from: '',
        to: '',
        date: new Date().toISOString().split('T')[0],
        returnDate: '',
        adults: 1,
        children: 0,
        infants: 0,
        cabin: 'Economy',
        currency: 'USD'
    });

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();

        if (!searchData.from || !searchData.to) {
            alert("Please select both origin and destination airports.");
            return;
        }

        if (searchData.from === searchData.to) {
            alert("Origin and destination cannot be the same.");
            return;
        }

        if (tripType === 'round-trip' && !searchData.returnDate) {
            alert("Please select a return date for round-trip travel.");
            return;
        }

        onSearch({ ...searchData, tripType });
    };

    return (
        <form onSubmit={handleSearch} className="space-y-6">
            <div className="flex gap-4 p-1 glass-card w-fit rounded-xl mb-4">
                <button
                    type="button"
                    onClick={() => setTripType('one-way')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-medium transition-all ${tripType === 'one-way' ? 'bg-primary text-white shadow-lg' : 'text-slate-400 hover:text-white'
                        }`}
                >
                    <ArrowRight className="w-4 h-4" />
                    One-way
                </button>
                <button
                    type="button"
                    onClick={() => setTripType('round-trip')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-medium transition-all ${tripType === 'round-trip' ? 'bg-primary text-white shadow-lg' : 'text-slate-400 hover:text-white'
                        }`}
                >
                    <ArrowRightLeft className="w-4 h-4" />
                    Round-trip
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <AirportSearch
                    label="From"
                    placeholder="Origin Airport"
                    value={searchData.from}
                    onSelect={(code) => setSearchData({ ...searchData, from: code })}
                />
                <AirportSearch
                    label="To"
                    placeholder="Destination Airport"
                    value={searchData.to}
                    onSelect={(code) => setSearchData({ ...searchData, to: code })}
                />

                <div className="space-y-1">
                    <label className="text-sm font-medium text-white/70">Departure</label>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                        <input
                            type="date"
                            className="glass-input w-full pl-10 pr-4 py-3 rounded-xl text-white [color-scheme:dark]"
                            value={searchData.date}
                            onChange={(e) => setSearchData({ ...searchData, date: e.target.value })}
                        />
                    </div>
                </div>

                {tripType === 'round-trip' && (
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-1"
                    >
                        <label className="text-sm font-medium text-white/70">Return</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                            <input
                                type="date"
                                className="glass-input w-full pl-10 pr-4 py-3 rounded-xl text-white [color-scheme:dark]"
                                value={searchData.returnDate}
                                onChange={(e) => setSearchData({ ...searchData, returnDate: e.target.value })}
                            />
                        </div>
                    </motion.div>
                )}
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-[2] w-full space-y-1">
                    <label className="text-sm font-medium text-white/70">Travelers & Class</label>
                    <PassengerSelector
                        adults={searchData.adults}
                        children={searchData.children}
                        infants={searchData.infants}
                        cabin={searchData.cabin}
                        onChange={(data) => setSearchData({ ...searchData, ...data })}
                    />
                </div>

                <div className="flex-1 w-full space-y-1">
                    <label className="text-sm font-medium text-white/70">Currency</label>
                    <div className="relative">
                        <select
                            className="glass-input w-full px-4 py-3 rounded-xl text-white appearance-none cursor-pointer bg-slate-900/50"
                            value={searchData.currency}
                            onChange={(e) => setSearchData({ ...searchData, currency: e.target.value })}
                        >
                            <option value="USD">USD ($)</option>
                            <option value="INR">INR (₹)</option>
                            <option value="EUR">EUR (€)</option>
                            <option value="GBP">GBP (£)</option>
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/30">
                            <Search className="w-4 h-4 rotate-90" />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full md:w-auto px-10 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-black flex items-center justify-center gap-3 transition-all shadow-2xl shadow-blue-500/30 disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98]"
                >
                    {isLoading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        <Search className="w-5 h-5" />
                    )}
                    {isLoading ? 'Searching...' : 'Explore Flights'}
                </button>
            </div>
        </form>
    );
}
