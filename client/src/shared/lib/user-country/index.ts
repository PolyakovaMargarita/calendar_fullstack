/**
 * Resolve ISO 3166-1 alpha-2 for holiday “Auto” mode.
 * 1) Browser language region (es-ES → ES, uk-UA → UA);
 * 2) IANA time zone;
 * 3) Fallback US.
 */
const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  'Africa/Cairo': 'EG',
  'Africa/Johannesburg': 'ZA',
  'Africa/Lagos': 'NG',
  'Africa/Nairobi': 'KE',
  'America/Anchorage': 'US',
  'America/Argentina/Buenos_Aires': 'AR',
  'America/Argentina/Cordoba': 'AR',
  'America/Argentina/Mendoza': 'AR',
  'America/Argentina/Salta': 'AR',
  'America/Bogota': 'CO',
  'America/Caracas': 'VE',
  'America/Chicago': 'US',
  'America/Chihuahua': 'MX',
  'America/Denver': 'US',
  'America/Edmonton': 'CA',
  'America/Godthab': 'GL',
  'America/Guatemala': 'GT',
  'America/Halifax': 'CA',
  'America/Hermosillo': 'MX',
  'America/Jamaica': 'JM',
  'America/Lima': 'PE',
  'America/Los_Angeles': 'US',
  'America/Mazatlan': 'MX',
  'America/Mexico_City': 'MX',
  'America/Montevideo': 'UY',
  'America/New_York': 'US',
  'America/Phoenix': 'US',
  'America/Regina': 'CA',
  'America/Santiago': 'CL',
  'America/Sao_Paulo': 'BR',
  'America/St_Johns': 'CA',
  'America/Tijuana': 'MX',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Winnipeg': 'CA',
  'Asia/Almaty': 'KZ',
  'Asia/Baghdad': 'IQ',
  'Asia/Bangkok': 'TH',
  'Asia/Beirut': 'LB',
  'Asia/Dhaka': 'BD',
  'Asia/Dubai': 'AE',
  'Asia/Ho_Chi_Minh': 'VN',
  'Asia/Hong_Kong': 'HK',
  'Asia/Jakarta': 'ID',
  'Asia/Jerusalem': 'IL',
  'Asia/Karachi': 'PK',
  'Asia/Kolkata': 'IN',
  'Asia/Krasnoyarsk': 'RU',
  'Asia/Kuala_Lumpur': 'MY',
  'Asia/Kuwait': 'KW',
  'Asia/Manila': 'PH',
  'Asia/Novosibirsk': 'RU',
  'Asia/Riyadh': 'SA',
  'Asia/Seoul': 'KR',
  'Asia/Shanghai': 'CN',
  'Asia/Singapore': 'SG',
  'Asia/Taipei': 'TW',
  'Asia/Tehran': 'IR',
  'Asia/Tel_Aviv': 'IL',
  'Asia/Tokyo': 'JP',
  'Asia/Yekaterinburg': 'RU',
  'Atlantic/Azores': 'PT',
  'Atlantic/Reykjavik': 'IS',
  'Australia/Adelaide': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Sydney': 'AU',
  'Europe/Amsterdam': 'NL',
  'Europe/Athens': 'GR',
  'Europe/Belgrade': 'RS',
  'Europe/Berlin': 'DE',
  'Europe/Brussels': 'BE',
  'Europe/Bucharest': 'RO',
  'Europe/Budapest': 'HU',
  'Europe/Chisinau': 'MD',
  'Europe/Copenhagen': 'DK',
  'Europe/Dublin': 'IE',
  'Europe/Helsinki': 'FI',
  'Europe/Istanbul': 'TR',
  'Europe/Kaliningrad': 'RU',
  'Europe/Kiev': 'UA',
  'Europe/Kyiv': 'UA',
  'Europe/Uzhgorod': 'UA',
  'Europe/Zaporozhye': 'UA',
  'Atlantic/Canary': 'ES',
  'Europe/Lisbon': 'PT',
  'Europe/London': 'GB',
  'Europe/Luxembourg': 'LU',
  'Europe/Madrid': 'ES',
  'Europe/Minsk': 'BY',
  'Europe/Moscow': 'RU',
  'Europe/Oslo': 'NO',
  'Europe/Paris': 'FR',
  'Europe/Prague': 'CZ',
  'Europe/Riga': 'LV',
  'Europe/Rome': 'IT',
  'Europe/Simferopol': 'UA',
  'Europe/Stockholm': 'SE',
  'Europe/Tallinn': 'EE',
  'Europe/Vienna': 'AT',
  'Europe/Vilnius': 'LT',
  'Europe/Warsaw': 'PL',
  'Europe/Zurich': 'CH',
  'Pacific/Auckland': 'NZ',
  'Pacific/Honolulu': 'US',
};

function countryFromTimeZone(): string | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!tz) return null;
    if (TIMEZONE_TO_COUNTRY[tz]) return TIMEZONE_TO_COUNTRY[tz];
    if (tz.startsWith('America/Argentina/')) return 'AR';
    return null;
  } catch {
    return null;
  }
}

function countryFromLocale(): string | null {
  try {
    const langs =
      typeof navigator !== 'undefined'
        ? [...(navigator.languages ?? []), navigator.language].filter(Boolean)
        : [];
    for (const raw of langs) {
      const parts = raw.replace(/_/g, '-').split('-');
      if (parts.length < 2) continue;
      for (let i = parts.length - 1; i >= 1; i--) {
        const seg = parts[i];
        if (seg.length !== 2 || !/^[A-Za-z]{2}$/.test(seg)) continue;
        const lower = seg.toLowerCase();
        if (
          lower === 'latn' ||
          lower === 'cyrl' ||
          lower === 'hant' ||
          lower === 'hans'
        ) {
          continue;
        }
        return seg.toUpperCase();
      }
    }
  } catch {
    /* empty */
  }
  return null;
}

/** Country code for “Auto” in the holiday country selector. */
export function getResolvedCountryCode(): string {
  return countryFromLocale() ?? countryFromTimeZone() ?? 'US';
}
