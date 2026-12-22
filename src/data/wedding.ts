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

export interface HelpContact {
  name: string;
  phoneDisplay: string;
  telHref: string;
  whatsappPhone: string;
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
    helpHeading: string;
    helpContacts: HelpContact[];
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
  rsvpSection: {
    sectionLabel: string;
    heading: string;
    subheading: string;
    submitLabel: string;
    successTitle: string;
    successBody: string;
  };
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
    title: 'Rimsha & Qaiser — Digital Wedding Invitation | Nikah & Baraat',
    description:
      'You are warmly invited to the wedding celebrations of Rimsha & Qaiser Iqbal at Usmania Restaurant & Wedding Marque, Nowshera Hakimabad — Nikah & Baraat, 4 January 2027 (1:00 PM – 4:00 PM).',
    canonicalUrl: 'https://yourbrandname.example.com/rimsha-qaiser',
    ogImage:
      'https://images.unsplash.com/photo-1630526720753-aa4e71acf67d?auto=format&fit=crop&w=1200&q=80',
  },
  couple: {
    groomFullName: 'Qaiser Iqbal',
    groomFirstName: 'Qaiser',
    brideFullName: 'Rimsha Rauf',
    brideFirstName: 'Rimsha',
    displayTitle: 'Rimsha & Qaiser',
    groomParents: 'The Groom’s Family',
    brideParents: 'The Bride’s Family',
    togetherLine: 'Together with their families',
  },
  contact: {
    whatsappNumber: '+92 306 9816934',
    helpHeading: 'For Help & Information',
    helpContacts: [
      {
        name: 'Abdullah',
        phoneDisplay: '03069816934',
        telHref: 'tel:+923069816934',
        whatsappPhone: '+92 306 9816934',
      },
      {
        name: 'Muhammad Rauf',
        phoneDisplay: '03179505977',
        telHref: 'tel:+923179505977',
        whatsappPhone: '+92 317 9505977',
      },
    ],
  },
  welcome: {
    enabled: true,
    eyebrow: 'Khush Amdeed • You Are Invited',
    subtitle: 'Join our families in celebrating a day of love, prayers & festivities',
    ctaLabel: 'Tap Seal to Open',
    hintText: 'Tap the golden wax seal to unfold your invitation',
    colors: ['#3B0F20', '#5E1B34', '#A84768', '#E6A4B4', '#FFF5F7'],
  },
  hero: {
    bismillahArabic: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
    bismillahTransliteration: 'In the name of Allah, the Most Gracious, the Most Merciful',
    weddingDateDisplay: '4 January 2027',
    weddingCityDisplay: 'Usmania Restaurant & Wedding Marque, Nowshera Hakimabad',
    backgroundImageUrl:
      'https://images.unsplash.com/photo-1630526720753-aa4e71acf67d?auto=format&fit=crop&w=1600&q=85',
    backgroundImageAlt:
      'Silhouette of bride and groom holding hands beneath a floral arch at sunset',
    rsvpButtonLabel: 'RSVP Karein',
    poeticLine:
      'Two hearts joined in faith, gratitude, and families’ prayers — join us as we begin our forever.',
    scrollCueLabel: 'Scroll to Explore Celebrations',
    countdownTargetIso: '2027-01-04T13:00:00+05:00',
    countdownHeading: 'Counting Down to the Nikah',
  },
  invitation: {
    sectionLabel: 'With Blessings & Gratitude',
    heading: 'A Cordial Invitation',
    englishMessage:
      'With hearts full of gratitude and joy, our families invite you to share in our happiness as we begin a blessed new chapter together. Your presence, prayers, and warm wishes mean the world to us across every celebration.',
    urduLine: 'آپ کی تشریف آوری اور دعاؤں کے ہم تہہ دل سے منتظر رہیں گے۔',
    parentsConnector: 'cordially request the honour of your presence at the wedding of their children',
    closingNote: 'Kindly grace our Nikah and Baraat with your love and duas.',
  },
  eventsSection: {
    sectionLabel: 'Wedding Itinerary',
    heading: 'Celebrations & Venues',
    subheading:
      'Join us for sacred vows, family warmth, and timeless hospitality at Usmania Restaurant & Wedding Marque, Nowshera Hakimabad.',
  },
  events: [
    {
      id: 'nikah',
      name: 'Nikah',
      subtitle: 'The Sacred Covenant & Dua',
      dateDisplay: '4 January 2027',
      timeDisplay: '1:00 PM – 4:00 PM',
      venue: 'Usmania Restaurant & Wedding Marque',
      city: 'Nowshera Hakimabad',
      dressCode: 'Ivory, Gold & Classic Formal',
      accent: 'gold',
      mapsUrl: 'https://maps.app.goo.gl/G7A3c7MdrBVVT96x6',
      calendarStartIso: '2027-01-04T13:00:00+05:00',
      calendarEndIso: '2027-01-04T16:00:00+05:00',
      calendarDescription:
        'Nikah ceremony of Rimsha & Qaiser Iqbal at Usmania Restaurant & Wedding Marque, Nowshera Hakimabad (1:00 PM – 4:00 PM). Please join us for prayers and celebrations.',
    },
    {
      id: 'baraat',
      name: 'Baraat',
      subtitle: 'The Grand Procession & Rukhsati',
      dateDisplay: '4 January 2027',
      timeDisplay: '1:00 PM – 4:00 PM',
      venue: 'Usmania Restaurant & Wedding Marque',
      city: 'Nowshera Hakimabad',
      dressCode: 'Deep Maroon, Crimson & Regalia',
      accent: 'maroon',
      mapsUrl: 'https://maps.app.goo.gl/G7A3c7MdrBVVT96x6',
      calendarStartIso: '2027-01-04T13:00:00+05:00',
      calendarEndIso: '2027-01-04T16:00:00+05:00',
      calendarDescription:
        'Baraat reception of Rimsha & Qaiser Iqbal at Usmania Restaurant & Wedding Marque, Nowshera Hakimabad (1:00 PM – 4:00 PM).',
    },
  ],
  rsvpSection: {
    sectionLabel: 'Confirm Your Presence',
    heading: 'RSVP Karein',
    subheading:
      'Please share your warm wishes and let our families know if you will be joining us. Submitting opens WhatsApp with your message ready to send.',
    submitLabel: 'Confirm via WhatsApp',
    successTitle: 'JazakAllah Khair — Your RSVP is Ready!',
    successBody:
      'Your RSVP details have been prepared in WhatsApp. Please tap send in WhatsApp to notify the host family directly.',
  },
  footer: {
    madeWithLoveText: 'Made with love',
    celebrationDates: '4 January 2027 • 1:00 PM – 4:00 PM • Nowshera Hakimabad',
    backToTopLabel: 'Back to Top',
  },
};
