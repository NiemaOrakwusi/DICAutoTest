import { mkdir, writeFile, readdir, readFile, rm } from 'node:fs/promises';
import { basename, dirname, join, relative } from 'node:path';

const reportBase = () => process.env.EXTENT_REPORT_DIR ?? 'custom-report';

function escapeHtml(s) {
  if (!s) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function relFromHtml(absPath, htmlDirRel, cwd) {
  try {
    if (!absPath) return '';
    const baseDir = join(cwd, htmlDirRel);
    const r = relative(baseDir, absPath).split('\\').join('/');
    if (!r || r.startsWith('..')) return '';
    return r.startsWith('.') ? r : `./${r}`;
  } catch {
    return '';
  }
}

function resolveProjectName(test) {
  let s = test.parent;
  while (s) {
    const p = s.project?.();
    if (p?.name) return p.name;
    s = s.parent;
  }
  return 'unknown';
}

function statusClass(status) {
  switch (status) {
    case 'passed':
      return 'passed';
    case 'failed':
    case 'timedOut':
    case 'interrupted':
      return 'failed';
    case 'skipped':
      return 'skipped';
    default:
      return 'unknown';
  }
}

function summarizeErrors(errors = []) {
  return errors.map((e) => (e?.message ? `${e.message}\n${e.stack ?? ''}` : String(e))).join('\n\n');
}

export default class ExtentStyleReporter {
  constructor(options = {}) {
    this.outputDir = options.outputDir ?? reportBase();
    this._latestByTestId = new Map();
  }

  printsToStdio() {
    return false;
  }

  async onBegin() {
    const logDir = join(process.cwd(), this.outputDir, 'logs');
    await rm(logDir, { recursive: true, force: true }).catch(() => {});
    await mkdir(logDir, { recursive: true });
    await rm(join(process.cwd(), this.outputDir, 'index.html'), { force: true }).catch(() => {});
  }

  onTestEnd(test, result) {
    const prev = this._latestByTestId.get(test.id);
    const attemptSeq = prev ? prev.attemptSeq + 1 : 1;
    const errText = Array.isArray(result.errors) ? summarizeErrors(result.errors).trim() : '';
    const titlePath = test.titlePath?.() ?? [test.location?.file ?? '', test.title];
    const record = {
      testId: test.id,
      attemptSeq,
      projectName: resolveProjectName(test),
      titlePath,
      title: test.title,
      outcome: result.status,
      duration: result.duration ?? 0,
      errors: errText || undefined,
      attachments: Array.isArray(result.attachments)
        ? result.attachments.map((a) => ({
            name: a.name,
            contentType: a.contentType,
            path: a.path ?? '',
          }))
        : [],
      stdoutChunks: Array.isArray(result.stdout) ? result.stdout.map((x) => (Buffer.isBuffer(x) ? x.toString('utf8') : String(x))) : [],
      stderrChunks: Array.isArray(result.stderr) ? result.stderr.map((x) => (Buffer.isBuffer(x) ? x.toString('utf8') : String(x))) : [],
      locationFile: String(test.location?.file ?? ''),
    };
    this._latestByTestId.set(test.id, record);
  }

  async onEnd(resultSummary) {
    const cwd = process.cwd();
    const htmlRel = this.outputDir;
    const runs = [...this._latestByTestId.values()].sort((a, b) => {
      const fa = `${a.projectName}:${a.locationFile}:${a.titlePath.join('\0')}`;
      const fb = `${b.projectName}:${b.locationFile}:${b.titlePath.join('\0')}`;
      return fa.localeCompare(fb);
    });
    const mergedLog = await this._readMergedLogs();
    const totals = this._countOutcomes(runs);
    const wallMs = typeof resultSummary?.duration === 'number' ? resultSummary.duration : totals.sumDurationMs;
    const headerTime = resultSummary?.startTime instanceof Date ? resultSummary.startTime.toISOString() : '—';
    const suiteHtml = this._buildSuiteMarkup(runs, htmlRel, cwd);

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Execution Summary</title>
<style>
:root{--bg:#0f1419;--surface:#171e27;--border:#293241;--text:#ecf1f9;--muted:#9aa9bc;--passed:#47c982;--failed:#ef6b73;--skipped:#eab050;--link:#73baf6;--pill:#273244;}
*{box-sizing:border-box}
body{font-family:ui-sans-serif,system-ui,Segoe UI,Roboto,Helvetica,Arial;margin:0;background:var(--bg);color:var(--text);}
header{padding:20px 24px;border-bottom:1px solid var(--border);background:linear-gradient(180deg,var(--surface),var(--bg));}
header h1{margin:0;font-size:1.2rem;font-weight:600;}
header p{margin:.35rem 0 0;color:var(--muted);font-size:.85rem;}
main{padding:20px 24px 56px;}
.stats{display:flex;gap:14px;flex-wrap:wrap;margin-top:14px;}
.stat{border:1px solid var(--border);background:var(--surface);border-radius:10px;padding:14px 16px;min-width:132px;}
.stat dt{margin:0;font-size:.72rem;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);}
.stat dd{margin:6px 0 0;font-size:1.4rem;font-weight:700;}
.stat.pass dd{color:var(--passed);}
.stat.fail dd{color:var(--failed);}
.stat.skip dd{color:var(--skipped);}
section{margin-top:22px;padding:14px;background:var(--surface);border:1px solid var(--border);border-radius:10px;}
section h2{margin:0 0 10px;font-size:.95rem;}
details.group{border-bottom:1px solid var(--border);}
details.group:last-child{border-bottom:0;}
summary{cursor:pointer;padding:12px;font-weight:600;}
summary:hover{background:#1f2835;}
.block{margin-bottom:18px;border:1px solid var(--border);border-radius:10px;overflow:hidden;background:#131820;}
.row{display:flex;align-items:flex-start;gap:10px;padding:12px;font-size:.875rem;}
.badge{display:inline-block;padding:3px 8px;border-radius:999px;font-size:.73rem;text-transform:uppercase;letter-spacing:.04em;background:var(--pill);}
.passed{color:var(--passed);border:1px solid rgba(71,201,130,.35);}
.failed{color:var(--failed);border:1px solid rgba(239,107,115,.38);}
.skipped{color:var(--skipped);border:1px solid rgba(234,176,80,.42);}
.unknown{color:#bda6ff;}
.title{flex:1;}
.meta{color:var(--muted);white-space:nowrap;}
pre.log{background:#0f141a;border-radius:8px;padding:14px;margin:0;font-size:.75rem;line-height:1.45;color:#cdd7e9;overflow:auto;max-height:460px;border:1px solid var(--border);}
.muted{color:var(--muted);font-size:.8rem;margin-top:.35rem;}
.panel{padding:12px;background:#141b24;border-top:1px solid var(--border);}
pre.err{white-space:pre-wrap;color:#fca5a7;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco;margin:8px 0 0;font-size:.78rem;}
ul.files{list-style:none;padding:0;margin:8px 0;font-size:.8rem;}
ul.files li{margin:6px 0;}
ul.files a{color:var(--link);text-decoration:none;}
ul.files a:hover{text-decoration:underline;}
</style>
</head>
<body>
<header>
  <h1>Execution Summary</h1>
  <p>${escapeHtml(String(resultSummary.status ?? ''))} · ${escapeHtml(headerTime)}</p>
  <dl class="stats">
    <div class="stat pass"><dt>Passed</dt><dd>${totals.pass}</dd></div>
    <div class="stat fail"><dt>Failed</dt><dd>${totals.fail}</dd></div>
    <div class="stat skip"><dt>Skipped</dt><dd>${totals.skip}</dd></div>
    <div class="stat"><dt>Tests</dt><dd>${totals.total}</dd></div>
    <div class="stat"><dt>Wall duration</dt><dd>${(wallMs / 1000).toFixed(2)}s</dd></div>
    <div class="stat"><dt>Σ test durations</dt><dd>${(totals.sumDurationMs / 1000).toFixed(2)}s</dd></div>
  </dl>
</header>
<main>
<section>
<h2>Results</h2>
<p class="muted links">Attachments use relative paths from this file; open the HTML from disk so file links resolve.</p>
${suiteHtml || '<p class="muted">No tests recorded.</p>'}
</section>
<section>
<h2>Execution log</h2>
${mergedLog ? `<pre class="log">${escapeHtml(mergedLog)}</pre>` : '<p class="muted">No log lines for this run.</p>'}
</section>
</main>
</body>
</html>`;

    const outFile = join(cwd, this.outputDir, 'index.html');
    await mkdir(dirname(outFile), { recursive: true });
    await writeFile(outFile, html, 'utf8');
  }

  async _readMergedLogs() {
    const logDir = join(process.cwd(), this.outputDir, 'logs');
    let entries = [];
    try {
      entries = await readdir(logDir);
    } catch {
      return '';
    }
    const chunks = [];
    for (const e of entries.filter((x) => x.endsWith('.log')).sort()) {
      try {
        chunks.push((await readFile(join(logDir, e), 'utf8')).trimEnd());
      } catch {
        //
      }
    }
    return chunks.filter(Boolean).join('\n===\n');
  }

  _countOutcomes(runs) {
    let pass = 0;
    let fail = 0;
    let skip = 0;
    let sumDurationMs = 0;
    for (const r of runs) {
      sumDurationMs += r.duration ?? 0;
      switch (r.outcome) {
        case 'passed':
          pass += 1;
          break;
        case 'skipped':
          skip += 1;
          break;
        case 'failed':
        case 'timedOut':
        case 'interrupted':
          fail += 1;
          break;
        default:
          skip += 1;
      }
    }
    return { pass, fail, skip, total: runs.length, sumDurationMs };
  }

  _buildSuiteMarkup(runs, htmlDirRel, cwd) {
    const byProject = new Map();
    for (const run of runs) {
      const key = run.projectName || 'unknown';
      if (!byProject.has(key)) byProject.set(key, []);
      byProject.get(key).push(run);
    }

    let html = '';
    for (const [projTitle, prRuns] of [...byProject.entries()].sort(([a], [b]) => a.localeCompare(b))) {
      html += `<details class="group" open><summary>${escapeHtml(projTitle)} <span class="muted">(${prRuns.length})</span></summary>`;
      for (const r of prRuns) {
        const badge = `<span class="badge ${statusClass(r.outcome)}">${escapeHtml(r.outcome)}</span>`;
        const crumbs = escapeHtml(Array.isArray(r.titlePath) ? r.titlePath.join(' › ') : r.title);
        const dur = ((r.duration ?? 0) / 1000).toFixed(2);
        const attempts = r.attemptSeq > 1 ? `<div class="muted">Playwright attempts (this run chain): ${r.attemptSeq}</div>` : '';

        html += `<div class="block">`;
        html += `<div class="row">`;
        html += `<div>${badge}</div>`;
        html += `<div class="title">${crumbs}`;
        html += `<div class="muted">${escapeHtml(basename(String(r.locationFile || '')))}</div>${attempts}</div>`;
        html += `<div class="meta">${dur}s</div>`;
        html += `</div>`;

        html += `<div class="panel">`;
        if (r.stdoutChunks?.length) {
          html += `<div class="muted">stdout</div><pre class="err">${escapeHtml(r.stdoutChunks.join(''))}</pre>`;
        }
        if (r.stderrChunks?.length) {
          html += `<div class="muted">stderr</div><pre class="err">${escapeHtml(r.stderrChunks.join(''))}</pre>`;
        }
        if (r.errors) {
          html += `<div class="muted">Error</div><pre class="err">${escapeHtml(r.errors)}</pre>`;
        }
        if (r.attachments?.length) {
          html += `<div class="muted">Attachments</div><ul class="files">`;
          for (const a of r.attachments) {
            const nm = escapeHtml(String(a.name || 'file'));
            const hrefAbs = String(a.path || '');
            let inner = nm;
            if (hrefAbs) {
              const rel = relFromHtml(hrefAbs, htmlDirRel, cwd);
              if (rel)
                inner = `<a href="${escapeHtml(rel)}" download>${nm}</a> <span class="muted">${escapeHtml(String(a.contentType || ''))}</span>`;
              else inner = `${nm} <span class="muted">${escapeHtml(hrefAbs)}</span>`;
            }
            html += `<li>${inner}</li>`;
          }
          html += `</ul>`;
        }
        html += `</div></div>`;
      }
      html += `</details>`;
    }
    return html;
  }
}
