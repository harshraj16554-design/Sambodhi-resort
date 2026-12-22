import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';

export interface LatLngLiteral {
  lat: number;
  lng: number;
}

export interface AuthenticGoogleReview {
  authorName: string;
  rating: number;
  relativePublishTimeDescription: string;
  text: string;
  authorUri?: string;
}

export interface PlaceLiveInfo {
  propertyId: 'dhanbad' | 'bodhgaya';
  displayName?: string;
  formattedAddress?: string;
  location?: LatLngLiteral;
  rating?: number;
  userRatingCount?: number;
  googleMapsURI?: string;
  reviews: AuthenticGoogleReview[];
}

interface RawPlaceReview {
  text?: string | null;
  rating?: number | null;
  relativePublishTimeDescription?: string | null;
  authorAttribution?: {
    displayName?: string | null;
    uri?: string | null;
  } | null;
}

interface RawPlaceResult {
  displayName?: string | null;
  formattedAddress?: string | null;
  location?: { lat: () => number; lng: () => number } | null;
  rating?: number | null;
  userRatingCount?: number | null;
  googleMapsURI?: string | null;
  reviews?: RawPlaceReview[] | null;
}

interface ResortPlacesContextValue {
  dhanbadPlace: PlaceLiveInfo | null;
  bodhgayaPlace: PlaceLiveInfo | null;
  isLoading: boolean;
  error: string | null;
  hasApiKey: boolean;
  retryFetch: () => void;
}

const ResortPlacesContext = createContext<ResortPlacesContextValue>({
  dhanbadPlace: null,
  bodhgayaPlace: null,
  isLoading: false,
  error: null,
  hasApiKey: false,
  retryFetch: () => {},
});

export function useResortPlaces() {
  return useContext(ResortPlacesContext);
}

const PROPERTY_QUERIES: Record<'dhanbad' | 'bodhgaya', string> = {
  dhanbad: 'Sambodhi Retreat Jealgora Govindpur Dhanbad Jharkhand',
  bodhgaya: 'Sambodhi Retreat Bodhgaya Bihar',
};

function PlacesFetcher({ children }: { children: ReactNode }) {
  const placesLib = useMapsLibrary('places');
  const [dhanbadPlace, setDhanbadPlace] = useState<PlaceLiveInfo | null>(null);
  const [bodhgayaPlace, setBodhgayaPlace] = useState<PlaceLiveInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<Promise<void> | null>(null);

  const fetchPlaces = useCallback(
    async (force = false) => {
      if (!placesLib) return;
      const key = 'sambodhi-dhanbad-bodhgaya-v1';
      if (!force && lastFetchedKeyRef.current === key) return;
      if (inFlightRef.current) return inFlightRef.current;

      lastFetchedKeyRef.current = key;
      setIsLoading(true);
      setError(null);

      const run = (async () => {
        try {
          const fields = [
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'reviews',
            'googleMapsURI',
          ];

          const [dhanbadRes, bodhgayaRes] = await Promise.all([
            placesLib.Place.searchByText({
              textQuery: PROPERTY_QUERIES.dhanbad,
              fields,
              maxResultCount: 1,
              region: 'IN',
            }),
            placesLib.Place.searchByText({
              textQuery: PROPERTY_QUERIES.bodhgaya,
              fields,
              maxResultCount: 1,
              region: 'IN',
            }),
          ]);

          const mapPlace = (
            propertyId: 'dhanbad' | 'bodhgaya',
            place: RawPlaceResult | undefined
          ): PlaceLiveInfo | null => {
            if (!place) return null;
            const loc = place.location;
            const literal = loc ? { lat: loc.lat(), lng: loc.lng() } : undefined;
            const rawReviews = Array.isArray(place.reviews) ? place.reviews : [];
            const reviews: AuthenticGoogleReview[] = rawReviews
              .filter((r) => Boolean(r.text))
              .slice(0, 6)
              .map((r) => ({
                authorName: r.authorAttribution?.displayName || 'Google Guest',
                authorUri: r.authorAttribution?.uri || undefined,
                rating: r.rating ?? 5,
                relativePublishTimeDescription: r.relativePublishTimeDescription || 'Verified Google Review',
                text: r.text || '',
              }));

            return {
              propertyId,
              displayName: place.displayName || undefined,
              formattedAddress: place.formattedAddress || undefined,
              location: literal,
              rating: place.rating ?? undefined,
              userRatingCount: place.userRatingCount ?? undefined,
              googleMapsURI: place.googleMapsURI || undefined,
              reviews,
            };
          };

          setDhanbadPlace(mapPlace('dhanbad', dhanbadRes.places?.[0] as RawPlaceResult | undefined));
          setBodhgayaPlace(mapPlace('bodhgaya', bodhgayaRes.places?.[0] as RawPlaceResult | undefined));
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          if (
            msg.includes('RESOURCE_EXHAUSTED') ||
            msg.includes('429') ||
            msg.includes('OVER_QUERY_LIMIT')
          ) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          setError('Unable to retrieve live Google Places details right now.');
        } finally {
          setIsLoading(false);
          inFlightRef.current = null;
        }
      })();

      inFlightRef.current = run;
      return run;
    },
    [placesLib]
  );

  useEffect(() => {
    void fetchPlaces(false);
  }, [fetchPlaces]);

  const retryFetch = useCallback(() => {
    lastFetchedKeyRef.current = null;
    void fetchPlaces(true);
  }, [fetchPlaces]);

  return (
    <ResortPlacesContext.Provider
      value={{
        dhanbadPlace,
        bodhgayaPlace,
        isLoading,
        error,
        hasApiKey: true,
        retryFetch,
      }}
    >
      {children}
    </ResortPlacesContext.Provider>
  );
}

export function ResortPlacesProvider({ children }: { children: ReactNode }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <ResortPlacesContext.Provider
        value={{
          dhanbadPlace: null,
          bodhgayaPlace: null,
          isLoading: false,
          error: null,
          hasApiKey: false,
          retryFetch: () => {},
        }}
      >
        {children}
      </ResortPlacesContext.Provider>
    );
  }

  return (
    <APIProvider apiKey={apiKey} language="en" region="IN">
      <PlacesFetcher>{children}</PlacesFetcher>
    </APIProvider>
  );
}
