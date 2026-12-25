"""The silent clip a series page opens on (Dec 25 2026, design_studio-1266). Source: Video Catalog's tile clip, previews/preview_<VID>.mp4; nothing else is used.
Two cuts from one shot list: open_<VID>.mp4 (wide, computers) and open_<VID>-tall.mp4 (2:3, phones), each with its own first frame as .jpg, so nothing
jumps when the clip takes over. A phone shows a third of a wide picture, so the tall one follows the performer shot by shot.
SHOTS: (from s, to s, where the performer stands in % across at the start of the shot, and at the end). Set by eye. Weak shots (a bare neck, a crowd's back) are
left out and the clip starts on the act. Run by hand after a clip changes: python3 open_clips.py [VID ...]"""
import os, subprocess, sys
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'previews') + '/'
SHOTS = {
    'VID-003905': [(5.6, 9.8, 47, 48), (2.2, 5.45, 34, 50)],                                   # Viagra Boys
    'VID-001875': [(4.32, 5.58, 32, 32), (2.95, 4.22, 47, 47), (0.2, 2.85, 19, 21), (7.05, 8.32, 24, 22), (8.42, 9.7, 29, 29)],   # Being Dead
    'VID-001567': [(0, 5, 57, 54), (5, 10, 54, 38)],                                            # Deeper
    'VID-001604': [(5.98, 10, 42, 51), (0.05, 1.75, 58, 57), (1.9, 5.9, 49, 39)],               # Goth Babe
    'VID-002252': [(0, 9.1, 54, 54)],                                                           # S.G. Goodman
    'VID-001730': [(0, 10, 53, 53)],                                                            # Yasmin Williams
    'VID-000965': [(0, 10, 32, 31)],                                                            # Billy Strings
    'VID-002441': [(5.82, 8.53, 39, 45), (0.48, 3.05, 42, 43), (3.15, 5.72, 27, 27)],           # Big Thief
    'VID-002397': [(3.52, 6.7, 59, 45), (6.79, 7.72, 38, 33), (0, 1.85, 56, 60)],               # Ty Segall
    'VID-001245': [(5.5, 8.8, 47, 43), (8.88, 10, 44, 45), (2.8, 4.9, 34, 36)],                 # Dinosaur Jr.
    'VID-001546': [(0, 7.15, 31, 31), (7.25, 8, 45, 45)],                                       # Automatic
    'VID-001559': [(3.35, 5.05, 42, 40), (0.38, 3.25, 53, 53), (5.15, 8, 67, 67)],              # Cedric Burnside
    'VID-001539': [(0, 8, 42, 42)],                                                             # 79rs Gang
    'VID-003883': [(0, 1.75, 77, 62), (1.75, 3.45, 62, 38), (3.55, 7.42, 67, 65)],              # Altin Gun
    'VID-003893': [(0, 4, 49, 46), (4, 8, 46, 53)],                                             # Karma Rivera
    'VID-004303': [(4.32, 6.18, 29, 26), (6.28, 7.62, 56, 54), (2.15, 3.7, 67, 59), (0.9, 2.05, 44, 44)],   # Megan Tiller
    'VID-004445': [(4.35, 5.55, 28, 26), (5.65, 6.35, 36, 28), (7.45, 8, 33, 38), (0, 1.12, 59, 56)],        # Cool Kicks
    'VID-001620': [(0, 8, 48, 48)],                                                             # Hurray For The Riff Raff
    'VID-005000': [(0, 1.72, 66, 68), (1.85, 2.7, 34, 49), (2.7, 4.12, 49, 50), (4.22, 6.15, 47, 47), (6.25, 7.42, 65, 66)],   # Chef Sam Smith
}


def run(vid, tall):
    src = P + 'preview_' + vid + '.mp4'; w, h = map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src], text=True).strip().split(',')[:2])
    cw = h * 2 // 3 // 2 * 2; f = []
    for i, (a, b, x0, x1) in enumerate(SHOTS[vid]):
        c = '[0:v]trim=%s:%s,setpts=PTS-STARTPTS' % (a, b)
        if tall: c += ",crop=%d:%d:x='max(0,min(iw-ow,iw*(%s+(%s)*min(1,t/%s))/100-ow/2))':y=0" % (cw, h, x0, x1 - x0, b - a)
        f.append(c + ',setsar=1[s%d]' % i)
    out = P + 'open_' + vid + ('-tall' if tall else '')
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', ';'.join(f) + ';' + ''.join('[s%d]' % i for i in range(len(f))) + 'concat=n=%d:v=1:a=0[v]' % len(f), '-map', '[v]', '-r', '30', '-c:v', 'libx264',
                           '-preset', 'slow', '-crf', '24', '-maxrate', '1300k' if tall else '3000k', '-bufsize', '4000k', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out + '.mp4'])
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', out + '.mp4', '-frames:v', '1', '-q:v', '3', out + '.jpg'])
    return os.path.getsize(out + '.mp4')


if __name__ == '__main__':
    for v in sys.argv[1:] or SHOTS: print(v, 'wide %d KB, tall %d KB' % (run(v, 0) // 1024, run(v, 1) // 1024))
