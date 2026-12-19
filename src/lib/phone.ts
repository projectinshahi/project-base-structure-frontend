/**
 * International phone numbers in E.164 ("+14155550123") without a library: country calling codes
 * plus a length check. Good for collecting numbers; the backend (or an SMS provider) remains the
 * place for carrier-level validation.
 */

const DIAL_CODES =
  'AF93 AL355 DZ213 AS1 AD376 AO244 AI1 AG1 AR54 AM374 AW297 AU61 AT43 AZ994 BS1 BH973 BD880 BB1 BY375 BE32 BZ501 BJ229 BM1 BT975 BO591 BA387 BW267 BR55 BN673 BG359 BF226 BI257 KH855 CM237 CA1 CV238 KY1 CF236 TD235 CL56 CN86 CO57 KM269 CG242 CD243 CK682 CR506 CI225 HR385 CU53 CW599 CY357 CZ420 DK45 DJ253 DM1 DO1 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FJ679 FI358 FR33 GF594 PF689 GA241 GM220 GE995 DE49 GH233 GI350 GR30 GL299 GD1 GP590 GU1 GT502 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IL972 IT39 JM1 JP81 JO962 KZ7 KE254 KI686 XK383 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MQ596 MR222 MU230 YT262 MX52 FM691 MD373 MC377 MN976 ME382 MS1 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NC687 NZ64 NI505 NE227 NG234 KP850 MK389 MP1 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1 QA974 RE262 RO40 RU7 RW250 KN1 LC1 VC1 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SX1 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TO676 TT1 TN216 TR90 TM993 TC1 TV688 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA39 VE58 VN84 VG1 VI1 YE967 ZM260 ZW263';

/** Which country a shared calling code means when only the number is known. */
const PRIMARY: Record<string, string> = { '1': 'US', '7': 'RU', '39': 'IT', '262': 'RE' };

/** Countries whose national numbers keep their leading 0 in international form. */
const KEEPS_LEADING_ZERO = new Set(['IT', 'SM', 'VA']);

/** Country + national number as typed → E.164 ("" when empty). */
export function toE164(country: Pick<Country, 'code' | 'dial'>, national: string): string {
  const digits = national.replace(/\D/g, '');
  const significant = KEEPS_LEADING_ZERO.has(country.code) ? digits : digits.replace(/^0+/, '');
  return significant ? `+${country.dial}${significant}` : '';
}

export interface Country {
  /** ISO 3166-1 alpha-2, e.g. "DE". */
  code: string;
  /** Calling code without "+", e.g. "49". */
  dial: string;
  name: string;
  flag: string;
}

const flag = (code: string) =>
  String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0)));

let cache: { locale: string; list: Country[] } | undefined;

/** All countries, named in `locale` (Intl.DisplayNames), sorted by name. */
export function getCountries(locale = 'en'): Country[] {
  if (cache?.locale === locale) return cache.list;
  const names = new Intl.DisplayNames([locale], { type: 'region' });
  const list = DIAL_CODES.split(' ')
    .map((entry) => {
      const code = entry.slice(0, 2);
      return { code, dial: entry.slice(2), name: names.of(code) ?? code, flag: flag(code) };
    })
    .sort((a, b) => a.name.localeCompare(b.name, locale));
  cache = { locale, list };
  return list;
}

/** "+49 30 1234567" → "+49301234567"; "" stays "". */
export const normalizePhone = (value: string) => {
  const digits = value.replace(/\D/g, '');
  return digits ? `+${digits}` : '';
};

/** E.164: "+", a calling code that doesn't start with 0, 8 to 15 digits in total. */
export const isE164 = (value: string) => /^\+[1-9]\d{7,14}$/.test(value);

/** Splits an E.164 number into its country and national part (longest calling code wins). */
export function parsePhone(value: string, countries = getCountries()) {
  const digits = normalizePhone(value).slice(1);
  let match: Country | undefined;
  for (const country of countries) {
    if (!digits.startsWith(country.dial)) continue;
    const better =
      !match ||
      country.dial.length > match.dial.length ||
      (country.dial === match.dial && PRIMARY[country.dial] === country.code);
    if (better) match = country;
  }
  return { country: match, national: match ? digits.slice(match.dial.length) : digits };
}
