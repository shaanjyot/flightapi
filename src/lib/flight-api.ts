export interface Airport {
    fs: string;
    name: string;
    city?: string;
    country?: string;
}

export interface FlightLeg {
    id: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    duration: number;
    carrier: string;
    segments: any[];
}

export interface Itinerary {
    id: string;
    price: number;
    currency: string;
    deepLink: string;
    legs: string[];
}

export interface FlightResponse {
    itineraries: Itinerary[];
    legs: FlightLeg[];
    places: any[];
    carriers: any[];
    agents: any[];
}

const API_BASE_URL = 'https://api.flightapi.io';
const API_KEY = process.env.NEXT_PUBLIC_FLIGHT_API_KEY || '';

export async function searchAirports(query: string): Promise<Airport[]> {
    if (!query || query.length < 2) return [];

    try {
        const response = await fetch(`${API_BASE_URL}/iata/${API_KEY}?name=${query}&type=airport`);
        const data = await response.json();
        return data.data || [];
    } catch (error) {
        console.error('Error searching airports:', error);
        return [];
    }
}

export async function searchFlightsOneWay(params: {
    from: string;
    to: string;
    date: string;
    adults: number;
    children: number;
    infants: number;
    cabin: string;
    currency: string;
}): Promise<any> {
    const { from, to, date, adults, children, infants, cabin, currency } = params;

    if (!API_KEY) {
        throw new Error('Flight API Key is missing. Please check your .env.local file.');
    }

    // Officially documented path: onewaytrip/key/from/to/date/adults/children/infants/cabin/currency
    const url = `${API_BASE_URL}/onewaytrip/${API_KEY}/${from}/${to}/${date}/${adults}/${children}/${infants}/${cabin}/${currency}`;

    console.log('SKYBOUND_URL:', url.replace(API_KEY, 'HIDDEN'));

    try {
        const response = await fetch(url);
        if (!response.ok) {
            const errorText = await response.text();
            console.error('SKYBOUND_STATUS:', response.status);
            console.error('SKYBOUND_ERROR_BODY:', errorText);
            throw new Error(`Connection Error: ${response.status}. Please verify your API key and search parameters (date must be in the future).`);
        }
        const data = await response.json();
        console.log('SKYBOUND_SUCCESS: Results received');
        return data;
    } catch (error: any) {
        console.error('SKYBOUND_CRITICAL:', error);
        throw error;
    }
}

export async function searchFlightsRoundTrip(params: {
    from: string;
    to: string;
    date1: string;
    date2: string;
    adults: number;
    children: number;
    infants: number;
    cabin: string;
    currency: string;
}): Promise<any> {
    const { from, to, date1, date2, adults, children, infants, cabin, currency } = params;

    if (!API_KEY) {
        throw new Error('Flight API Key is missing. Please check your .env.local file.');
    }

    // Officially documented path: roundtrip/key/from/to/date1/date2/adults/children/infants/cabin/currency
    const url = `${API_BASE_URL}/roundtrip/${API_KEY}/${from}/${to}/${date1}/${date2}/${adults}/${children}/${infants}/${cabin}/${currency}`;

    console.log('SKYBOUND_URL:', url.replace(API_KEY, 'HIDDEN'));

    try {
        const response = await fetch(url);
        if (!response.ok) {
            const errorText = await response.text();
            console.error('SKYBOUND_STATUS:', response.status);
            throw new Error(`Connection Error: ${response.status}. Please verify your API key and search parameters.`);
        }
        const data = await response.json();
        console.log('SKYBOUND_SUCCESS: Results received');
        return data;
    } catch (error: any) {
        console.error('SKYBOUND_CRITICAL:', error);
        throw error;
    }
}
