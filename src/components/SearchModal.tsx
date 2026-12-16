import React, { useEffect, useRef, useState } from 'react';
import {
  Search,
  MapPin,
  X,
  Star,
  Trash2,
  Loader2,
  Navigation,
} from 'lucide-react';
import type { GeoLocation } from '../types/weather';
import { POPULAR_CITIES, searchCities } from '../services/weatherApi';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLocation: (loc: GeoLocation) => void;
  onUseCurrentLocation: () => void;
  isLocating: boolean;
  savedLocations: GeoLocation[];
  onToggleSaveLocation: (loc: GeoLocation) => void;
  activeLocationId: string;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectLocation,
  onUseCurrentLocation,
  isLocating,
  savedLocations,
  onToggleSaveLocation,
  activeLocationId,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    } else {
      setQuery('');
      setResults([]);
      setError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const hits = await searchCities(trimmed, controller.signal);
        setResults(hits);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          setError('Could not search cities. Check your connection.');
        }
      } finally {
        setLoading(false);
      }
    }, 260);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  if (!isOpen) return null;

  const isSaved = (id: string) => savedLocations.some((s) => s.id === id);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Search locations">
      <div className="modal-panel glass-card">
        <div className="modal-header">
          <h2>Manage Locations</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close search"
          >
            <X size={20} />
          </button>
        </div>

        <div className="search-input-wrap">
          <Search size={18} className="search-input-icon" />
          <input
            ref={inputRef}
            id="city-search"
            name="city-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any city, town, or zip..."
            className="search-input"
          />
          {loading && <Loader2 size={16} className="spin search-spinner" />}
        </div>

        <button
          type="button"
          className="gps-action-btn"
          onClick={() => {
            onUseCurrentLocation();
            onClose();
          }}
          disabled={isLocating}
        >
          {isLocating ? <Loader2 size={17} className="spin" /> : <Navigation size={17} />}
          <span>Use Current GPS Location</span>
        </button>

        {error && <p className="search-error">{error}</p>}

        <div className="modal-scroll-area">
          {query.trim().length >= 2 ? (
            <div className="location-section">
              <div className="section-label">Search Results</div>
              {results.length === 0 && !loading && !error && (
                <p className="empty-hint">No matching cities found for &ldquo;{query}&rdquo;.</p>
              )}
              {results.map((loc) => (
                <div key={loc.id} className="location-row">
                  <button
                    type="button"
                    className="location-select-btn"
                    onClick={() => {
                      onSelectLocation(loc);
                      onClose();
                    }}
                  >
                    <MapPin size={16} />
                    <div>
                      <div className="loc-name">{loc.name}</div>
                      <div className="loc-sub">
                        {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    className={`icon-btn ${isSaved(loc.id) ? 'star-active' : ''}`}
                    onClick={() => onToggleSaveLocation(loc)}
                    aria-label={isSaved(loc.id) ? 'Remove from saved' : 'Save location'}
                  >
                    <Star size={17} fill={isSaved(loc.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <>
              {savedLocations.length > 0 && (
                <div className="location-section">
                  <div className="section-label">Saved Cities</div>
                  {savedLocations.map((loc) => (
                    <div
                      key={loc.id}
                      className={`location-row ${loc.id === activeLocationId ? 'location-row-active' : ''}`}
                    >
                      <button
                        type="button"
                        className="location-select-btn"
                        onClick={() => {
                          onSelectLocation(loc);
                          onClose();
                        }}
                      >
                        <MapPin size={16} />
                        <div>
                          <div className="loc-name">{loc.name}</div>
                          <div className="loc-sub">
                            {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => onToggleSaveLocation(loc)}
                        aria-label={`Remove ${loc.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="location-section">
                <div className="section-label">Popular Cities</div>
                <div className="popular-chips">
                  {POPULAR_CITIES.map((city) => (
                    <button
                      key={city.id}
                      type="button"
                      className="popular-chip"
                      onClick={() => {
                        onSelectLocation(city);
                        onClose();
                      }}
                    >
                      {city.name}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
