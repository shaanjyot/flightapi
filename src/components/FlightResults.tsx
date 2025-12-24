"use client";

import { Plane, Clock, ArrowRight, ExternalLink, MapPin, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useMemo } from 'react';

interface FlightResultsProps {
    data: any;
}

export default function FlightResults({ data }: FlightResultsProps) {
    const itinerariesRaw = data?.itineraries || [];
    const legs = data?.legs || [];
    const carriers = data?.carriers || [];
    const places = data?.places || [];

    // Helper to parse time from various formats
    const parseDateTime = (dt: any) => {
        if (!dt) return null;
        if (typeof dt === 'string') return new Date(dt);
        if (typeof dt === 'object' && dt.year) {
            return new Date(dt.year, dt.month - 1, dt.day, dt.hour || 0, dt.minute || 0);
        }
        return null;
    };

    const formatTime = (dt: any) => {
        const date = parseDateTime(dt);
        if (!date || isNaN(date.getTime())) return null;
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    const findLeg = (id: string) => {
        if (!id) return null;
        if (Array.isArray(legs)) {
            return legs.find((l: any) => String(l.id) === String(id) || String(l.legId) === String(id) || String(l.leg_id) === String(id));
        }
        return (legs as any)[id];
    };

    const findCarrier = (idOrCode: any) => {
        if (!idOrCode) return null;
        const searchId = String(idOrCode);
        if (Array.isArray(carriers)) {
            return carriers.find((c: any) =>
                String(c.id) === searchId ||
                String(c.code) === searchId ||
                String(c.fs) === searchId ||
                String(c.iata) === searchId ||
                String(c.displayCode) === searchId
            );
        }
        return (carriers as any)[searchId];
    };

    const findPlace = (id: any) => {
        if (!id) return null;
        const searchId = String(id);
        if (Array.isArray(places)) {
            return places.find((p: any) => String(p.id) === searchId || String(p.entityId) === searchId || String(p.entity_id) === searchId);
        }
        return (places as any)[searchId];
    };

    const getPlaceCode = (id: any) => {
        const place = findPlace(id);
        return place?.iata || place?.displayCode || place?.display_code || place?.code || (typeof id === 'string' && id.length === 3 ? id : null);
    };

    // Calculate processed itineraries with price so we can sort
    const processedItineraries = useMemo(() => {
        return itinerariesRaw.map((itinerary: any) => {
            const pricingOption = itinerary.pricing_options?.[0];
            const priceItem = pricingOption?.items?.[0];
            const priceAmount = itinerary.price || itinerary.totalPrice || pricingOption?.price?.amount || priceItem?.price?.amount || itinerary.cheapest_price?.amount || 0;
            const currencyCode = itinerary.currency || pricingOption?.price?.currency || priceItem?.price?.currency || itinerary.cheapest_price?.currency || 'USD';
            const deepLink = itinerary.deepLink || priceItem?.url || itinerary.pricing_options?.[0]?.items?.[0]?.url || '#';

            return {
                ...itinerary,
                processedPrice: priceAmount,
                processedCurrency: currencyCode,
                processedDeepLink: deepLink
            };
        }).sort((a: any, b: any) => a.processedPrice - b.processedPrice);
    }, [itinerariesRaw]);

    if (!data || !itinerariesRaw || itinerariesRaw.length === 0) {
        return (
            <div className="glass-card rounded-3xl p-12 text-center">
                <div className="text-white/70 mb-2 font-bold">No flights found</div>
                <p className="text-white/40 text-sm">Try adjusting your search criteria or dates.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-4 px-2">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    <span className="p-2 rounded-lg bg-primary/20 text-primary">
                        <Plane className="w-5 h-5" />
                    </span>
                    Perfect Matches
                    <span className="text-sm font-medium text-white/50 bg-white/5 px-3 py-1 rounded-full">
                        {processedItineraries.length} flights
                    </span>
                </h2>
                <div className="text-[10px] text-white/30 uppercase tracking-widest font-black flex items-center gap-2">
                    <Info className="w-3 h-3" />
                    Sorted by Lowest Price
                </div>
            </div>

            {processedItineraries.map((itinerary: any, idx: number) => {
                const itineraryLegs = itinerary.legs || itinerary.legIds || itinerary.leg_ids || [];

                return (
                    <motion.div
                        key={itinerary.id || idx}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="glass-card rounded-[2rem] p-6 md:p-8 hover:bg-white/[0.04] transition-all duration-500 border border-white/10 hover:border-primary/30 group shadow-2xl"
                    >
                        <div className="flex flex-col xl:flex-row gap-10 items-center">
                            {/* Legs Section */}
                            <div className="flex-1 w-full space-y-8">
                                {itineraryLegs.map((legId: string, legIdx: number) => {
                                    const leg = findLeg(legId);
                                    if (!leg) return (
                                        <div key={legIdx} className="text-white/20 italic text-sm">Flight details loading...</div>
                                    );

                                    // Time mapping
                                    const rawDeparture = leg.departureTime || leg.departure_time || leg.departure_datetime || leg.departure;
                                    const rawArrival = leg.arrivalTime || leg.arrival_time || leg.arrival_datetime || leg.arrival;

                                    const departureTimeStr = formatTime(rawDeparture) || formatTime(leg.segments?.[0]?.departureTime) || '--:--';
                                    const arrivalTimeStr = formatTime(rawArrival) || formatTime(leg.segments?.[leg.segments?.length - 1]?.arrivalTime) || '--:--';

                                    // Origin/Destination mapping
                                    const originCode = getPlaceCode(leg.origin || leg.origin_place_id || leg.departure_airport || leg.departure?.airport);
                                    const destinationCode = getPlaceCode(leg.destination || leg.destination_place_id || leg.arrival_airport || leg.arrival?.airport);

                                    // Carrier mapping
                                    const carrierId = leg.carrier || leg.marketing_carrier_ids?.[0] || leg.operating_carrier || leg.airline;
                                    const carrier = findCarrier(carrierId);
                                    const carrierCode = carrier?.iata || carrier?.code || carrier?.displayCode || (typeof carrierId === 'string' && carrierId.length === 2 ? carrierId : null);

                                    // Duration handling
                                    const duration = leg.duration || leg.duration_in_minutes || 0;

                                    // Stoppage Breakup
                                    const segments = leg.segments || [];
                                    const stops = segments.length > 1 ? segments.slice(0, -1).map((s: any) => {
                                        const stopCode = getPlaceCode(s.destination || s.arrival_airport || s.arrival_place_id);
                                        return stopCode;
                                    }).filter(Boolean) : [];

                                    return (
                                        <div key={legId || legIdx} className="relative">
                                            {legIdx > 0 && <div className="absolute -top-4 left-5 bottom-full w-px bg-white/10" />}
                                            <div className="flex flex-wrap items-center gap-6 md:gap-12 text-white">
                                                {/* Carrier Info */}
                                                <div className="flex items-center gap-4 min-w-[180px]">
                                                    <div className="w-12 h-12 rounded-2xl bg-[#0f172a] flex items-center justify-center text-primary font-bold border border-white/10 group-hover:border-primary/50 transition-colors shadow-inner overflow-hidden">
                                                        {carrierCode ? (
                                                            <div className="relative w-full h-full p-2">
                                                                <img
                                                                    src={`https://www.gstatic.com/flights/airline_logos/70px/${carrierCode}.png`}
                                                                    alt={carrier?.name || carrierCode}
                                                                    className="w-full h-full object-contain absolute inset-0 p-2 z-10"
                                                                    onError={(e: any) => {
                                                                        e.target.style.display = 'none';
                                                                        const fallback = e.target.nextSibling;
                                                                        if (fallback) fallback.style.display = 'block';
                                                                    }}
                                                                />
                                                                <img
                                                                    src={`https://logos.skyscnr.com/images/airlines/favicon/${carrierCode}.png`}
                                                                    className="w-full h-full object-contain absolute inset-0 p-2 hidden"
                                                                    onError={(e: any) => {
                                                                        e.target.style.display = 'none';
                                                                        e.target.parentNode.innerHTML = `<span>${carrierCode}</span>`;
                                                                    }}
                                                                />
                                                            </div>
                                                        ) : (
                                                            <span className="text-sm">{carrier?.fs?.substring(0, 2) || carrier?.code || (typeof carrierId === 'string' ? carrierId.substring(0, 2) : (typeof carrierId === 'number' ? carrierId : 'FL'))}</span>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="text-white font-bold text-lg">{carrier?.name || carrier?.label || leg.airline_name || 'Airline'}</div>
                                                        <div className="text-sm text-white/50 font-medium tracking-widest uppercase flex items-center gap-2">
                                                            {leg.flightNumber || leg.flight_number || (typeof legId === 'string' && legId.includes('-') ? legId.split('-')[0] : '---')}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Flight Path */}
                                                <div className="flex-1 flex items-center justify-between gap-6 md:gap-10 min-w-[300px]">
                                                    <div className="text-left">
                                                        <div className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                                                            <Clock className="w-4 h-4 text-white/30" />
                                                            {departureTimeStr}
                                                        </div>
                                                        <div className="text-sm text-white/90 font-bold mt-1 tracking-wider flex items-center gap-1">
                                                            <MapPin className="w-3 h-3 text-primary" />
                                                            {originCode || (leg.origin || leg.origin_place_id || '---')}
                                                        </div>
                                                    </div>

                                                    <div className="flex-1 flex flex-col items-center max-w-[140px]">
                                                        <div className="text-[11px] font-bold text-white/60 mb-2 tracking-tighter uppercase whitespace-nowrap">
                                                            {duration ? `${Math.floor(duration / 60)}h ${duration % 60}m` : '---'}
                                                        </div>
                                                        <div className="relative w-full flex items-center group/path">
                                                            <div className="h-[2px] w-full bg-gradient-to-r from-white/5 via-primary/40 to-white/5 rounded-full" />
                                                            <Plane className="absolute left-1/2 -translate-x-1/2 w-4 h-4 text-primary rotate-90 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" />

                                                            {/* Stoppage Dots */}
                                                            {stops.map((_: any, dotIdx: number) => (
                                                                <div
                                                                    key={dotIdx}
                                                                    className="absolute w-1.5 h-1.5 rounded-full bg-accent animate-pulse"
                                                                    style={{ left: `${((dotIdx + 1) / (stops.length + 1)) * 100}%` }}
                                                                />
                                                            ))}
                                                        </div>
                                                        <div className="text-[10px] text-accent mt-2 font-black tracking-widest uppercase text-center">
                                                            {stops.length === 0 ? 'Non-stop' : `${stops.length} stop${stops.length > 1 ? 's' : ''}`}
                                                            {stops.length > 0 && (
                                                                <div className="text-[9px] text-white/40 mt-0.5 tracking-normal lowercase italic">
                                                                    via {stops.join(', ')}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="text-right">
                                                        <div className="text-2xl font-black text-white tracking-tight">
                                                            {arrivalTimeStr}
                                                        </div>
                                                        <div className="text-sm text-white/90 font-bold mt-1 tracking-wider">{destinationCode || (leg.destination || leg.destination_place_id || '---')}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Price & Action Section */}
                            <div className="w-full xl:w-[240px] xl:border-l xl:border-white/10 xl:pl-10 flex flex-row xl:flex-col items-center justify-between xl:justify-center gap-6">
                                <div className="text-left xl:text-center space-y-1">
                                    <div className="text-white/70 text-[10px] font-black uppercase tracking-[0.2em]">Economy Class</div>
                                    <div className="space-y-1">
                                        <div className="text-4xl font-black text-white tracking-tighter">
                                            <span className="text-lg font-bold text-primary mr-1">
                                                {itinerary.processedCurrency === 'USD' ? '$' : itinerary.processedCurrency}
                                            </span>
                                            {itinerary.processedPrice}
                                        </div>
                                        <div className="text-sm font-bold text-white/70 flex items-center justify-center gap-1">
                                            {itinerary.processedCurrency === 'USD' ? (
                                                <>
                                                    <span>₹</span>
                                                    {(itinerary.processedPrice * 84).toLocaleString('en-IN')}
                                                </>
                                            ) : itinerary.processedCurrency === 'INR' ? (
                                                <>
                                                    <span>$</span>
                                                    {(itinerary.processedPrice / 84).toFixed(2)}
                                                </>
                                            ) : null}
                                        </div>
                                    </div>
                                </div>
                                <a
                                    href={itinerary.processedDeepLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 xl:w-full flex items-center justify-center gap-3 px-8 py-4 bg-primary text-white rounded-2xl font-black transition-all hover:bg-primary/80 hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-primary/20"
                                >
                                    Book Now
                                    <ArrowRight className="w-5 h-5" />
                                </a>
                            </div>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}
