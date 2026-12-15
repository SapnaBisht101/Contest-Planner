// Each platform has a short code and a name so it is never identified by color alone.
export const PLATFORMS = {
  LeetCode: { label: 'LeetCode', short: 'LC', dot: '#F97316', bg: 'rgba(249,115,22,0.12)', text: '#FDBA74', border: 'rgba(249,115,22,0.35)' },
  Codeforces: { label: 'Codeforces', short: 'CF', dot: '#3B82F6', bg: 'rgba(59,130,246,0.12)', text: '#93C5FD', border: 'rgba(59,130,246,0.35)' },
  CodeChef: { label: 'CodeChef', short: 'CC', dot: '#EF4444', bg: 'rgba(239,68,68,0.12)', text: '#FCA5A5', border: 'rgba(239,68,68,0.35)' },
  AtCoder: { label: 'AtCoder', short: 'AC', dot: '#2B4BC4', bg: 'rgba(30,58,138,0.6)', text: '#BFDBFE', border: '#3555C4' },
  Other: { label: 'Other', short: 'OT', dot: '#9CA3AF', bg: 'rgba(156,163,175,0.12)', text: '#D1D5DB', border: 'rgba(156,163,175,0.35)' },
};

export const PLATFORM_NAMES = Object.keys(PLATFORMS);

export function platformStyle(name) {
  return PLATFORMS[name] || PLATFORMS.Other;
}
