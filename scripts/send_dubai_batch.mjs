/**
 * 迪拜高客单商家自动发信脚本 (scripts/send_dubai_batch.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CSV_FILE = path.join(ROOT_DIR, 'data', 'dubai_leads_ready.csv');
const LOG_FILE = path.join(ROOT_DIR, 'data', 'dubai_sent_log.json');

const EXCLUDED = new Set(['property@exclusie-links.com']);

function parseCsvLine(line) {
  const res = [];
  let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQ = false;
      else cur += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === ',') { res.push(cur); cur = ''; }
    else cur += ch;
  }
  res.push(cur);
  return res;
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function main() {
  const lines = fs.readFileSync(CSV_FILE, 'utf-8').trim().split('\n').slice(1);
  const log = fs.existsSync(LOG_FILE) ? JSON.parse(fs.readFileSync(LOG_FILE, 'utf-8')) : {};
  const rows = lines.map((l) => {
    const [company_name, industry, contact_email, has_whatsapp, website, email_subject, email_body] = parseCsvLine(l);
    return { company_name, industry, contact_email, email_subject, email_body: (email_body || '').replace(/\\n/g, '\n') };
  }).filter((r) => r.contact_email && !EXCLUDED.has(r.contact_email.toLowerCase()) && !log[r.contact_email]);

  if (rows.length === 0) {
    console.log('[Dubai Outreach] 所有迪拜精准名单均已发送完毕。');
    return;
  }

  console.log(`[Dubai Outreach] 开始自动发送 ${rows.length} 封迪拜高客单商家演示邮件...`);
  const tmpFile = path.join(os.tmpdir(), `gulfreply_email_${Date.now()}.txt`);
  let ok = 0, fail = 0;

  for (let i = 0; i < rows.length; i++) {
    const item = rows[i];
    fs.writeFileSync(tmpFile, item.email_body, 'utf-8');
    try {
      execFileSync('gmail', ['mutate', 'send', '--to', item.contact_email, '--subject', item.email_subject, '--body-file', tmpFile], {
        stdio: 'pipe',
        encoding: 'utf-8',
        env: { ...process.env, AGY_ACCOUNT: process.env.AGY_ACCOUNT || 'bling.aistudio@gmail.com' },
      });
      log[item.contact_email] = { company: item.company_name, industry: item.industry, at: new Date().toISOString() };
      fs.writeFileSync(LOG_FILE, JSON.stringify(log, null, 2), 'utf-8');
      ok++;
      console.log(`  ✓ [${i + 1}/${rows.length}] ${item.company_name} <${item.contact_email}>`);
    } catch (err) {
      fail++;
      console.error(`  ✗ [${i + 1}/${rows.length}] ${item.company_name} 失败: ${(err.stderr || err.message).toString().slice(0, 160)}`);
    }
    if (i < rows.length - 1) await sleep(3500 + Math.floor(Math.random() * 1500));
  }
  if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  console.log(`[Done] 迪拜批次完成：成功 ${ok} 封，失败 ${fail} 封。`);
}

main();
