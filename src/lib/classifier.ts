import type { ComplaintCategory } from './database.types';

const categoryKeywords: Record<ComplaintCategory, string[]> = {
  pothole: ['pothole', 'road', 'crack', 'pavement', 'asphalt', 'street damage', 'hole in road', 'bump'],
  streetlight: ['streetlight', 'street light', 'lamp', 'lighting', 'dark', 'light out', 'bulb', 'illumination'],
  garbage: ['garbage', 'trash', 'waste', 'litter', 'rubbish', 'dump', 'bin', 'collection', 'sanitation'],
  drainage: ['drainage', 'drain', 'water', 'flood', 'sewer', 'overflow', 'clogged', 'blocked', 'puddle'],
  other: []
};

export function classifyComplaint(description: string): ComplaintCategory {
  const lowerDesc = description.toLowerCase();

  const scores: Record<ComplaintCategory, number> = {
    pothole: 0,
    streetlight: 0,
    garbage: 0,
    drainage: 0,
    other: 0
  };

  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    for (const keyword of keywords) {
      if (lowerDesc.includes(keyword)) {
        scores[category as ComplaintCategory] += 1;
      }
    }
  }

  const maxScore = Math.max(...Object.values(scores));
  if (maxScore === 0) return 'other';

  const topCategory = Object.entries(scores).find(([_, score]) => score === maxScore);
  return (topCategory?.[0] as ComplaintCategory) || 'other';
}
