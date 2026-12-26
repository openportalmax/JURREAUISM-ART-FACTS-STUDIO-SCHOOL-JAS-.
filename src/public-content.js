import { exhibition001 } from './exhibition.js';

export const enquiryTopics = Object.freeze([
  { id: 'general', label: 'General enquiry', requestType: 'question' },
  { id: 'partnership', label: 'Partnership or membership', requestType: 'project' },
  { id: 'school', label: 'School and learning', requestType: 'education' },
  { id: 'research', label: 'Research collaboration', requestType: 'research' },
  { id: 'editorial', label: 'Editorial enquiry', requestType: 'creative' },
  { id: 'acquisition', label: 'Acquisition enquiry', requestType: 'question' },
  { id: 'archive', label: 'Archive access enquiry', requestType: 'research' }
]);

// Public copy comes from the build brief, never from a workspace query.
export const publicAreas = [
  {
    id: 'institution', title: 'Institution', description: 'The mission, people and structure behind JAS.',
    heading: 'An institution for art and ideas.',
    sections: [
      ['Mission', 'Jurreauism Art-Facts Studio & School brings artistic practice, research, and education together. Its mission is to develop and preserve Jurreauism, educate artists, and share authorized work.'],
      ['Founder and history', 'MAX JURREAU is the Founder of JAS. The School and Studio are part of the same institution. Its historical record is being assembled from original works, manuscripts, and institutional sources.'],
      ['How JAS works', 'JAS GENERATION creates work. JAS OPERATION delivers institutional programmes and services. JAS INFRASTRUCTURE supports the institution with technology, records, and preservation.']
    ],
    links: [['/jurreauism', 'Explore Jurreauism'], ['/archive', 'Visit the Archive']]
  },
  {
    id: 'jurreauism', title: 'Jurreauism', description: 'The movement, its artistic questions and its vocabulary.',
    heading: 'A language for artistic inquiry.',
    sections: [
      ['The movement', 'Jurreauism connects creative practice, artistic thought, and education. Studio work and research inform each other.'],
      ['Ideas in development', 'Identity Physics, Divine Interaction, Emotional Geometry, Flux of Creation, and Canvas-Time are part of the movement’s artistic vocabulary. These are conceptual and artistic foundations.']
    ],
    links: [['/research', 'Visit the Research Centre'], ['/school', 'Discover the School']]
  },
  {
    id: 'gallery', title: 'Gallery', description: 'Discover exhibitions and approved artwork from the institution.',
    heading: 'A place to encounter art.',
    sections: [['Artwork on view', 'There are no artworks available to view in the public gallery yet. Discover the inaugural exhibition plan and its seven spaces.']],
    links: [['/exhibitions', 'Discover Exhibition 001'], ['/archive', 'About artwork provenance']]
  },
  {
    id: 'research', title: 'Research Centre', description: 'Jurreauism scholarship, references and research publications.',
    heading: 'Ideas deserve a source.',
    sections: [
      ['Research focus', 'The centre brings together Jurreauism, art history, artistic language, and cultural research. JAS distinguishes documented sources from interpretation and developing theory.'],
      ['Research library', 'No research records or publications are available for public reading yet. Researchers with access can use the private workspace to record citations and classify research notes.']
    ],
    links: [['/workspace#research', 'Sign in to Research'], ['/connect?topic=research', 'Ask about research collaboration']]
  },
  {
    id: 'school', title: 'School', description: 'Learn through studio practice, reflection and critique.',
    heading: 'A studio for learning.',
    sections: [
      ['Learning through practice', 'JAS School connects artistic instruction with creative practice, reflection, and assessment. You can ask about programmes through the enquiry form.'],
      ['Student and instructor workspace', 'Students with access can open lessons and submit saved artwork revisions. Instructors with an explicit grant can assess assigned studies and leave feedback for their students.']
    ],
    links: [['/workspace#school', 'Sign in to the School'], ['/connect?topic=school', 'Ask about the School']]
  },
  {
    id: 'publishing', title: 'Publishing House', description: 'Books, journals, exhibition catalogues and editions.',
    heading: 'Art and ideas in print.',
    sections: [
      ['Publication catalogue', 'No titles are available in the public catalogue yet. The catalogue is for approved books, journals, catalogues and digital publications.'],
      ['Editorial enquiries', 'Contact JAS about a manuscript, catalogue, or collaboration. Include a short description; keep unpublished source files in your own custody.']
    ],
    links: [['/connect?topic=editorial', 'Start an editorial enquiry'], ['/workspace#editorial', 'Sign in to the Editorial Studio'], ['/research', 'Visit the Research Centre']]
  },
  {
    id: 'exhibitions', title: 'Exhibitions', description: 'Exhibition 001, curatorial programmes and visitor information.',
    heading: 'The inaugural exhibition.',
    sections: [['Exhibition 001 · In preparation', 'Seven spaces outline the planned visitor journey. The private curatorial walkthrough is available to signed-in members for their own drafts. No opening date has been announced.']],
    rooms: exhibition001.map(room => room.title),
    links: [['/workspace#curation', 'Sign in to the curatorial walkthrough'], ['/gallery', 'Return to the Gallery']]
  },
  {
    id: 'marketplace', title: 'Marketplace', description: 'Approved artwork, editions and acquisition enquiries.',
    heading: 'From the studio to a collection.',
    sections: [
      ['Artwork and editions', 'There are no public listings, editions, or prices yet. JAS prepares artwork and provenance for authorized commercial distribution through MAX Marketplace.'],
      ['Acquisition enquiries', 'Ask about an acquisition or future availability. An enquiry does not reserve an artwork, place an order, or take a payment.']
    ],
    links: [['/connect?topic=acquisition', 'Start an acquisition enquiry'], ['/gallery', 'Explore the Gallery'], ['/commerce', 'Open the private commerce workspace']]
  },
  {
    id: 'archive', title: 'Archive', description: 'Preservation, provenance and artwork revision history.',
    heading: 'Care for the record.',
    sections: [
      ['What JAS preserves', 'The archive preserves original sources, revisions, and the history of artworks and institutional records. Provenance, rights, and an artwork’s completion are recorded separately.'],
      ['Access to records', 'Restricted files and artwork revisions are available only through the private workspace to members with access. Public records will appear here after review and approval.']
    ],
    links: [['/workspace#archive', 'Sign in to the Archive'], ['/connect?topic=archive', 'Ask about archive access']]
  },
  {
    id: 'connect', title: 'Connect with JAS', description: 'Contact, partnerships, membership and institutional enquiries.',
    heading: 'Start a conversation.',
    sections: []
  }
];
