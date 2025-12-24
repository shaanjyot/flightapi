"use client";

import { Users, ChevronDown } from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';
import { motion, AnimatePresence } from 'framer-motion';

interface PassengerSelectorProps {
    adults: number;
    children: number;
    infants: number;
    cabin: string;
    onChange: (data: { adults: number; children: number; infants: number; cabin: string }) => void;
}

export default function PassengerSelector({ adults, children, infants, cabin, onChange }: PassengerSelectorProps) {
    const total = adults + children + infants;

    const updateCount = (type: 'adults' | 'children' | 'infants', delta: number) => {
        const newCounts = { adults, children, infants };
        newCounts[type] = Math.max(type === 'adults' ? 1 : 0, newCounts[type] + delta);
        onChange({ ...newCounts, cabin });
    };

    const updateCabin = (newCabin: string) => {
        onChange({ adults, children, infants, cabin: newCabin });
    };

    return (
        <Popover.Root>
            <Popover.Trigger asChild>
                <button className="glass-input w-full flex items-center justify-between px-4 py-3 rounded-xl text-white group">
                    <div className="flex items-center gap-3">
                        <Users className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors" />
                        <span className="text-sm font-medium">
                            {total} Passenger{total > 1 ? 's' : ''}, {cabin.replace('_', ' ')}
                        </span>
                    </div>
                    <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-white transition-transform duration-300 transform group-data-[state=open]:rotate-180" />
                </button>
            </Popover.Trigger>

            <Popover.Portal>
                <Popover.Content
                    className="z-50 w-80 bg-[#0f172a] border border-white/10 shadow-2xl shadow-black/50 rounded-2xl p-6 outline-none animate-in fade-in zoom-in duration-200"
                    sideOffset={5}
                >
                    气                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-white mb-4">Passengers</h3>

                        <div className="space-y-4">
                            {[
                                { id: 'adults' as const, label: 'Adults', sub: '12+ years', value: adults },
                                { id: 'children' as const, label: 'Children', sub: '2-11 years', value: children },
                                { id: 'infants' as const, label: 'Infants', sub: '0-2 years', value: infants },
                            ].map((item) => (
                                <div key={item.id} className="flex items-center justify-between">
                                    <div>
                                        <div className="text-sm font-medium text-white">{item.label}</div>
                                        <div className="text-xs text-slate-400">{item.sub}</div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => updateCount(item.id, -1)}
                                            className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center hover:border-primary hover:text-primary transition-colors text-white"
                                        >
                                            -
                                        </button>
                                        <span className="w-4 text-center text-white">{item.value}</span>
                                        <button
                                            onClick={() => updateCount(item.id, 1)}
                                            className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center hover:border-primary hover:text-primary transition-colors text-white"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="pt-4 border-t border-white/10">
                            <h3 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">Cabin Class</h3>
                            <div className="grid grid-cols-2 gap-2">
                                {['Economy', 'Premium_Economy', 'Business', 'First'].map((c) => (
                                    <button
                                        key={c}
                                        onClick={() => updateCabin(c)}
                                        className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${cabin === c
                                            ? 'bg-primary text-white'
                                            : 'bg-white/5 text-slate-300 hover:bg-white/10'
                                            }`}
                                    >
                                        {c.replace('_', ' ')}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
}
