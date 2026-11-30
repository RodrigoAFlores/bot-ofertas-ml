#!/usr/bin/env python3
"""Arma el video completo a partir de un plan.json (escenas dibujadas con código + efectos).

Uso:
  python3 hacer_video.py plan.json                 # pixel art HD 480 y Full HD 640, a 60 fps, con música
  python3 hacer_video.py plan.json --preview       # solo cuadros de muestra (rápido, para revisar)
  python3 hacer_video.py plan.json --pixel 640     # solo una versión: 480 / 640 / no (sin pixel)
  python3 hacer_video.py plan.json --fps 30        # borrador más rápido

Salida en <carpeta del plan>/salida/: video-HD-480.mp4, video-FullHD-640.mp4 (+ versiones -web para subir) y portadas
La voz solo se usa si los archivos de "voz" del plan existen (se generan recién en la versión final aprobada).
"""
import argparse, json, os, shutil, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
FUENTES = os.path.join(AQUI, '..', 'assets', 'fonts')


def sh(*cmd):
    print('·', ' '.join(str(c) for c in cmd)[:160]); subprocess.run([str(c) for c in cmd], check=True)


def duracion(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).strip())


def ts(s):
    h, s = divmod(max(0.0, s), 3600); m, s = divmod(s, 60); return f'{int(h)}:{int(m):02d}:{s:05.2f}'


def subtitulos_ass(plan, ruta):
    """Subtítulos nítidos (se queman después del pixel art para que se lean bien)."""
    hz = plan.get('formato') == 'horizontal'; W, H = (1920, 1080) if hz else (1080, 1920)
    tam, margen = (66, 70) if hz else (86, 380)   # vertical: sobre la zona de botones de Reels
    lineas = []; t0 = 0.0
    for e in plan['escenas']:
        subs = e.get('sub')
        if isinstance(subs, str): subs = [[subs, 0.05, e['dur'] - 0.05]]
        for texto, a, b in subs or []:
            texto = texto.replace('\n', '\\N')
            lineas.append(f'Dialogue: 0,{ts(t0 + a)},{ts(t0 + b)},Sub,,0,0,0,,{{\\fad(80,80)}}{texto}')
        t0 += e['dur']
    if not lineas: return False
    with open(ruta, 'w', encoding='utf-8') as f:
        f.write(f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Anton,{tam},&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,0,0,0,0,100,100,1,0,1,6,3,2,60,60,{margen},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + '\n'.join(lineas) + '\n')
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('plan'); ap.add_argument('--preview', action='store_true')
    ap.add_argument('--pixel', default=None, help='ambos (por defecto), 480, 640 o no'); ap.add_argument('--fps', type=int, default=None)
    a = ap.parse_args()
    plan_path = os.path.abspath(a.plan); base = os.path.dirname(plan_path)
    plan = json.load(open(plan_path, encoding='utf-8'))
    sal = os.path.join(base, 'salida'); os.makedirs(sal, exist_ok=True)

    # 1) ajustar duraciones a la voz (si ya existe) y validar imágenes
    voces = []; t0 = 0.0
    for i, e in enumerate(plan['escenas']):
        if e.get('dibujo') and not plan.get('dibujos'): sys.exit('El plan usa escenas dibujadas pero falta "dibujos": "escenas.js"')
        for r in [e.get('img')] + [c['img'] for c in e.get('capas', [])]:
            if r and not os.path.exists(os.path.join(base, r)): sys.exit(f'Falta la imagen {r} (escena {i + 1})')
        v = e.get('voz')
        if v and os.path.exists(os.path.join(base, v)):
            dv = duracion(os.path.join(base, v)); e['dur'] = max(e['dur'], dv + e.get('aire', 0.35))
            voces.append((os.path.join(base, v), t0 + e.get('voz_en', 0.1)))
        t0 += e['dur']
    resuelto = os.path.join(base, '.plan_resuelto.json')
    json.dump(plan, open(resuelto, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'Duración total: {t0:.2f} s, {len(plan["escenas"])} escenas, voces: {len(voces)}')

    render = os.path.join(AQUI, 'render.cjs')
    if a.preview:
        sh('node', render, resuelto, 'preview', os.path.join(sal, 'preview')); return

    fps = a.fps or plan.get('fps', 60)
    anim = os.path.join(sal, '_anim.mp4'); sh('node', render, resuelto, 'video', anim, fps)
    pixel = str(a.pixel or plan.get('pixel', 'ambos'))
    versiones = {'ambos': [('HD-480', '480'), ('FullHD-640', '640')], '480': [('HD-480', '480')],
                 '640': [('FullHD-640', '640')], 'no': [('HD', None)]}[pixel]

    # música (+ voz con la música bajando cuando habla): una sola vez para todas las versiones
    musica = os.path.join(sal, '_musica.wav'); sh('python3', os.path.join(AQUI, 'musica.py'), resuelto, musica)
    hay_subs = subtitulos_ass(plan, os.path.join(sal, '_subs.ass'))
    por_base = os.path.join(sal, '_portada.jpg'); sh('node', render, resuelto, 'portada', por_base)
    hechos = []
    for nombre, nivel in versiones:
        video = anim
        if nivel:
            video = os.path.join(sal, f'_pixel{nivel}.mp4'); sh('bash', os.path.join(AQUI, 'pixel.sh'), anim, video, nivel)
        if hay_subs:   # subtítulos nítidos encima del pixel art
            con = os.path.join(sal, f'_subs{nivel}.mp4')
            sh('ffmpeg', '-v', 'error', '-y', '-i', video, '-vf', f"subtitles={os.path.join(sal, '_subs.ass')}:fontsdir={FUENTES}",
               '-c:v', 'libx264', '-crf', '17', '-tune', 'animation', '-pix_fmt', 'yuv420p', con)
            video = con
        final = os.path.join(sal, f'video-{nombre}.mp4')
        entradas = ['-i', video, '-i', musica]
        if voces:
            filtros = []; etiquetas = ''
            for k, (f, at) in enumerate(voces):
                entradas += ['-i', f]; ms = int(at * 1000)
                filtros.append(f'[{k + 2}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{k}]'); etiquetas += f'[v{k}]'
            filtros.append(f'{etiquetas}amix=inputs={len(voces)}:normalize=0,volume=1.6,apad,asplit=2[voz][lado]')
            filtros.append('[1:a]volume=0.55[mus]; [mus][lado]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350[mb]')
            filtros.append('[mb][voz]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.2[a]')
            audio = ['-filter_complex', ';'.join(filtros), '-map', '0:v', '-map', '[a]']
        else:
            audio = ['-map', '0:v', '-map', '1:a']
        sh('ffmpeg', '-v', 'error', '-y', *entradas, *audio, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', final)
        web = os.path.join(sal, f'video-{nombre}-web.mp4')   # versión liviana para subir
        sh('ffmpeg', '-v', 'error', '-y', '-i', final, '-c:v', 'libx264', '-crf', '23', '-preset', 'slow', '-tune', 'animation', '-maxrate', '8M', '-bufsize', '16M',
           '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', web)
        # portada con el mismo estilo
        por = os.path.join(sal, f'portada-{nombre}.jpg')
        if nivel:
            tmp = os.path.join(sal, '_portada.mp4')
            sh('ffmpeg', '-v', 'error', '-y', '-loop', '1', '-i', por_base, '-t', '0.1', '-r', '10', '-pix_fmt', 'yuv420p', tmp)
            sh('bash', os.path.join(AQUI, 'pixel.sh'), tmp, tmp + '.px.mp4', nivel)
            sh('ffmpeg', '-v', 'error', '-y', '-i', tmp + '.px.mp4', '-frames:v', '1', '-q:v', '2', por)
        else:
            shutil.copy(por_base, por)
        hechos += [final, web, por]
    for f in os.listdir(sal):   # limpiar intermedios
        if f.startswith('_'): os.remove(os.path.join(sal, f))
    print('\nListo:\n  ' + '\n  '.join(hechos))


if __name__ == '__main__':
    main()
