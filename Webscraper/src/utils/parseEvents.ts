import {Event, EventExtractionResult} from '../types/index.ts';

export class EventExtractor {
  private static readonly EVENT_SELECTORS = [
    // Common event container selectors
    '.event', '.event-item', '.event-card', '.event-listing',
    '.calendar-event', '.schedule-item', '.program-item',
    '.show', '.performance', '.concert', '.workshop',
    '.class', '.session', '.meeting', '.conference',
    '[itemtype*="Event"]', '[data-event]', '[data-type="event"]',
    // Semantic HTML
    'article[class*="event"]', 'section[class*="event"]',
    'div[class*="event"]', 'li[class*="event"]',
    // Dance/performance specific
    '.performance', '.show-listing', '.class-listing',
    '.workshop', '.masterclass', '.audition'
  ];

  private static readonly DATE_PATTERNS = [
    // Various date formats
    /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4}\b/gi,
    /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g,
    /\b\d{1,2}-\d{1,2}-\d{2,4}\b/g,
    /\b\d{4}-\d{1,2}-\d{1,2}\b/g,
    /\b(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?\b/gi,
    /\b(?:Today|Tomorrow|This\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday))\b/gi
  ];

  private static readonly TIME_PATTERNS = [
    /\b\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)\b/g,
    /\b\d{1,2}:\d{2}\b/g,
    /\b\d{1,2}\s*(?:AM|PM|am|pm)\b/g
  ];

  private static readonly PRICE_PATTERNS = [
    /\$\d+(?:\.\d{2})?/g,
    /\b(?:Free|FREE|Donation|DONATION)\b/g,
    /\b\d+\s*(?:dollars?|USD)\b/gi
  ];

// Extract events from HTML
static extractEvents(doc: Document, baseUrl: string): EventExtractionResult {
  const events: Event[] = [];
  const errors: string[] = [];
  let extractionMethod = 'generic';
  let confidence = 0.5;

    try {
      // Try structured data first (JSON-LD, Microdata)
      const structuredEvents = this.extractStructuredEvents(doc);
      if (structuredEvents.length > 0) {
        events.push(...structuredEvents);
        extractionMethod = 'structured-data';
        confidence = 0.9;
      }

      // Try calendar/event-specific extraction
      const calendarEvents = this.extractCalendarEvents(doc, baseUrl);
      if (calendarEvents.length > 0) {
        events.push(...calendarEvents);
        if (extractionMethod === 'generic') {
          extractionMethod = 'calendar-specific';
          confidence = 0.8;
        }
      }
      // Generic event extraction
      const genericEvents = this.extractGenericEvents(doc, baseUrl);
      events.push(...genericEvents);

      // Remove duplicates
      const uniqueEvents = this.removeDuplicateEvents(events);

      return {
        events: uniqueEvents,
        totalFound: uniqueEvents.length,
        extractionMethod,
        confidence,
        errors
      };
    } catch (error) {
      errors.push(`Event extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return {
        events: [],
        totalFound: 0,
        extractionMethod: 'failed',
        confidence: 0,
        errors
      };
    }
  }

  private static extractStructuredEvents(doc: Document): Event[] {
    const events: Event[] = [];

    // JSON-LD structured data
    const jsonLdScripts = doc.querySelectorAll('script[type="application/ld+json"]');
    jsonLdScripts.forEach(script => {
      try {
        const data = JSON.parse(script.textContent || '');
        const eventData = Array.isArray(data) ? data : [data];

        eventData.forEach(item => {
          if (item['@type'] === 'Event' || item.type === 'Event') {
            events.push(this.parseStructuredEvent(item));
          }
        });
      } catch (error) {
        console.warn('Failed to parse JSON-LD:', error);
      }
    });

    // Microdata
    const microdataEvents = doc.querySelectorAll('[itemtype*="Event"]');
    microdataEvents.forEach(element => {
      events.push(this.parseMicrodataEvent(element));
    });

    return events;
  }

  private static extractCalendarEvents(doc: Document, baseUrl: string): Event[] {
    const events: Event[] = [];

    // Look for calendar-specific patterns
    const calendarSelectors = [
      '.fc-event', '.calendar-event', '.event-calendar-item',
      '.tribe-events-list-event', '.eo-event', '.ai1ec-event'
    ];

    calendarSelectors.forEach(selector => {
      const elements = doc.querySelectorAll(selector);
      elements.forEach(element => {
        const event = this.parseCalendarEvent(element, baseUrl);
        if (event) events.push(event);
      });
    });

    return events;
  }

  private static extractGenericEvents(doc: Document, baseUrl: string): Event[] {
    const events: Event[] = [];

    this.EVENT_SELECTORS.forEach(selector => {
      try {
        const elements = doc.querySelectorAll(selector);
        elements.forEach(element => {
          const event = this.parseGenericEvent(element, baseUrl);
          if (event && this.isValidEvent(event)) {
            events.push(event);
          }
        });
      } catch (error) {
        console.warn(`Failed to process selector ${selector}:`, error);
      }
    });

    return events;
  }

  private static parseStructuredEvent(data: any): Event {
    return {
      id: this.generateEventId(data.name || data.title || 'event'),
      title: data.name || data.title || 'Untitled Event',
      description: data.description || '',
      date: this.parseDate(data.startDate || data.date) || '',
      time: this.parseTime(data.startDate) || undefined,
      endDate: this.parseDate(data.endDate) || undefined,
      endTime: this.parseTime(data.endDate) || undefined,
      location: data.location?.name || data.location || undefined,
      venue: data.location?.name || undefined,
      address: data.location?.address || undefined,
      price: this.parsePrice(data.offers?.price || data.price) || undefined,
      category: data.category || undefined,
      organizer: data.organizer?.name || data.organizer || undefined,
      url: data.url || undefined,
      imageUrl: data.image?.url || data.image || undefined,
      tags: this.extractTags(data),
      isRecurring: !!data.eventSchedule,
      registrationUrl: data.offers?.url || undefined,
      rawHtml: undefined
    };
  }

  private static parseMicrodataEvent(element: Element): Event {
    const getItemprop = (prop: string) => {
      const el = element.querySelector(`[itemprop="${prop}"]`);
      return el?.textContent?.trim() || el?.getAttribute('content') || '';
    };

    return {
      id: this.generateEventId(getItemprop('name') || 'event'),
      title: getItemprop('name') || 'Untitled Event',
      description: getItemprop('description') || '',
      date: this.parseDate(getItemprop('startDate')) || '',
      time: this.parseTime(getItemprop('startDate')) || undefined,
      endDate: this.parseDate(getItemprop('endDate')) || undefined,
      endTime: this.parseTime(getItemprop('endDate')) || undefined,
      location: getItemprop('location') || undefined,
      venue: getItemprop('location') || undefined,
      price: this.parsePrice(getItemprop('price')) || undefined,
      url: element.querySelector('a')?.href || undefined,
      imageUrl: element.querySelector('img')?.src || undefined,
      tags: this.extractTagsFromElement(element),
      rawHtml: element.outerHTML
    };
  }

  private static parseCalendarEvent(element: Element, baseUrl: string): Event | null {
    const title = this.extractTitle(element);
    if (!title) return null;

    const textContent = element.textContent || '';

    return {
      id: this.generateEventId(title),
      title,
      description: this.extractDescription(element),
      date: this.extractDate(textContent) || '',
      time: this.extractTime(textContent) || undefined,
      location: this.extractLocation(element),
      venue: this.extractVenue(element),
      price: this.extractPrice(textContent) || undefined,
      url: this.extractUrl(element, baseUrl) || undefined,
      imageUrl: this.extractImage(element, baseUrl) || undefined,
      tags: this.extractTagsFromElement(element),
      rawHtml: element.outerHTML
    };
  }

  private static parseGenericEvent(element: Element, baseUrl: string): Event | null {
    const title = this.extractTitle(element);
    if (!title) return null;

    const textContent = element.textContent || '';
    const hasDateIndicators = this.DATE_PATTERNS.some(pattern => pattern.test(textContent));

    // Skip if no date indicators found
    if (!hasDateIndicators) return null;

    return {
      id: this.generateEventId(title),
      title,
      description: this.extractDescription(element),
      date: this.extractDate(textContent) || '',
      time: this.extractTime(textContent) || undefined,
      location: this.extractLocation(element),
      venue: this.extractVenue(element),
      price: this.extractPrice(textContent) || undefined,
      category: this.extractCategory(element),
      url: this.extractUrl(element, baseUrl) || undefined,
      imageUrl: this.extractImage(element, baseUrl) || undefined,
      tags: this.extractTagsFromElement(element),
      rawHtml: element.outerHTML
    };
  }

  private static extractTitle(element: Element): string {
    const titleSelectors = [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      '.title', '.event-title', '.name', '.event-name',
      '.headline', '.summary', '[data-title]',
      'a[title]', '.performance-title', '.show-title'
    ];

    for (const selector of titleSelectors) {
      const titleEl = element.querySelector(selector);
      if (titleEl) {
        const title = (titleEl.textContent || titleEl.getAttribute('title') || '').trim();
        if (title && title.length > 2 && title.length < 200) {
          return title;
        }
      }
    }

    // Fallback to element's direct text if it's short enough
    const directText = element.textContent?.trim() || '';
    if (directText.length > 2 && directText.length < 100) {
      return directText.split('\n')[0].trim();
    }

    return '';
  }

  private static extractDescription(element: Element): string {
    const descSelectors = [
      '.description', '.event-description', '.summary',
      '.excerpt', '.content', '.details', 'p'
    ];

    for (const selector of descSelectors) {
      const descEl = element.querySelector(selector);
      if (descEl) {
        const desc = descEl.textContent?.trim() || '';
        if (desc && desc.length > 10) {
          return desc.substring(0, 500);
        }
      }
    }

    return '';
  }

  private static extractDate(text: string): string | null {
    for (const pattern of this.DATE_PATTERNS) {
      const match = text.match(pattern);
      if (match) {
        return match[0];
      }
    }
    return null;
  }

  private static extractTime(text: string): string | null {
    for (const pattern of this.TIME_PATTERNS) {
      const match = text.match(pattern);
      if (match) {
        return match[0];
      }
    }
    return null;
  }

  private static extractPrice(text: string): string | null {
    for (const pattern of this.PRICE_PATTERNS) {
      const match = text.match(pattern);
      if (match) {
        return match[0];
      }
    }
    return null;
  }

  private static extractLocation(element: Element): string | undefined {
    const locationSelectors = [
      '.location', '.venue', '.address', '.place',
      '[data-location]', '[data-venue]'
    ];

    for (const selector of locationSelectors) {
      const locationEl = element.querySelector(selector);
      if (locationEl) {
        const location = locationEl.textContent?.trim();
        if (location && location.length > 2) {
          return location;
        }
      }
    }

    return undefined;
  }

  private static extractVenue(element: Element): string | undefined {
    const venueSelectors = [
      '.venue', '.venue-name', '.location-name',
      '[data-venue]', '[itemprop="location"]'
    ];

    for (const selector of venueSelectors) {
      const venueEl = element.querySelector(selector);
      if (venueEl) {
        const venue = venueEl.textContent?.trim();
        if (venue && venue.length > 2) {
          return venue;
        }
      }
    }

    return undefined;
  }

  private static extractCategory(element: Element): string | undefined {
    const categorySelectors = [
      '.category', '.type', '.genre', '.tag',
      '[data-category]', '[data-type]'
    ];

    for (const selector of categorySelectors) {
      const categoryEl = element.querySelector(selector);
      if (categoryEl) {
        const category = categoryEl.textContent?.trim();
        if (category && category.length > 1) {
          return category;
        }
      }
    }

    // Check class names for category hints
    const classList = Array.from(element.classList);
    const categoryKeywords = ['dance', 'music', 'theater', 'workshop', 'class', 'performance', 'public lecture', 'keynote', 'hackathon', 'meetup'];

    for (const keyword of categoryKeywords) {
      const found = classList.find(cls => cls.toLowerCase().includes(keyword));
      if (found) {
        return keyword.charAt(0).toUpperCase() + keyword.slice(1);
      }
    }

    return undefined;
  }

  private static extractUrl(element: Element, baseUrl: string): string | undefined {
    const link = element.querySelector('a[href]') || (element.tagName === 'A' ? element : null);
    if (link) {
      const href = (link as HTMLAnchorElement).href;
      if (href && !href.startsWith('javascript:') && !href.startsWith('#')) {
        try {
          return new URL(href, baseUrl).href;
        } catch {
          return href;
        }
      }
    }
    return undefined;
  }

  private static extractImage(element: Element, baseUrl: string): string | undefined {
    const img = element.querySelector('img[src]');
    if (img) {
      const src = (img as HTMLImageElement).src;
      if (src && !src.startsWith('data:')) {
        try {
          return new URL(src, baseUrl).href;
        } catch {
          return src;
        }
      }
    }
    return undefined;
  }

  private static extractTagsFromElement(element: Element): string[] {
    const tags: string[] = [];

    // Extract from class names
    const classList = Array.from(element.classList);
    classList.forEach(cls => {
      if (cls.includes('tag-') || cls.includes('category-')) {
        tags.push(cls.replace(/^(tag-|category-)/, '').replace(/-/g, ' '));
      }
    });

    // Extract from data attributes
    const dataCategory = element.getAttribute('data-category');
    if (dataCategory) tags.push(dataCategory);

    const dataTags = element.getAttribute('data-tags');
    if (dataTags) tags.push(...dataTags.split(',').map(t => t.trim()));

    return [...new Set(tags)];
  }

  private static extractTags(data: any): string[] {
    const tags: string[] = [];

    if (data.keywords) {
      if (Array.isArray(data.keywords)) {
        tags.push(...data.keywords);
      } else if (typeof data.keywords === 'string') {
        tags.push(...data.keywords.split(',').map((t: string) => t.trim()));
      }
    }

    if (data.genre) tags.push(data.genre);
    if (data.category) tags.push(data.category);

    return tags;
  }

  private static parseDate(dateStr: string): string | null {
    if (!dateStr) return null;

    try {
      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
      }
    } catch {
      // Fallback to original string if parsing fails
      return dateStr;
    }

    return null;
  }

  private static parseTime(dateStr: string): string | null {
    if (!dateStr) return null;

    try {
      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) {
        return date.toTimeString().split(' ')[0].substring(0, 5);
      }
    } catch {
      // Try to extract time from string
      const timeMatch = dateStr.match(/\d{1,2}:\d{2}(?:\s*[AP]M)?/i);
      return timeMatch ? timeMatch[0] : null;
    }

    return null;
  }

  private static parsePrice(priceStr: any): string | null {
    if (!priceStr) return null;

    if (typeof priceStr === 'number') {
      return `$${priceStr.toFixed(2)}`;
    }

    if (typeof priceStr === 'string') {
      const priceMatch = priceStr.match(/\$?\d+(?:\.\d{2})?/);
      return priceMatch ? priceMatch[0] : priceStr;
    }

    return null;
  }

  private static isValidEvent(event: Event): boolean {
    return !!(event.title && event.title.length > 2 && (event.date || event.time));
  }

  private static removeDuplicateEvents(events: Event[]): Event[] {
    const seen = new Set<string>();
    return events.filter(event => {
      const key = `${event.title}-${event.date}-${event.time}`.toLowerCase();
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  private static generateEventId(title: string): string {
    return `event-${title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')}-${Date.now()}`;
  }
}

