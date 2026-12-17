/** The topics of the articles page; 'story' holds the chain stories the player saved. */
export type ArticleTopic = 'explain' | 'types' | 'creative' | 'story';

export const TOPICS: { id: ArticleTopic; label: string; short: string; lead: string }[] = [
  { id: 'explain', label: 'הסבר', short: 'הסבר', lead: 'למה חיבור בין שתי תמונות הוא אימון למחשבה.' },
  { id: 'types', label: 'סוגי קשרים', short: 'סוגים', lead: 'הדרגות והמשפחות שבהן שני דברים נקשרים.' },
  { id: 'creative', label: 'קשרים יצירתיים', short: 'יצירתיים', lead: 'הגשר הנסתר, והסוד שמתגלה.' },
  { id: 'story', label: 'הסיפורים שלי', short: 'שלי', lead: 'סיפורי השרשרת ששמרתם, כל אחד גיליון A4 להורדה.' },
];

