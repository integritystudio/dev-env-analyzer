export interface ScrapedData {
  title: string;
  description: string;
  links: Array<{ text: string; url: string }>;
  images: Array<{ src: string; alt: string }>;
  text: string[];
  metadata: Record<string, string>;
  events: Array<EventData>;
  status: {
    success: boolean;
    statusCode?: number;
    contentLength?: number;
    contentType?: string;
    responseTime?: number;
    proxyUsed?: string;
  };
}

export interface Proxies {
  name: string;
  url: string;
  headers?: Record<string, string>;
}

export interface ScrapeOptions {
  includeText: boolean;
  includeLinks: boolean;
  includeImages: boolean;
  includeMetadata: boolean;
  includeEvents: boolean;
  maxLinks: number;
  maxImages: number;
  maxTextElements: number;
  maxEvents: number;
  timeout: number;
  retryAttempts: number;
}

export interface TabOptions {
  text: string;
  links: string;
  images: string;
  metadata: string;
  events: string;
}

export interface FetchLikeResponse {
  ok: boolean;
  status: number;
  headers: Headers;
  text: () => Promise<string>;
  json: () => Promise<unknown>;
}

export interface GCalData {
  summary: string;
  start: { date?: string; timeZone?: string };
  end: { date?: string; timeZone?: string };
  location?: string;
  description?: string;
  eventType?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
  endDate?: string;
  endTime?: string;
  location?: string;
  venue?: string;
  address?: string;
  price?: string;
  category?: string;
  organizer?: string;
  url?: string;
  imageUrl?: string;
  tags: string[];
  isRecurring?: boolean;
  recurrencePattern?: string;
  registrationUrl?: string;
  contactInfo?: string;
  capacity?: number;
  availability?: string;
  rawHtml?: string;
}

export interface EventExtractionResult {
  events: Event[];
  totalFound: number;
  extractionMethod: string;
  confidence: number;
  errors: string[];
}
