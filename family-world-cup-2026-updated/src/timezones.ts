function guessTz(): string {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return 'UTC'; }
}

export const TZS: [string, string][] = [
  [`Auto / This device`, guessTz()],
  ['Auckland 🇳🇿',       'Pacific/Auckland'],
  ['Sydney 🇦🇺',         'Australia/Sydney'],
  ['London 🇬🇧',         'Europe/London'],
  ['Dublin 🇮🇪',         'Europe/Dublin'],
  ['Los Angeles 🇺🇸',    'America/Los_Angeles'],
  ['New York 🇺🇸',       'America/New_York'],
  ['Toronto 🇨🇦',        'America/Toronto'],
  ['Mexico City 🇲🇽',    'America/Mexico_City'],
  ['São Paulo 🇧🇷',      'America/Sao_Paulo'],
  ['Paris 🇫🇷',          'Europe/Paris'],
  ['Dubai 🇦🇪',          'Asia/Dubai'],
  ['Singapore 🇸🇬',      'Asia/Singapore'],
  ['Tokyo 🇯🇵',          'Asia/Tokyo'],
  ['Johannesburg 🇿🇦',   'Africa/Johannesburg'],
  ['UTC',                'UTC'],
];
