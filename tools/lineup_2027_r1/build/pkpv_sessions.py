"""Dec 12 (Zale 22:47): a session video's picture is a photo from that session or a frame of a session video, never a stage photo.
focus.js's PKPV map (Nov 14, 'the chosen festival photo for that act and year') swaps a YouTube or Vimeo still for an act-year photo
anywhere on the site, the shared player included. Those photos are stage photos, so this drops every SESSION video from PKPV.
A video is a session when the Video Ledger index (stream/video_find_index.csv) puts it in a session series or at a session place-year
(PLY kind 'session'). Rerun after Video Catalog adds rows; it only removes. Log: stream/pkpv_session_drops_dec12.csv."""
import csv, json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
ROOT = HERE + '../../../'
IDX = list(csv.DictReader(open(HERE + 'stream/video_find_index.csv', encoding='utf-8-sig')))
PLY = {r['ply_id']: r for r in csv.DictReader(open(HERE + 'stream/PLY_draft_v4_ids.csv', encoding='utf-8-sig'))}
SES = ('slab', 'kexp', 'pumphouse', 'on the farm', 'edge', 'old growth', 'luna', 'logging road', 'live and breathing', 'natural beardy')
def sess(r):
    return PLY.get(r['ply_id'], {}).get('kind') == 'session' or any(w in (r['series_name'] + ' ' + r['place_that_year']).lower() for w in SES)
byyt, byth = {}, {}
for r in IDX:
    if r['youtube_id']: byyt.setdefault(r['youtube_id'], []).append(r)
    if r['thumb_url']: byth.setdefault(r['thumb_url'], []).append(r)
fp = ROOT + 'focus.js'
L = open(fp, encoding='utf-8').read().split('\n')
i = L[1].index('window.PKPV=') + len('window.PKPV=')
pk, end = json.JSONDecoder().raw_decode(L[1][i:])
log = []
for k, rows in (('yt', byyt), ('vm', byth)):
    for key in list(pk[k]):
        rs = [r for r in rows.get(key, []) if sess(r)]
        if rs:
            r = rs[0]
            log.append([k, key, pk[k][key], r['vid'], r['subject_name'], r['year'], r['series_name'], r['place_that_year']])
            del pk[k][key]
L[1] = L[1][:i] + json.dumps(pk, ensure_ascii=False, separators=(',', ':')) + L[1][i + end:]
open(fp, 'w', encoding='utf-8').write('\n'.join(L))
if log:   # a rerun that drops nothing keeps the first run's log
    with open(HERE + 'stream/pkpv_session_drops_dec12.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(['kind', 'key', 'photo_was', 'vid', 'act', 'year', 'series', 'place']); w.writerows(log)
print('PKPV session videos dropped:', len(log), '| left:', len(pk['yt']), 'YouTube,', len(pk['vm']), 'Vimeo')
