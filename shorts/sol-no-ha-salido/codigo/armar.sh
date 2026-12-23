set -e
for k in 0 1 2 3 4; do ls seg/${k}_*.mp4 | sed "s#^#file '$PWD/#;s#\$#'#" > l$k.txt; ffmpeg -v error -y -f concat -safe 0 -i l$k.txt -c copy s$k.mp4; done
python3 - > fc.txt <<'P'
import json
G=json.load(open('tx.json')); f=[]; p='0:v'
for k,o in zip(range(1,5),(5.2,12.8,17.9,25.6)): f.append(f'[{p}][{k}:v]xfade=transition=fade:duration=0.5:offset={o}[x{k}]'); p=f'x{k}'
f.append(f'[{p}]fade=out:st=30.5:d=0.5[b0]'); p='b0'
for n,(x,a,b) in enumerate(G):
    f.append(f"[{5+n}:v]format=rgba,fade=in:st={a}:d=0.22:alpha=1,fade=out:st={round(b-.22,3)}:d=0.22:alpha=1[t{n}]")
    f.append(f"[{p}][t{n}]overlay=y='24*pow(max(0,1-(t-{a})/0.3),3)':enable='between(t,{a},{b})':format=auto[b{n+1}]"); p=f'b{n+1}'
f.append(f'[{p}]format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709[v]'); print(';'.join(f))
P
T=""; for i in $(python3 -c "import json;print(*[g[0] for g in json.load(open('tx.json'))])"); do T="$T -loop 1 -framerate 24 -t 31 -i $i"; done
ffmpeg -v error -y -i s0.mp4 -i s1.mp4 -i s2.mp4 -i s3.mp4 -i s4.mp4 $T -i voz.wav -filter_complex_script fc.txt -map '[v]' -map 15:a -t 31 -r 24 -c:v libx264 -preset slow -crf 17 -maxrate 18M -bufsize 36M -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 256k -movflags +faststart sol_reel.mp4
