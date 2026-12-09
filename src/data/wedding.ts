export interface WeddingEvent {
  id: 'mehndi' | 'nikah' | 'baraat' | 'walima';
  name: string;
  subtitle: string;
  dateDisplay: string;
  timeDisplay: string;
  venue: string;
  city: string;
  dressCode: string;
  accent: 'emerald' | 'maroon' | 'gold';
  mapsUrl: string;
  /**
   * Local date/time in ISO format with timezone offset (PKT is +05:00)
   * Used to generate the Google Calendar "Add to Calendar" link.
   */
  calendarStartIso: string;
  calendarEndIso: string;
  calendarDescription: string;
}

export interface StoryMilestone {
  step: string;
  title: string;
  date: string;
  description: string;
}

export interface GalleryPhoto {
  url: string;
  alt: string;
  caption: string;
}

export interface ServicePackage {
  id: string;
  name: string;
  price: string;
  popular?: boolean;
  tagline: string;
  features: string[];
  ctaLabel: string;
}

export interface WeddingConfig {
  brand: {
    name: string;
    tagline: string;
  };
  seo: {
    title: string;
    description: string;
    canonicalUrl: string;
    ogImage: string;
  };
  couple: {
    groomFullName: string;
    groomFirstName: string;
    brideFullName: string;
    brideFirstName: string;
    displayTitle: string;
    groomParents: string;
    brideParents: string;
    togetherLine: string;
  };
  contact: {
    /** Include country code, e.g. "+92 300 1234567" */
    whatsappNumber: string;
    orderInquiryPrefill: string;
    floatingCtaLabel: string;
  };
  welcome: {
    enabled: boolean;
    eyebrow: string;
    subtitle: string;
    ctaLabel: string;
    hintText: string;
    colors: string[];
  };
  hero: {
    bismillahArabic: string;
    bismillahTransliteration: string;
    weddingDateDisplay: string;
    weddingCityDisplay: string;
    backgroundImageUrl: string;
    backgroundImageAlt: string;
    rsvpButtonLabel: string;
    orderButtonLabel: string;
    poeticLine: string;
    scrollCueLabel: string;
    /** Target Nikah ISO timestamp with PKT (+05:00) offset for the live countdown */
    countdownTargetIso: string;
    countdownHeading: string;
  };
  invitation: {
    sectionLabel: string;
    heading: string;
    englishMessage: string;
    urduLine: string;
    parentsConnector: string;
    closingNote: string;
  };
  eventsSection: {
    sectionLabel: string;
    heading: string;
    subheading: string;
  };
  events: WeddingEvent[];
  storySection: {
    sectionLabel: string;
    heading: string;
    subheading: string;
  };
  story: StoryMilestone[];
  gallerySection: {
    sectionLabel: string;
    heading: string;
    subheading: string;
  };
  gallery: GalleryPhoto[];
  rsvpSection: {
    sectionLabel: string;
    heading: string;
    subheading: string;
    submitLabel: string;
    successTitle: string;
    successBody: string;
  };
  packagesSection: {
    sectionLabel: string;
    heading: string;
    subheading: string;
    note: string;
  };
  packages: ServicePackage[];
  footer: {
    madeWithLoveText: string;
    celebrationDates: string;
    backToTopLabel: string;
  };
}

/**
 * Normalize a formatted phone number (e.g. "+92 300 1234567") into digits for wa.me links.
 */
export function formatWhatsAppDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

/**
 * Build a WhatsApp click-to-chat URL with an encoded pre-filled message.
 */
export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = formatWhatsAppDigits(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Convert an ISO timestamp (e.g. "2027-02-15T19:00:00+05:00") to UTC YYYYMMDDTHHMMSSZ
 * format required by Google Calendar template URLs.
 */
function toGoogleCalendarUtc(isoString: string): string {
  const date = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

/**
 * Build a Google Calendar template URL for an event.
 */
export function buildGoogleCalendarUrl(
  event: WeddingEvent,
  coupleDisplayTitle: string
): string {
  const startUtc = toGoogleCalendarUtc(event.calendarStartIso);
  const endUtc = toGoogleCalendarUtc(event.calendarEndIso);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${coupleDisplayTitle} — ${event.name}`,
    dates: `${startUtc}/${endUtc}`,
    details: event.calendarDescription,
    location: `${event.venue}, ${event.city}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export const weddingData: WeddingConfig = {
  brand: {
    name: 'Your Brand Name',
    tagline: 'Bespoke Digital Wedding Invitations & Event Websites',
  },
  seo: {
    title: 'Ahmed & Ayesha — Digital Wedding Invitation | Mehndi, Nikah, Baraat & Walima',
    description:
      'You are warmly invited to the wedding celebrations of Ahmed Khan & Ayesha Malik in Lahore — Mehndi, Nikah, Baraat & Walima, 13–16 February 2027.',
    canonicalUrl: 'https://yourbrandname.example.com/ahmed-ayesha',
    ogImage:
      'https://images.unsplash.com/photo-1630526720753-aa4e71acf67d?auto=format&fit=crop&w=1200&q=80',
  },
  couple: {
    groomFullName: 'Ahmed Khan',
    groomFirstName: 'Ahmed',
    brideFullName: 'Ayesha Malik',
    brideFirstName: 'Ayesha',
    displayTitle: 'Ahmed & Ayesha',
    groomParents: 'Mr. & Mrs. Khan',
    brideParents: 'Mr. & Mrs. Malik',
    togetherLine: 'Together with their families',
  },
  contact: {
    whatsappNumber: '+92 300 1234567',
    orderInquiryPrefill:
      'Assalam-o-Alaikum! I saw the Ahmed & Ayesha wedding website demo from Your Brand Name and would like to order a personalized digital wedding invitation for our upcoming wedding.',
    floatingCtaLabel: 'WhatsApp Par Order Karein',
  },
  welcome: {
    enabled: true,
    eyebrow: 'Khush Amdeed • You Are Invited',
    subtitle: 'Join our families in celebrating four days of love, prayers & festivities',
    ctaLabel: 'Tap Seal to Open',
    hintText: 'Tap the golden wax seal to unfold your invitation',
    colors: ['#3B0F20', '#5E1B34', '#A84768', '#E6A4B4', '#FFF5F7'],
  },
  hero: {
    bismillahArabic: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
    bismillahTransliteration: 'In the name of Allah, the Most Gracious, the Most Merciful',
    weddingDateDisplay: '15 February 2027',
    weddingCityDisplay: 'Pearl Continental Hotel, Lahore',
    backgroundImageUrl:
      'https://images.unsplash.com/photo-1630526720753-aa4e71acf67d?auto=format&fit=crop&w=1600&q=85',
    backgroundImageAlt: 'Traditional South Asian bride and groom on their wedding day',
    rsvpButtonLabel: 'RSVP Karein',
    orderButtonLabel: 'WhatsApp Par Order Karein',
    poeticLine:
      'Two hearts joined in faith, gratitude, and families’ prayers — join us as we begin our forever.',
    scrollCueLabel: 'Scroll to Explore Celebrations',
    countdownTargetIso: '2027-02-15T19:00:00+05:00',
    countdownHeading: 'Counting Down to the Nikah',
  },
  invitation: {
    sectionLabel: 'With Blessings & Gratitude',
    heading: 'A Cordial Invitation',
    englishMessage:
      'With hearts full of gratitude and joy, our families invite you to share in our happiness as we begin a blessed new chapter together. Your presence, prayers, and warm wishes mean the world to us across every celebration.',
    urduLine: 'آپ کی تشریف آوری اور دعاؤں کے ہم تہہ دل سے منتظر رہیں گے۔',
    parentsConnector: 'cordially request the honour of your presence at the wedding of their children',
    closingNote: 'Kindly grace our Mehndi, Nikah, Baraat, and Walima with your love and duas.',
  },
  eventsSection: {
    sectionLabel: 'Wedding Itinerary',
    heading: 'Celebrations & Venues',
    subheading:
      'Four unforgettable evenings of music, sacred vows, family warmth, and timeless hospitality in Lahore.',
  },
  events: [
    {
      id: 'mehndi',
      name: 'Mehndi',
      subtitle: 'An Evening of Henna, Marigolds & Dholki',
      dateDisplay: '13 February 2027',
      timeDisplay: '7:00 PM Onwards',
      venue: 'Royal Palm Golf & Country Club',
      city: 'Lahore',
      dressCode: 'Blush Pink, Ivory & Festive Traditionals',
      accent: 'emerald',
      mapsUrl: 'https://maps.google.com/?q=Royal+Palm+Golf+and+Country+Club+Lahore',
      calendarStartIso: '2027-02-13T19:00:00+05:00',
      calendarEndIso: '2027-02-13T23:30:00+05:00',
      calendarDescription:
        'Mehndi celebration of Ahmed Khan & Ayesha Malik. Dress code: Blush Pink, Ivory & Festive Traditionals.',
    },
    {
      id: 'nikah',
      name: 'Nikah',
      subtitle: 'The Sacred Covenant & Dua',
      dateDisplay: '15 February 2027',
      timeDisplay: '7:00 PM Sharp',
      venue: 'Pearl Continental Hotel',
      city: 'Lahore',
      dressCode: 'Ivory, Gold & Classic Formal',
      accent: 'gold',
      mapsUrl: 'https://maps.google.com/?q=Pearl+Continental+Hotel+Lahore',
      calendarStartIso: '2027-02-15T19:00:00+05:00',
      calendarEndIso: '2027-02-15T22:30:00+05:00',
      calendarDescription:
        'Nikah ceremony of Ahmed Khan & Ayesha Malik at Pearl Continental Hotel, Lahore. Please join us for prayers and dinner.',
    },
    {
      id: 'baraat',
      name: 'Baraat',
      subtitle: 'The Grand Procession & Rukhsati',
      dateDisplay: '14 February 2027',
      timeDisplay: '7:00 PM Onwards',
      venue: 'Faletti’s Grand Marquee',
      city: 'Lahore',
      dressCode: 'Deep Maroon, Crimson & Regalia',
      accent: 'maroon',
      mapsUrl: 'https://maps.google.com/?q=Falettis+Hotel+Lahore',
      calendarStartIso: '2027-02-14T19:00:00+05:00',
      calendarEndIso: '2027-02-14T23:30:00+05:00',
      calendarDescription:
        'Baraat reception of Ahmed Khan & Ayesha Malik. Dinner will be served following the grand welcome.',
    },
    {
      id: 'walima',
      name: 'Walima',
      subtitle: 'A Sunnah Banquet Hosted by the Khan Family',
      dateDisplay: '16 February 2027',
      timeDisplay: '7:00 PM Onwards',
      venue: 'Nishat Hotel Grand Ballroom',
      city: 'Lahore',
      dressCode: 'Champagne, Sage & Evening Elegance',
      accent: 'emerald',
      mapsUrl: 'https://maps.google.com/?q=Nishat+Hotel+Gulberg+Lahore',
      calendarStartIso: '2027-02-16T19:00:00+05:00',
      calendarEndIso: '2027-02-16T23:00:00+05:00',
      calendarDescription:
        'Walima dinner hosted by Mr. & Mrs. Khan celebrating the marriage of Ahmed Khan & Ayesha Malik.',
    },
  ],
  storySection: {
    sectionLabel: 'Journey Together',
    heading: 'Our Story',
    subheading: 'Three quiet chapters that brought two families together into one.',
  },
  story: [
    {
      step: '01',
      title: 'First Meeting',
      date: 'Spring 2025 • Lahore',
      description:
        'An ordinary family dinner turned unforgettable over endless cups of Kashmiri chai and effortless laughter.',
    },
    {
      step: '02',
      title: 'Engagement',
      date: 'Winter 2025 • Islamabad',
      description:
        'Surrounded by elders’ duas and warm candlelight, our families exchanged rings and sealed a promise for life.',
    },
    {
      step: '03',
      title: 'The Proposal',
      date: 'Autumn 2026 • Margalla Hills',
      description:
        'Under golden sunset skies overlooking the hills, a heartfelt question was met with the happiest yes.',
    },
  ],
  gallerySection: {
    sectionLabel: 'Captured Moments',
    heading: 'Wedding Gallery',
    subheading: 'Tap any portrait or detail to view it in full screen.',
  },
  gallery: [
    {
      url: 'https://images.unsplash.com/photo-1621801306185-8c0ccf9c8eb8?auto=format&fit=crop&w=1200&q=80',
      alt: 'Couple holding hands adorned with intricate bridal mehndi patterns',
      caption: 'Intricate Mehndi & Hand in Hand',
    },
    {
      url: 'https://images.unsplash.com/photo-1683912832326-fdc7912cf195?auto=format&fit=crop&w=1200&q=80',
      alt: 'Bridal hands wearing traditional gold bangles and henna artistry',
      caption: 'Heirloom Bangles & Bridal Henna',
    },
    {
      url: 'https://images.unsplash.com/photo-1786423758236-c1a7bb5bb8c4?auto=format&fit=crop&w=1200&q=80',
      alt: 'Marigold garlands and traditional bridal floral details',
      caption: 'Marigold Glow & Floral Traditions',
    },
    {
      url: 'https://images.unsplash.com/photo-1742891603141-95b87334ce00?auto=format&fit=crop&w=1200&q=80',
      alt: 'South Asian bride in embroidered wedding attire',
      caption: 'Timeless Bridal Grace',
    },
    {
      url: 'https://images.unsplash.com/photo-1757598077205-69a927f0240f?auto=format&fit=crop&w=1200&q=80',
      alt: 'Bride in ornate traditional crimson and gold wedding ensemble',
      caption: 'Crimson, Gold & Heritage Craft',
    },
    {
      url: 'https://images.unsplash.com/photo-1689030519538-ca389eaefb09?auto=format&fit=crop&w=1200&q=80',
      alt: 'Wedding rings resting on soft rose petals',
      caption: 'Rings of Forever',
    },
  ],
  rsvpSection: {
    sectionLabel: 'Confirm Your Presence',
    heading: 'RSVP Karein',
    subheading:
      'Let our families know how many seats to reserve for you. Submitting opens WhatsApp with your response ready to send.',
    submitLabel: 'Confirm via WhatsApp',
    successTitle: 'JazakAllah Khair — Your RSVP is Ready!',
    successBody:
      'Your RSVP details have been prepared in WhatsApp. Please tap send in WhatsApp to notify the host family directly.',
  },
  packagesSection: {
    sectionLabel: 'For Couples & Wedding Planners',
    heading: 'Order Your Own Personalized Wedding Invitation',
    subheading:
      'Your names, your events, your unique design — crafted by Your Brand Name for modern Pakistani weddings.',
    note: 'Every invitation is tailored in Urdu & English and delivered ready to share on WhatsApp.',
  },
  packages: [
    {
      id: 'digital-card',
      name: 'Digital Card',
      price: 'Rs 2,999',
      popular: false,
      tagline: 'Sleek single-screen invitation card ready for WhatsApp sharing.',
      features: [
        'Custom portrait & blush-gold design',
        'Mehndi, Nikah, Baraat & Walima details',
        'Clickable Google Maps venue pin',
        'High-res PDF & mobile image formats',
        '48-hour express delivery',
      ],
      ctaLabel: 'WhatsApp Par Order Karein',
    },
    {
      id: 'wedding-website',
      name: 'Wedding Website',
      price: 'Rs 7,999',
      popular: true,
      tagline: 'Full interactive invitation experience just like this live demo.',
      features: [
        'Custom link with couple names & story',
        'Live Nikah countdown & 4 event cards',
        'Google Maps & Add to Calendar buttons',
        'WhatsApp RSVP form & photo gallery',
        'Bilingual English & Urdu invitation copy',
      ],
      ctaLabel: 'WhatsApp Par Order Karein',
    },
    {
      id: 'website-plus-video',
      name: 'Website + Video',
      price: 'Rs 14,999',
      popular: false,
      tagline: 'Complete luxury digital suite with animated invitation reel.',
      features: [
        'Everything in the Wedding Website package',
        'Custom 45s HD animated invite video',
        'Matching WhatsApp status & reel cut',
        'Custom background nasheed or music sync',
        'Priority 1-on-1 concierge revisions',
      ],
      ctaLabel: 'WhatsApp Par Order Karein',
    },
  ],
  footer: {
    madeWithLoveText: 'Made with love',
    celebrationDates: '13 – 16 February 2027 • Lahore',
    backToTopLabel: 'Back to Top',
  },
};
