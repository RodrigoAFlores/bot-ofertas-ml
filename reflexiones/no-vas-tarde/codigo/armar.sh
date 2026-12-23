set -e
for k in 0 1 2 3 4; do ls seg/${k}_*.mp4 | sed "s#^#file '#;s#\$#'#;s#seg/#$PWD/seg/#" > l$k.txt; ffmpeg -v error -y -f concat -safe 0 -i l$k.txt -c copy s$k.mp4; done
python3 - > fc.txt <<'P'
import json
G=json.load(open('guion.json')); f=[]
p='0:v'
for k,o in zip(range(1,5),(20,38,56,74)): f.append(f'[{p}][{k}:v]xfade=transition=fade:duration=1.5:offset={o}[x{k}]'); p=f'x{k}'
f.append(f'[{p}]fade=in:0:36,fade=out:st=91.6:d=2.3[b0]'); p='b0'
for n,g in enumerate(G):
    a=round(g['t']-.35,3); f.append(f"[{5+n}:v]format=rgba,fade=in:st={a}:d=0.8:alpha=1,fade=out:st={round(g['fin']-.8,3)}:d=0.8:alpha=1[t{n}]"); f.append(f"[{p}][t{n}]overlay=enable='between(t,{a},{g['fin']})':format=auto[b{n+1}]"); p=f'b{n+1}'
f.append(f'[{p}]format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709[v]'); print(';'.join(f))
P
T=""; for i in tx/[01][0-9].png; do T="$T -loop 1 -framerate 24 -t 94 -i $i"; done
ffmpeg -v error -y -i s0.mp4 -i s1.mp4 -i s2.mp4 -i s3.mp4 -i s4.mp4 $T -filter_complex_script fc.txt -map '[v]' -t 93.96 -r 24 -c:v libx264 -preset medium -crf 18 -maxrate 7600k -bufsize 15200k -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 v.mp4
for f in voz sinvoz; do ffmpeg -v error -y -i v.mp4 -i $f.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart no_vas_tarde_$f.mp4; done
