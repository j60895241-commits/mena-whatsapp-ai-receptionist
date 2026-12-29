/**
 * 迪拜高客单商家（房产中介 / 医美牙科诊所 / 豪车租赁）公开商务邮箱与 WhatsApp 信号自动提取器
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

const DEMO_URL = 'https://j60895241-commits.github.io/mena-whatsapp-ai-receptionist/';
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,12}/g;
const BAD_EMAIL_RE =
  /(noreply|no-reply|donotreply|example\.com|yourcompany\.com|yourdomain\.com|domain\.com|email\.com|company\.com|sentry\.io|wixpress|cloudflare|gravatar|wordpress|schema\.org|w3\.org|@2x|@3x|\.png|\.jpg|\.jpeg|\.svg|\.webp|\.gif|\.css|\.js|u003e|^you@|^name@|^test@|^john@doe|^jane@doe|^user@)/i;

const TARGETS = [
  // 迪拜精品房产中介
  { name: 'Dacha Real Estate', industry: 'Real Estate', website: 'https://www.dacha.ae' },
  { name: 'McCone Properties', industry: 'Real Estate', website: 'https://www.mcconeproperties.com' },
  { name: 'Exclusive Links Real Estate', industry: 'Real Estate', website: 'https://www.exclusive-links.com' },
  { name: 'White & Co Real Estate', industry: 'Real Estate', website: 'https://www.whiteandcogroup.com' },
  { name: 'Luxfolio Real Estate', industry: 'Real Estate', website: 'https://www.luxfoliorealestate.ae' },
  { name: 'Barnes Dubai', industry: 'Real Estate', website: 'https://www.barnes-international.com' },
  // 迪拜私立牙科 & 医美诊所
  { name: 'Queens Elite Medical Center', industry: 'Dental & Aesthetic Clinic', website: 'https://queenselitemedical.com' },
  { name: 'Dr. Joy Dental Clinic', industry: 'Dental & Aesthetic Clinic', website: 'https://drjoydentalclinic.com' },
  { name: 'Marina Dental Center', industry: 'Dental & Aesthetic Clinic', website: 'https://www.marinadentalclinics.com' },
  { name: 'The Dental Studio Dubai', industry: 'Dental & Aesthetic Clinic', website: 'https://www.thedentalstudio.ae' },
  { name: 'Creative Arts Dental & Aesthetics', industry: 'Dental & Aesthetic Clinic', website: 'https://creativeartsaesthetic.com' },
  { name: 'Drs. Nicolas & Asp', industry: 'Dental & Aesthetic Clinic', website: 'https://www.nicolasandasp.com' },
  { name: 'Dr. Kayle Clinic', industry: 'Dental & Aesthetic Clinic', website: 'https://drkayleclinic.com' },
  { name: 'Dr. Kamil Al Rustom Skin & Laser', industry: 'Dental & Aesthetic Clinic', website: 'https://alrustom-laser.com' },
  { name: 'Al Wasl Aesthetic Clinic', industry: 'Dental & Aesthetic Clinic', website: 'https://alwaslaesthetic.com' },
  { name: 'SkinLab Dubai', industry: 'Dental & Aesthetic Clinic', website: 'https://skinlab.ae' },
  { name: 'SKIN111 Medical Clinic', industry: 'Dental & Aesthetic Clinic', website: 'https://skin111.com' },
  { name: 'My London Skin Clinic Dubai', industry: 'Dental & Aesthetic Clinic', website: 'https://mylondonskinclinic.ae' },
  { name: 'Skin Laundry DIFC', industry: 'Dental & Aesthetic Clinic', website: 'https://skinlaundry.ae' },
  { name: 'Esteem Medical Clinic', industry: 'Dental & Aesthetic Clinic', website: 'https://esteemmedicalclinic.com' },
  { name: 'Shookra Aesthetic Clinic', industry: 'Dental & Aesthetic Clinic', website: 'https://shookra.com' },
  { name: 'Symphony Beauty Clinic', industry: 'Dental & Aesthetic Clinic', website: 'https://symphonyclinic.ae' },
  { name: 'Livera Clinic Dubai', industry: 'Dental & Aesthetic Clinic', website: 'https://aestheticclinicae.com' },
  // 迪拜独立豪车租赁
  { name: 'Octane Rent Dubai', industry: 'Luxury Car Rental', website: 'https://octane.rent' },
  { name: 'Trinity Rental Dubai', industry: 'Luxury Car Rental', website: 'https://trinityrental.com' },
  { name: 'GulfRides Dubai', industry: 'Luxury Car Rental', website: 'https://gulfrides.ae' },
  { name: 'Exotix Drive Dubai', industry: 'Luxury Car Rental', website: 'https://exotixdrive.com' },
  { name: 'Faster Rent a Car Dubai', industry: 'Luxury Car Rental', website: 'https://fastercars.ae' },
  { name: 'MKV Luxury Rental', industry: 'Luxury Car Rental', website: 'https://mkvluxury.com' },
  { name: 'Renty UAE', industry: 'Luxury Car Rental', website: 'https://renty.ae' },
  // 沙特利雅得 & 阿布扎比私立医美/牙科诊所 + 精品房产中介
  { name: 'Rance Dental Riyadh', industry: 'Dental & Aesthetic Clinic', website: 'https://rancedental.sa' },
  { name: 'Smile Clinic Riyadh', industry: 'Dental & Aesthetic Clinic', website: 'https://smileclinic.sa' },
  { name: 'Horizon Dental Riyadh', industry: 'Dental & Aesthetic Clinic', website: 'https://horizondent.com' },
  { name: 'Kharsa Clinics Riyadh', industry: 'Dental & Aesthetic Clinic', website: 'https://kharsaclinics.com' },
  { name: 'Confident Clinics Riyadh', industry: 'Dental & Aesthetic Clinic', website: 'https://confident.sa' },
  { name: 'Hollywood Smile Abu Dhabi', industry: 'Dental & Aesthetic Clinic', website: 'https://www.hsmcuae.ae' },
  { name: 'British Dental Abu Dhabi', industry: 'Dental & Aesthetic Clinic', website: 'https://britishdentalclinic.ae' },
  { name: 'Apollo Medical Abu Dhabi', industry: 'Dental & Aesthetic Clinic', website: 'https://apollogulf.com' },
  { name: 'First City Medical Abu Dhabi', industry: 'Dental & Aesthetic Clinic', website: 'https://firstcitymedicalcenter.ae' },
  { name: 'Masterpiece Property Abu Dhabi', industry: 'Real Estate', website: 'https://www.mpinv.ae' },
  { name: 'La Maison Real Estate Abu Dhabi', industry: 'Real Estate', website: 'https://lamaison-re.com' },
  { name: 'NARA Real Estate Abu Dhabi', industry: 'Real Estate', website: 'https://nararealestate.com' },
  { name: 'Emiradia Real Estate Abu Dhabi', industry: 'Real Estate', website: 'https://emiradia.com' },
  { name: 'Saudi Sothebys Realty', industry: 'Real Estate', website: 'https://sothebysrealty.sa' },
  { name: 'Nayirah Real Estate Riyadh', industry: 'Real Estate', website: 'https://www.nayirahre.sa' },
  { name: 'Wiyyana Riyadh', industry: 'Real Estate', website: 'https://wiyyana.com' },
];

function csvEscape(val) {
  const s = String(val ?? '').replace(/\r?\n/g, '\\n');
  return `"${s.replace(/"/g, '""')}"`;
}

async function fetchHtml(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!res.ok) return '';
    return (await res.text()).slice(0, 300000);
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

function pickBestEmail(html, website) {
  let host = '';
  try {
    host = new URL(website).hostname.replace(/^www\./i, '').toLowerCase();
  } catch {}
  const matches = html.match(EMAIL_RE) || [];
  const cleaned = Array.from(
    new Set(matches.map((e) => e.trim().toLowerCase()).filter((e) => e.length <= 80 && !BAD_EMAIL_RE.test(e)))
  );
  if (!cleaned.length) return '';
  const score = (e) => {
    let s = 0;
    const [local, dom] = e.split('@');
    if (host && dom && (dom === host || dom.endsWith('.' + host))) s += 10;
    if (/^(info|hello|contact|booking|appointments|sales|enquiries|inquiry|reception|concierge|care)$/.test(local)) s += 5;
    return s;
  };
  cleaned.sort((a, b) => score(b) - score(a));
  return cleaned[0];
}

async function main() {
  console.log(`[Dubai Leads] 开始并发提取 ${TARGETS.length} 家迪拜高客单商家邮箱与 WhatsApp 信号...`);
  const results = await Promise.all(
    TARGETS.map(async (t) => {
      const base = t.website.replace(/\/$/, '');
      let html = await fetchHtml(base);
      let email = pickBestEmail(html, base);
      if (!email) {
        const contactHtml = await fetchHtml(`${base}/contact-us`) || (await fetchHtml(`${base}/contact`));
        html += '\n' + contactHtml;
        email = pickBestEmail(html, base);
      }
      const hasWhatsApp = /wa\.me|api\.whatsapp\.com|whatsapp/i.test(html);
      return { ...t, email, hasWhatsApp };
    })
  );

  const ready = results.filter((r) => r.email);
  const headers = ['company_name', 'industry', 'contact_email', 'has_whatsapp', 'website', 'email_subject', 'email_body'];
  const rows = [headers.join(',')];

  for (const r of ready) {
    const leadNoun =
      r.industry === 'Real Estate'
        ? 'property viewings'
        : r.industry === 'Luxury Car Rental'
        ? 'car bookings'
        : 'patient appointments';

    const subject = `24/7 Arabic & English WhatsApp AI for ${r.name}`;
    const body = [
      `Hi ${r.name} team,`,
      ``,
      `I saw ${r.name} handles client inquiries in Dubai${r.hasWhatsApp ? ' via WhatsApp' : ''}. Many high-ticket teams lose late-night overseas inquiries simply because nobody replies in under 2 seconds in both Arabic and English.`,
      ``,
      `We built an interactive live demo showing how a 24/7 bilingual AI receptionist answers pricing questions and books ${leadNoun} automatically (90% cheaper than night-shift coordinators):`,
      DEMO_URL,
      ``,
      `If you'd like, I can build a free custom preview trained specifically on ${r.name}'s exact services and pricing within 12 hours — zero commitment. Worth a quick look?`,
      ``,
      `Best,`,
      `GulfReply AI Team`,
    ].join('\n');

    rows.push(
      [
        csvEscape(r.name),
        csvEscape(r.industry),
        csvEscape(r.email),
        csvEscape(r.hasWhatsApp ? 'YES' : 'UNKNOWN'),
        csvEscape(r.website),
        csvEscape(subject),
        csvEscape(body),
      ].join(',')
    );
  }

  const outFile = path.join(DATA_DIR, 'dubai_leads_ready.csv');
  fs.writeFileSync(outFile, rows.join('\n'), 'utf-8');
  console.log(`[Done] 成功提取 ${ready.length}/${TARGETS.length} 家迪拜高客单商家真实邮箱 -> ${outFile}`);
  ready.forEach((r, idx) => {
    console.log(`  ${idx + 1}. [${r.industry}] ${r.name} — ${r.email} (WhatsApp: ${r.hasWhatsApp ? '✓' : '-'})`);
  });
}

main();
