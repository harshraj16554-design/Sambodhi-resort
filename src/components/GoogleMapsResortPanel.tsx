import { useEffect, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiIsLoaded,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, RefreshCw } from 'lucide-react';
import { DESTINATIONS } from '../data/resortData';
import { useResortPlaces } from './ResortPlacesContext';

interface GoogleMapsResortPanelProps {
  initialProperty?: 'dhanbad' | 'bodhgaya';
}

interface LatLngLiteral {
  lat: number;
  lng: number;
}

function MapViewportSync({ center }: { center: LatLngLiteral | undefined }) {
  const map = useMap();
  useEffect(() => {
    if (map && center) {
      map.panTo(center);
      map.setZoom(14);
    }
  }, [map, center]);
  return null;
}

export function GoogleMapsResortPanel({ initialProperty = 'dhanbad' }: GoogleMapsResortPanelProps) {
  const [selectedProperty, setSelectedProperty] = useState<'dhanbad' | 'bodhgaya'>(initialProperty);
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();
  const { dhanbadPlace, bodhgayaPlace, hasApiKey, isLoading, error, retryFetch } = useResortPlaces();
  const isLoaded = useApiIsLoaded();
  const loadingStatus = useApiLoadingStatus();

  const activeDest = DESTINATIONS[selectedProperty];
  const activePlace = selectedProperty === 'dhanbad' ? dhanbadPlace : bodhgayaPlace;
  const activeLocation = activePlace?.location;

  const fallbackMapsUrl =
    activePlace?.googleMapsURI ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeDest.address)}`;

  const mapFailed =
    !hasApiKey ||
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE;

  return (
    <div className="bg-white border border-[#292B26]/10 overflow-hidden">
      {/* Top Property Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 bg-[#172C24] text-[#F4F0E7]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedProperty('dhanbad');
              setInfoOpen(true);
            }}
            className={`px-3.5 py-1.5 text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer ${
              selectedProperty === 'dhanbad'
                ? 'bg-[#C5A46D] text-[#172C24] font-semibold'
                : 'text-[#E7DFD0] hover:text-[#C5A46D]'
            }`}
          >
            Dhanbad (Flagship)
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedProperty('bodhgaya');
              setInfoOpen(true);
            }}
            className={`px-3.5 py-1.5 text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer ${
              selectedProperty === 'bodhgaya'
                ? 'bg-[#C5A46D] text-[#172C24] font-semibold'
                : 'text-[#E7DFD0] hover:text-[#C5A46D]'
            }`}
          >
            Bodhgaya
          </button>
        </div>

        <a
          href={fallbackMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#C5A46D] hover:text-[#F4F0E7] transition-colors"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Explicit sized map container (CF2) */}
      <div className="relative w-full h-[400px] lg:h-[460px] bg-[#E7DFD0]">
        {mapFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#F4F0E7]">
            <MapPin className="w-8 h-8 text-[#C5A46D] mb-3" strokeWidth={1.5} />
            <h3 className="font-editorial text-2xl text-[#172C24] mb-2">{activeDest.name}</h3>
            <p className="text-sm text-[#344536] max-w-md mb-5">{activeDest.address}</p>
            <a
              href={fallbackMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium tracking-[0.15em] uppercase bg-[#172C24] text-[#F4F0E7] hover:bg-[#344536] transition-colors"
            >
              <span>Get Directions on Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : !isLoaded || isLoading || !activeLocation ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#F4F0E7]">
            {error ? (
              <>
                <p className="text-sm text-[#292B26] mb-4">{error}</p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={retryFetch}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.14em] bg-[#172C24] text-[#F4F0E7] cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry Map</span>
                  </button>
                  <a
                    href={fallbackMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.14em] border border-[#172C24] text-[#172C24]"
                  >
                    <span>Open Directions</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </>
            ) : (
              <p className="text-xs uppercase tracking-[0.2em] text-[#344536]">
                Loading Interactive Google Map...
              </p>
            )}
          </div>
        ) : (
          <GoogleMap
            defaultCenter={activeLocation}
            defaultZoom={14}
            mapId="DEMO_MAP_ID"
            gestureHandling="cooperative"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            <MapViewportSync center={activeLocation} />
            <AdvancedMarker
              ref={markerRef}
              position={activeLocation}
              title={activePlace?.displayName || activeDest.name}
              onClick={() => setInfoOpen(true)}
            >
              <Pin background="#172C24" borderColor="#C5A46D" glyphColor="#C5A46D" />
            </AdvancedMarker>
            {infoOpen && marker && (
              <InfoWindow anchor={marker} onCloseClick={() => setInfoOpen(false)} maxWidth={280}>
                <div className="p-1 text-[#292B26] font-sans">
                  <p className="font-semibold text-sm text-[#172C24]">
                    {activePlace?.displayName || activeDest.name}
                  </p>
                  <p className="text-xs text-[#344536] mt-1">
                    {activePlace?.formattedAddress || activeDest.address}
                  </p>
                  {typeof activePlace?.rating === 'number' && (
                    <p className="text-xs text-[#172C24] font-medium mt-1.5 tabular-nums">
                      Google Rating: {activePlace.rating.toFixed(1)} / 5
                      {activePlace.userRatingCount ? ` (${activePlace.userRatingCount} reviews)` : ''}
                    </p>
                  )}
                  <a
                    href={fallbackMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#172C24] underline mt-2"
                  >
                    <span>View in Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        )}
      </div>
    </div>
  );
}
