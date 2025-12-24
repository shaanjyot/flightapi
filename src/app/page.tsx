"use client";

import { useState } from 'react';
import FlightSearchForm from '@/components/FlightSearchForm';
import FlightResults from '@/components/FlightResults';
import { searchFlightsOneWay, searchFlightsRoundTrip } from '@/lib/flight-api';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const [results, setResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (searchData: any) => {
    setIsLoading(true);
    setError(null);
    try {
      let data;
      if (searchData.tripType === 'one-way') {
        data = await searchFlightsOneWay({
          from: searchData.from,
          to: searchData.to,
          date: searchData.date,
          adults: searchData.adults,
          children: searchData.children,
          infants: searchData.infants,
          cabin: searchData.cabin,
          currency: searchData.currency,
        });
      } else {
        data = await searchFlightsRoundTrip({
          from: searchData.from,
          to: searchData.to,
          date1: searchData.date,
          date2: searchData.returnDate,
          adults: searchData.adults,
          children: searchData.children,
          infants: searchData.infants,
          cabin: searchData.cabin,
          currency: searchData.currency,
        });
      }
      setResults(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to fetch flights. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen px-4 py-12 md:py-24">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Hero Section */}
        <section className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold tracking-wider uppercase mb-2"
          >
            Premium Air Travel
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-black text-white leading-tight"
          >
            Where will your <span className="premium-gradient-text">journey</span><br />take you next?
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto"
          >
            Experience seamless booking with SabSoftZone. Compiling the best fares from over 700 airlines and agencies worldwide.
          </motion.p>
        </section>

        {/* Search Section */}
        <section className="relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="glass-card rounded-[2rem] p-6 md:p-8"
          >
            <FlightSearchForm onSearch={handleSearch} isLoading={isLoading} />
          </motion.div>
        </section>

        {/* Results Section */}
        <section>
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-center"
              >
                {error}
              </motion.div>
            )}

            {results && !error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <FlightResults data={results} />
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Footer info */}
        {!results && !isLoading && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12">
            {[
              { title: "Best Rates", desc: "Compare fares from 700+ sources instantly." },
              { title: "Real-time Data", desc: "Always up-to-date schedules and seat availability." },
              { title: "Premium Class", desc: "Easily book Business and First class flights." }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + (i * 0.1) }}
                className="p-6 rounded-2xl bg-white/[0.02] border border-white/5"
              >
                <div className="text-primary font-bold mb-2">{item.title}</div>
                <div className="text-slate-400 text-sm">{item.desc}</div>
              </motion.div>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
