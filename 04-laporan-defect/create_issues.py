#!/usr/bin/env python3
"""Membuat GitHub Issues dari defect-log.csv (Pertemuan 15: manajemen bug).

Prasyarat: GitHub CLI (gh) sudah login ke repositori ini.
Default DRY-RUN (hanya mencetak). Tambahkan --apply untuk benar-benar membuat label dan issue.
    python create_issues.py            # cek dulu
    python create_issues.py --apply
"""
import csv, subprocess, sys
from pathlib import Path

APPLY = '--apply' in sys.argv
rows = list(csv.DictReader(open(Path(__file__).with_name('defect-log.csv'), encoding='utf-8-sig')))

def run(cmd):
    print(('$ ' if APPLY else '[dry-run] ') + ' '.join(cmd[:5]) + ' ...')
    if APPLY:
        subprocess.run(cmd, check=True)

labels = {'bug', 'status:new'}
for r in rows:
    labels |= {'severity:' + r['Severity'], 'prioritas:' + r['Prioritas'], 'jenis:' + r['Jenis']}
for lb in sorted(labels):
    run(['gh', 'label', 'create', lb, '--force'])

for r in rows:
    body = (f"**Jenis:** {r['Jenis']}\n**Severity:** {r['Severity']}\n**Prioritas (usulan):** {r['Prioritas']}\n"
            f"**Rujukan:** {r['Rujukan']}\n\n**Langkah reproduksi:** {r['Langkah reproduksi']}\n\n"
            f"**Harapan / saran:** {r['Harapan / saran']}\n\n**Aktual / rincian:** {r['Aktual / rincian']}\n\n"
            f"**Status:** {r['Status']} (siklus: New, Assigned, Fixed, Test, Verified, Closed; Reopen/Rejected/Deferred)")
    run(['gh', 'issue', 'create', '--title', f"[{r['ID']}] {r['Ringkasan']}", '--body', body,
         '--label', ','.join(['bug', 'status:new', 'severity:' + r['Severity'], 'prioritas:' + r['Prioritas'], 'jenis:' + r['Jenis']])])
print(f"{len(rows)} issue {'dibuat' if APPLY else 'siap dibuat (dry-run)'}.")
