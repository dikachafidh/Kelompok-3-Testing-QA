#!/bin/bash
# Jalankan di Git Bash, dari folder repo (Kelompok-3-Testing-QA), SETELAH FINAL-5des.zip diekstrak dan ditimpa.
set -e
git pull origin main --no-edit
cd 05-bukti-pengujian/evidence
git rm -q --ignore-unmatch ACC-05.png API.png PRM.png error-1.png error-2.png error-3.png ref-1.png ref-2.png ref-3.png ref-4.png ref-5.png PANDUAN_AMBIL_SCREENSHOT.md
cd ../..
git rm -q --ignore-unmatch package-lock.json
git add -A
git status --short
git commit -m "Pulihkan Excel v1.8, hapus berkas duplikat, tambah bukti sign-off UAT"
git push origin main
