import React, { useState } from 'react';
import { Calendar, Clock, MapPin, DollarSign, ExternalLink, Tag, Users, Download, Filter } from 'lucide-react';
import { Event, EventExtractionResult } from '../types/EventTypes';

interface EventResultsProps {
  results: EventExtractionResult;
  onExport: () => void;
}

const EventResults: React.FC<EventResultsProps> = ({ results, onExport }) => {
  const [filter, setFilter] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'title' | 'category'>('date');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categories = [...new Set(results.events.map(e => e.category).filter(Boolean))]; 
  const filteredEvents = results.events
    .filter(event => {
      const matchesSearch = !filter ||
        event.title.toLowerCase().includes(filter.toLowerCase()) ||
        event.description.toLowerCase().includes(filter.toLowerCase()) ||
        event.location?.toLowerCase().includes(filter.toLowerCase());

      const matchesCategory = categoryFilter === 'all' || event.category === categoryFilter;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(a.date || '').getTime() - new Date(b.date || '').getTime();
        case 'title':
          return a.title.localeCompare(b.title);
        case 'category':
          return (a.category || '').localeCompare(b.category || '');
        default:
          return 0;
      }
    });

  const getConfidenceClass = (confidence: number) => {
    if (confidence >= 0.8) return 'event-confidence-success';
    if (confidence >= 0.6) return 'event-confidence-warning';
    return 'event-confidence-error';
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  if (results.events.length === 0) {
    return (
      <div className="border-card">
        <div className="text-center py-8">
          <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Events Found</h3>
          <p className="text-gray-600">
            No events were detected on this page. The site might not have event listings or they may be loaded dynamically.
          </p>
          {results.errors.length > 0 && (
            <div className="error-alert">
              <p className="error-title">Extraction Errors:</p>
              <ul className="error-message list-disc list-inside">
                {results.errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="border-card">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6">
        <div className="flex items-center gap-3 mb-4 lg:mb-0">
          <Calendar className="w-6 h-6 text-blue-600" />
          <div>
            <h2 className="event-title">Events Found</h2>
            <div className="event-meta">
              <span className="text-subtle">
                {results.totalFound} events • {results.extractionMethod}
              </span>
              <span className={getConfidenceClass(results.confidence)}>
                {Math.round(results.confidence * 100)}% confidence
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={onExport}
          className="export-button"
        >
          <Download className="export-button-icon" />
          Export Events
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex-1">
          <div className="form-input-container">
            <Filter className="input-icon-left" />
            <input
              type="text"
              placeholder="Search events..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 input-base"
            />
          </div>
        </div>
        <div className="flex gap-4">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="dropdown"
          >
            <option value="date">Sort by Date</option>
            <option value="title">Sort by Title</option>
            <option value="category">Sort by Category</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="dropdown"
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Events Grid */}
      <div className="card-container">
        {filteredEvents.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>

      {filteredEvents.length === 0 && (
        <div className="no-events-content">
          <p>No events match your current filters.</p>
        </div>
      )}
    </div>
  );
};

const EventCard: React.FC<{ event: Event }> = ({ event }) => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="card-box">
      {event.imageUrl && (
        <div className="aspect-video bg-gray-200 rounded-t-lg overflow-hidden">
          <img
            src={event.imageUrl}
            alt={event.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
            }}
          />
        </div>
      )}

      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h3 className="event-card-title">{event.title}</h3>
          {event.url && (
            <a
              href={event.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 ml-2 flex-shrink-0"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        {event.description && (
          <p className="event-card-description">{event.description}</p>
        )}

        <div className="section-block">
          {event.date && (
            <div className="meta-row">
              <Calendar className="meta-icon" />
              <span>{event.date}</span>
              {event.time && <span>at {event.time}</span>}
            </div>
          )}

          {event.location && (
            <div className="meta-row">
              <MapPin className="meta-icon" />
              <span className="meta-text">{event.location}</span>
            </div>
          )}

          {event.price && (
            <div className="meta-row">
              <DollarSign className="meta-icon" />
              <span>{event.price}</span>
            </div>
          )}

          {event.category && (
            <div className="meta-row">
              <Tag className="meta-icon" />
              <span className="tag-blue">{event.category}</span>
            </div>
          )}
        </div>

        {event.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {event.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="tag-gray"
              >
                {tag}
              </span>
            ))}
            {event.tags.length > 3 && (
              <span className="tag-gray">
                +{event.tags.length - 3} more
              </span>
            )}
          </div>
        )}

        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          {showDetails ? 'Hide Details' : 'Show Details'}
        </button>

        {showDetails && (
          <div className="mt-4 pt-4 border-t border-gray-200 space-y-2 text-sm">
            {event.venue && (
              <div><strong>Venue:</strong> {event.venue}</div>
            )}
            {event.organizer && (
              <div><strong>Organizer:</strong> {event.organizer}</div>
            )}
            {event.endDate && (
              <div><strong>End Date:</strong> {event.endDate} {event.endTime && `at ${event.endTime}`}</div>
            )}
            {event.registrationUrl && (
              <div>
                <strong>Registration:</strong>{' '}
                <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer" className="link-primary">
                  Register Here
                </a>
              </div>
            )}
            {event.contactInfo && (
              <div><strong>Contact:</strong> {event.contactInfo}</div>
            )}
            {event.isRecurring && (
              <div className="recurring-event">
                <Clock className="w-3 h-3" />
                <span>Recurring Event</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventResults;

