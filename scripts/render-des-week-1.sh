#!/bin/bash
cd /Users/sabiqsa/Documents/Remotion-Video
O=out/Des-Week-1-2026
set -e
npx remotion render KagetTidur "$O/1-Kenapa Mimpi Jatuh Bikin Kaget Kebangun.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render KagetTidur "$O/1-Kenapa Mimpi Jatuh Bikin Kaget Kebangun-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
npx remotion render Gelitik "$O/2-Kenapa Gak Bisa Gelitikin Diri Sendiri.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render Gelitik "$O/2-Kenapa Gak Bisa Gelitikin Diri Sendiri-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
npx remotion render Kepentok "$O/3-Kenapa Kelingking Kaki Kepentok Sakit Banget.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render Kepentok "$O/3-Kenapa Kelingking Kaki Kepentok Sakit Banget-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
npx remotion render DejaVu "$O/4-Kenapa Bisa Deja Vu.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render DejaVu "$O/4-Kenapa Bisa Deja Vu-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
npx remotion render GarukGatal "$O/5-Kenapa Digaruk Malah Makin Gatal.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render GarukGatal "$O/5-Kenapa Digaruk Malah Makin Gatal-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
npx remotion render KukuPapan "$O/6-Kenapa Suara Kuku di Papan Tulis Bikin Ngilu.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render KukuPapan "$O/6-Kenapa Suara Kuku di Papan Tulis Bikin Ngilu-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
npx remotion render BauMulut "$O/7-Kenapa Bangun Tidur Mulut Bau.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render BauMulut "$O/7-Kenapa Bangun Tidur Mulut Bau-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
npx remotion render MukaMerah "$O/8-Kenapa Muka Merah Pas Malu.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render MukaMerah "$O/8-Kenapa Muka Merah Pas Malu-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
npx remotion render Ngiler "$O/9-Kenapa Bisa Ngiler Pas Tidur.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render Ngiler "$O/9-Kenapa Bisa Ngiler Pas Tidur-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
npx remotion render MimpiLupa "$O/10-Kenapa Mimpi Cepat Banget Lupa.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render MimpiLupa "$O/10-Kenapa Mimpi Cepat Banget Lupa-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
npx remotion render NangisIngus "$O/11-Kenapa Nangis Bikin Hidung Meler.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render NangisIngus "$O/11-Kenapa Nangis Bikin Hidung Meler-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
npx remotion render TelingaDenging "$O/12-Kenapa Telinga Tiba-tiba Berdenging.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render TelingaDenging "$O/12-Kenapa Telinga Tiba-tiba Berdenging-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
npx remotion render PegalOlahraga "$O/13-Kenapa Pegal Baru Terasa 2 Hari Setelah Olahraga.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render PegalOlahraga "$O/13-Kenapa Pegal Baru Terasa 2 Hari Setelah Olahraga-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
npx remotion render KebeletAir "$O/14-Kenapa Dengar Air Bikin Kebelet Pipis.mp4" --codec=h264 --crf=18 --audio-bitrate=320k
npx remotion render KebeletAir "$O/14-Kenapa Dengar Air Bikin Kebelet Pipis-yt.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --props='{"cta":"subscribe"}'
echo RENDER SELESAI
for f in $O/*.mp4; do echo "== $f"; ffmpeg -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|Peak:)" | tail -2; done
echo CEK SELESAI
