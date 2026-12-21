// Small inline strokes keep navigation and actions available offline.
const paths: Record<string,string> = {
  plus:'M12 4v16M4 12h16',
  dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  box:'M12 2 2.8 7v10L12 22l9.2-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  arrows:'M3 7h18l-4-4M21 17H3l4 4',
  tool:'M21.4 6.5a6 6 0 0 1-7.8 7.8l-7 7a2.8 2.8 0 0 1-4-4l7-7a6 6 0 0 1 7.8-7.8l-4.1 4.1 4 4Z',
  reports:'M3 3v18h18M8 16v-5m5 5V5m5 11V8',
  layers:'m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
  clipboard:'M9 5H6q-2 0-2 2v13q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-3M9 3h6v4H9zM8 14l3 3 5-6',
  excel:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6M8 12h8v6H8zM12 12v6M8 15h8',
  database:'M3 6a9 4 0 1 0 18 0 9 4 0 1 0-18 0M3 6v12a9 4 0 1 0 18 0V6M3 12a9 4 0 1 0 18 0',
  people:'M5 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M2 21v-2q0-4 7-4t7 4v2m1-17a4 4 0 0 1 0 8m1 3q4 1 4 4v2',
  logout:'M10 3H5q-2 0-2 2v14q0 2 2 2h5m-1-9h13l-5-5m5 5-5 5',
  menu:'M3 5h18M3 12h18M3 19h18',
  search:'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0m12 5 6 6',
  help:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0m7-3a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
  refresh:'M20 10a8 8 0 0 0-14-4L3 9m0-6v6h6m-5 5a8 8 0 0 0 14 4l3-3m0 6v-6h-6',
  in:'M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
  out:'M12 15V3m-5 5 5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
  diagonal:'M5 19 19 5M7 5h12v12',
  right:'M4 12h16m-6-6 6 6-6 6',
  next:'m9 6 6 6-6 6',
  truck:'M2 17V5h13v12H8m7-9h4l3 5v4h-2m-4 0h-1M4 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0m12 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
};
export function icon(name:string) {
  return `<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
