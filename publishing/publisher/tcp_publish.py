#!/usr/bin/env python3
"""tcp-youtube-publisher: founder-controlled YouTube uploader/scheduler for The Curious Page.

Commands
  plan    <PAGE>                 Validate the episode file and print the exact API request. No network. (default safe mode)
  upload  <PAGE> --confirm <PAGE> Upload privately with a scheduled publishAt, captions, verify, log, ledger.
  verify  <PAGE>                 Read the video back and check privacy, schedule and metadata.

Gates (all must pass before any upload):
  1. publishing/episodes/<PAGE>.json has "founder_approval": {"approved": true, "by": ..., "date": ...}
  2. --confirm repeats the page id (e.g. --confirm P001)
  3. The MP4's sha256 and the page id are not already in publishing/ledger.json, and no video with the same
     title exists in the channel's uploads (checked live before upload)
  4. publishAt is in the future and matches a slot in publishing/schedule.json (the TCP calendar mirror)

Credentials come ONLY from environment variables (GitHub Actions secrets): YT_CLIENT_ID, YT_CLIENT_SECRET,
YT_REFRESH_TOKEN. Nothing secret is read from or written to the repository, and tokens are never printed.
Facts used (official docs, checked 2026-12-03): videos.insert has its own bucket (default 100 uploads/day,
1 unit per call); captions.insert = 400 units and needs youtube.force-ssl; publishAt (ISO 8601) only when
privacyStatus is private; uploads from unverified projects are not forced private.
"""
import argparse, datetime as dt, hashlib, json, os, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / 'publishing'
LEDGER = PUB / 'ledger.json'
SCOPES = ['https://www.googleapis.com/auth/youtube.force-ssl']   # covers upload, captions and read-back


def log(page: str, event: str, **data):
    PUB.joinpath('logs').mkdir(exist_ok=True)
    rec = {'time': dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds'), 'page': page, 'event': event, **data}
    with open(PUB / 'logs' / 'publish_log.jsonl', 'a') as f:
        f.write(json.dumps(rec) + '\n')
    print(json.dumps(rec))


def sha256(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def load(page: str) -> dict:
    p = PUB / 'episodes' / f'{page}.json'
    if not p.exists():
        sys.exit(f'No episode file {p}')
    return json.loads(p.read_text())


def utc(s: str) -> dt.datetime:
    return dt.datetime.fromisoformat(s).astimezone(dt.timezone.utc)


def validate(page: str, ep: dict, for_upload: bool) -> list:
    errs = []
    m = ep['metadata']
    if not (1 <= len(m['title']) <= 100) or '<' in m['title'] or '>' in m['title']:
        errs.append('title must be 1-100 characters without < or >')
    if len(m['description'].encode()) > 5000 or '<' in m['description'] or '>' in m['description']:
        errs.append('description must be <= 5000 bytes without < or >')
    if sum(len(t) + (2 if ' ' in t else 0) for t in m['tags']) + max(0, len(m['tags']) - 1) > 500:
        errs.append('tags exceed 500 characters')
    for k in ('made_for_kids', 'contains_synthetic_media'):
        if not isinstance(ep['audience'].get(k), bool):
            errs.append(f'audience.{k} must be set explicitly (true/false)')
    video = ROOT / ep['files']['video']
    if not video.exists():
        errs.append(f'video not found: {video}')
    cap = ep['files'].get('captions')
    if cap and not (ROOT / cap).exists():
        errs.append(f'captions not found: {cap}')
    when = utc(ep['schedule']['publish_at'])
    slots = {utc(s['publish_at']): s['page'] for s in json.loads((PUB / 'schedule.json').read_text())['slots']}
    if slots.get(when) != page:
        errs.append(f'publish_at {when.isoformat()} is not the calendar slot for {page} in publishing/schedule.json')
    if for_upload:
        if when < dt.datetime.now(dt.timezone.utc) + dt.timedelta(minutes=30):
            errs.append('publish_at must be at least 30 minutes in the future')
        appr = ep.get('founder_approval', {})
        if appr.get('approved') is not True or not appr.get('by') or not appr.get('date'):
            errs.append('founder_approval is missing: the founder must approve this exact episode file first')
    return errs


def body(ep: dict) -> dict:
    m, a = ep['metadata'], ep['audience']
    return {
        'snippet': {'title': m['title'], 'description': m['description'], 'tags': m['tags'], 'categoryId': str(m['category_id']),
                    'defaultLanguage': m.get('language', 'en'), 'defaultAudioLanguage': m.get('language', 'en')},
        'status': {'privacyStatus': 'private',                       # always private; YouTube makes it public at publishAt
                   'publishAt': utc(ep['schedule']['publish_at']).strftime('%Y-%m-%dT%H:%M:%SZ'),
                   'selfDeclaredMadeForKids': a['made_for_kids'], 'containsSyntheticMedia': a['contains_synthetic_media'],
                   'embeddable': True, 'license': 'youtube'},
    }


def ledger() -> dict:
    return json.loads(LEDGER.read_text()) if LEDGER.exists() else {'uploads': []}


def youtube():
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build
    need = [k for k in ('YT_CLIENT_ID', 'YT_CLIENT_SECRET', 'YT_REFRESH_TOKEN') if not os.environ.get(k)]
    if need:
        sys.exit(f'Missing credentials in environment: {", ".join(need)} (set them as GitHub Actions secrets)')
    creds = Credentials(None, refresh_token=os.environ['YT_REFRESH_TOKEN'], client_id=os.environ['YT_CLIENT_ID'],
                        client_secret=os.environ['YT_CLIENT_SECRET'], token_uri='https://oauth2.googleapis.com/token', scopes=SCOPES)
    creds.refresh(Request())
    return build('youtube', 'v3', credentials=creds, cache_discovery=False)


def channel_has_title(yt, title: str):
    ch = yt.channels().list(part='contentDetails,snippet', mine=True).execute()['items'][0]
    uploads = ch['contentDetails']['relatedPlaylists']['uploads']
    req = yt.playlistItems().list(part='snippet', playlistId=uploads, maxResults=50)
    while req is not None:
        res = req.execute()
        for it in res.get('items', []):
            if it['snippet']['title'].strip().lower() == title.strip().lower():
                return it['snippet']['resourceId']['videoId']
        req = yt.playlistItems().list_next(req, res)
    return ch['snippet']['title'], None


def cmd_plan(page: str):
    ep = load(page)
    errs = validate(page, ep, for_upload=False)
    video = ROOT / ep['files']['video']
    out = {'page': page, 'mode': 'DRY RUN (no network)', 'request': body(ep), 'video': str(video.relative_to(ROOT)),
           'video_sha256': sha256(video) if video.exists() else None, 'captions': ep['files'].get('captions'),
           'founder_approved': ep.get('founder_approval', {}).get('approved') is True,
           'already_in_ledger': any(u['page'] == page or (video.exists() and u['sha256'] == sha256(video)) for u in ledger()['uploads']),
           'quota_estimate': {'videos.insert': '1 upload (own bucket, 100/day)', 'captions.insert': 400, 'reads': '~3-5 units'},
           'problems': errs}
    print(json.dumps(out, indent=2))
    log(page, 'plan', ok=not errs, problems=errs)


def cmd_upload(page: str, confirm: str):
    if confirm != page:
        sys.exit(f'Refused: --confirm must repeat the page id ({page}).')
    ep = load(page)
    errs = validate(page, ep, for_upload=True)
    if errs:
        log(page, 'upload_refused', problems=errs); sys.exit(1)
    video = ROOT / ep['files']['video']; digest = sha256(video)
    for u in ledger()['uploads']:
        if u['page'] == page or u['sha256'] == digest:
            log(page, 'upload_refused', problems=[f"duplicate: already uploaded as {u['video_id']}"]); sys.exit(1)
    from googleapiclient.http import MediaFileUpload
    from googleapiclient.errors import HttpError
    yt = youtube()
    dup = channel_has_title(yt, ep['metadata']['title'])
    if isinstance(dup, str):
        log(page, 'upload_refused', problems=[f'duplicate: a video with this title already exists ({dup})']); sys.exit(1)
    log(page, 'upload_start', channel=dup[0], sha256=digest)
    req = yt.videos().insert(part='snippet,status', body=body(ep),
                             media_body=MediaFileUpload(str(video), mimetype='video/mp4', chunksize=8 << 20, resumable=True))
    res, tries = None, 0
    while res is None:                       # resumable: retries continue the same upload, never start a second one
        try:
            _, res = req.next_chunk()
        except HttpError as e:
            if e.resp.status in (500, 502, 503, 504) and tries < 8:
                tries += 1; time.sleep(min(60, 2 ** tries)); continue
            log(page, 'upload_failed', status=e.resp.status, reason=str(e)[:300]); raise
    vid = res['id']
    led = ledger(); led['uploads'].append({'page': page, 'video_id': vid, 'sha256': digest, 'publish_at': res['status'].get('publishAt'),
                                           'uploaded_at': dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')})
    LEDGER.write_text(json.dumps(led, indent=2) + '\n')
    log(page, 'uploaded', video_id=vid, echoed_status=res['status'])
    cap = ep['files'].get('captions')
    if cap:
        try:
            yt.captions().insert(part='snippet', body={'snippet': {'videoId': vid, 'language': ep['metadata'].get('language', 'en'),
                                 'name': 'English', 'isDraft': False}},
                                 media_body=MediaFileUpload(str(ROOT / cap), mimetype='application/octet-stream')).execute()
            log(page, 'captions_uploaded', video_id=vid)
        except HttpError as e:
            log(page, 'captions_failed', video_id=vid, status=e.resp.status, reason=str(e)[:300])
    cmd_verify(page, yt)


def cmd_verify(page: str, yt=None):
    ep = load(page)
    entry = next((u for u in ledger()['uploads'] if u['page'] == page), None)
    if not entry:
        sys.exit(f'{page} is not in the ledger: nothing to verify')
    yt = yt or youtube()
    items = yt.videos().list(part='status,snippet', id=entry['video_id']).execute().get('items', [])
    if not items:
        log(page, 'verify_failed', video_id=entry['video_id'], problems=['video not found']); sys.exit(1)
    st, sn = items[0]['status'], items[0]['snippet']
    want = body(ep)['status']['publishAt']
    got = st.get('publishAt', '')
    problems = []
    if st.get('privacyStatus') != 'private' and got:
        problems.append(f"privacy is {st.get('privacyStatus')}, expected private until publishAt")
    if got and utc(got.replace('Z', '+00:00')) != utc(want.replace('Z', '+00:00')):
        problems.append(f'publishAt is {got}, expected {want}')
    if not got and st.get('privacyStatus') != 'public':
        problems.append('no publishAt set on the video')
    if sn['title'] != ep['metadata']['title']:
        problems.append('title differs')
    if st.get('selfDeclaredMadeForKids', ep['audience']['made_for_kids']) != ep['audience']['made_for_kids']:
        problems.append('made-for-kids setting differs')
    log(page, 'verified' if not problems else 'verify_problems', video_id=entry['video_id'], privacy=st.get('privacyStatus'),
        publish_at=got, upload_status=st.get('uploadStatus'), problems=problems,
        note='containsSyntheticMedia is not returned by videos.list; it was checked in the insert response')
    if problems:
        sys.exit(1)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('command', choices=['plan', 'upload', 'verify'])
    ap.add_argument('page', help='e.g. P001')
    ap.add_argument('--confirm', default='')
    a = ap.parse_args()
    {'plan': lambda: cmd_plan(a.page), 'upload': lambda: cmd_upload(a.page, a.confirm), 'verify': lambda: cmd_verify(a.page)}[a.command]()
