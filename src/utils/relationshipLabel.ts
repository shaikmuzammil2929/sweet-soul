/**
 * Reusable Profile Created By relationship-mapping utility.
 * Ensures consistent normalized labels across Profile, Bio, Preview, Search, and Admin.
 */
export function normalizeRelationshipLabel(profileFor?: string): string {
  const rel = String(profileFor || 'Myself').trim();
  const key = rel.toLowerCase();
  if (key === 'myself' || key === 'for myself') return 'Myself';
  if (key === 'friend') return 'Friend';
  if (key === 'relative') return 'Relative';
  if (key === 'brother' || key === 'sister') return 'Sibling';
  if (key === 'son' || key === 'daughter' || key === 'father' || key === 'mother') return 'Parent';
  if (key === 'doctor') return 'Authorized Representative';
  return rel || 'Myself';
}

export function formatProfileCreatedBy(profileFor?: string, _gender?: string): string {
  return `Profile created by ${normalizeRelationshipLabel(profileFor)}`;
}
