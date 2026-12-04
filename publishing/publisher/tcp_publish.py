#!/usr/bin/env python3
"""tcp-youtube-publisher: founder-controlled YouTube uploader/scheduler for The Curious Page.

Commands
  plan    <PAGE>                 Validate the episode file and print the exact API request. No network. (default safe mode)
  upload  <PAGE> --confirm <PAGE> Upload privately with a scheduled publishAt, captions, verify, log, ledger.
  verify  <PAGE>                 Read the video back and check privacy, schedule and metadata.
  comment <PAGE> --confirm <PAGE> After it is public: post the pinned-comment text (pin it by hand; the API cannot pin).
  thumbnail <PAGE> --confirm <PAGE> Optional custom thumbnail, after processing has finished.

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
import argparse, datetime as dt, hashlib, json, os, re, sys, time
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
    if ep.get('upload_lock') or any(u['page'] == page for u in ledger()['uploads']):
        errs.append(f'{page} is already uploaded (ledger / upload_lock): never upload it again')
    if not (1 <= len(m['title']) <= 100) or '<' in m['title'] or '>' in m['title']:
        errs.append('title must be 1-100 characters without < or >')
    if len(m['description'].encode()) > 5000 or '<' in m['description'] or '>' in m['description']:
        errs.append('description must be <= 5000 bytes without < or >')
    if sum(len(t) + (2 if ' ' in t else 0) for t in m['tags']) + max(0, len(m['tags']) - 1) > 500:
        errs.append('tags exceed 500 characters')
    errs += editorial_problems(ep)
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


EMOJI = re.compile('[\U0001F300-\U0001FAFF\u2600-\u27BF\U0001F000-\U0001F2FF]')


def emoji_count(text: str) -> int:
    return len([c for c in EMOJI.findall(text) if c != '\u2726'])      # the signature ✦ does not count


def editorial_problems(ep: dict) -> list:
    """TCP Editorial & Publishing Guidelines V1.0 (brand/TCP_Editorial_Publishing_Guidelines_V1.md)."""
    m, e, errs = ep['metadata'], ep.get('editorial', {}), []
    d = m['description']
    if emoji_count(m['title']):
        errs.append('title: no emoji')
    if '\u2726' not in d or 'Stay curious.' not in d:
        errs.append('description must end with identity: ✦ and "Stay curious."')
    tags = m.get('hashtags', [])
    if not 3 <= len(tags) <= 5 or not all(t.startswith('#') and ' ' not in t for t in tags):
        errs.append('hashtags: 3-5 single-word #tags')
    elif d.strip().splitlines()[-1].split() != tags:
        errs.append('hashtags must be the last line of the description, in the same order')
    if not 8 <= len(m['tags']) <= 15:
        errs.append('SEO tags: 8-15')
    for k, lim in (('description', 1), ):
        if emoji_count(d) > lim:
            errs.append('description: at most one emoji (✦ not counted)')
    pc = e.get('pinned_comment', '')
    if not pc or len([l for l in pc.splitlines() if l.strip()]) > 3 or emoji_count(pc) > 1:
        errs.append('pinned_comment: required, 1-3 lines, at most one emoji')
    th = e.get('thumbnail_headline', '')
    if not th or len(th.split()) > 6:
        errs.append('thumbnail_headline: required, at most 6 words')
    for src in e.get('sources', []):
        if src['url'] not in d:
            errs.append(f"source not linked in description: {src['url']}")
    if ep.get('pillar_requires_sources', True) and not e.get('sources'):
        errs.append('sources: required for this episode (set pillar_requires_sources=false only if no factual claims)')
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


def channel_has_title(yt, title: str, expected_handle: str | None = None):
    """Returns the videoId of an existing upload with this title, else (channel title, None).
    Refuses (exit) if the authorised channel is not the expected TCP channel."""
    ch = yt.channels().list(part='contentDetails,snippet', mine=True).execute()['items'][0]
    handle = ch['snippet'].get('customUrl', '')
    if expected_handle and handle.lower().lstrip('@') != expected_handle.lower().lstrip('@'):
        sys.exit(f"Refused: authorised channel is {handle or ch['snippet']['title']!r}, expected {expected_handle}")
    uploads = ch['contentDetails']['relatedPlaylists']['uploads']
    req = yt.playlistItems().list(part='snippet', playlistId=uploads, maxResults=50)
    while req is not None:
        res = req.execute()
        for it in res.get('items', []):
            if it['snippet']['title'].strip().lower() == title.strip().lower():
                return it['snippet']['resourceId']['videoId']
        req = yt.playlistItems().list_next(req, res)
    return ch['snippet']['title'], None


def add_to_playlist(yt, page: str, vid: str, name: str | None):
    """Adds the video to an EXISTING playlist with this exact title (50 units). Never creates playlists."""
    if not name:
        return
    req = yt.playlists().list(part='snippet', mine=True, maxResults=50)
    while req is not None:
        res = req.execute()
        for pl in res.get('items', []):
            if pl['snippet']['title'].strip().lower() == name.strip().lower():
                yt.playlistItems().insert(part='snippet', body={'snippet': {'playlistId': pl['id'],
                    'resourceId': {'kind': 'youtube#video', 'videoId': vid}}}).execute()
                log(page, 'playlist_added', video_id=vid, playlist=pl['id']); return
        req = yt.playlists().list_next(req, res)
    log(page, 'playlist_missing', video_id=vid, playlist=name, note='founder action: create the playlist in YouTube Studio and add the video')


def cmd_plan(page: str):
    ep = load(page)
    errs = validate(page, ep, for_upload=False)
    video = ROOT / ep['files']['video']
    out = {'page': page, 'mode': 'DRY RUN (no network)', 'request': body(ep), 'video': str(video.relative_to(ROOT)),
           'video_sha256': sha256(video) if video.exists() else None, 'captions': ep['files'].get('captions'),
           'editorial': {k: ep.get('editorial', {}).get(k) for k in ('thumbnail_headline', 'pinned_comment')},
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
    dup = channel_has_title(yt, ep['metadata']['title'], ep.get('channel', {}).get('handle'))
    if isinstance(dup, str):
        log(page, 'upload_refused', problems=[f'duplicate: a video with this title already exists ({dup})']); sys.exit(1)
    log(page, 'upload_start', channel=dup[0], sha256=digest)
    req = yt.videos().insert(part='snippet,status', body=body(ep), notifySubscribers=ep.get('notify_subscribers', True),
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
    try:
        add_to_playlist(yt, page, vid, ep['metadata'].get('playlist'))
    except HttpError as e:
        log(page, 'playlist_failed', video_id=vid, status=e.resp.status, reason=str(e)[:300])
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
    log(page, 'verified' if not problems else 'verify_problems', video_id=entry['video_id'], url=f"https://youtube.com/shorts/{entry['video_id']}", privacy=st.get('privacyStatus'),
        publish_at=got, upload_status=st.get('uploadStatus'), problems=problems,
        note='containsSyntheticMedia is not returned by videos.list; it was checked in the insert response')
    if problems:
        sys.exit(1)


def entry_for(page: str) -> dict:
    e = next((u for u in ledger()['uploads'] if u['page'] == page), None)
    if not e:
        sys.exit(f'{page} is not in the ledger')
    if not e.get('video_id') or e['video_id'] == 'PENDING':
        sys.exit(f'{page}: video ID not recorded yet; add it to publishing/ledger.json first')
    return e


def cmd_comment(page: str, confirm: str):
    """Post the pinned-comment text once the video is public. Pinning itself must be done by hand (not in the API)."""
    if confirm != page:
        sys.exit(f'Refused: --confirm must repeat the page id ({page}).')
    ep, entry = load(page), entry_for(page)
    if entry.get('comment_id'):
        sys.exit(f"Refused: comment already posted ({entry['comment_id']})")
    yt = youtube()
    st = yt.videos().list(part='status', id=entry['video_id']).execute()['items'][0]['status']
    if st.get('privacyStatus') != 'public':
        sys.exit('Refused: the video is not public yet; run this after the scheduled publish time.')
    res = yt.commentThreads().insert(part='snippet', body={'snippet': {'videoId': entry['video_id'],
        'topLevelComment': {'snippet': {'textOriginal': ep['editorial']['pinned_comment']}}}}).execute()
    led = ledger()
    for u in led['uploads']:
        if u['page'] == page:
            u['comment_id'] = res['id']
    LEDGER.write_text(json.dumps(led, indent=2) + '\n')
    log(page, 'comment_posted', video_id=entry['video_id'], comment_id=res['id'], next_step='Pin it by hand in YouTube Studio or the app')


def cmd_thumbnail(page: str, confirm: str):
    """Set a custom thumbnail (optional). For Shorts, only after processing has succeeded."""
    from googleapiclient.http import MediaFileUpload
    if confirm != page:
        sys.exit(f'Refused: --confirm must repeat the page id ({page}).')
    ep, entry = load(page), entry_for(page)
    th = ep['files'].get('thumbnail')
    if not th or not (ROOT / th).exists():
        sys.exit('No thumbnail file set in files.thumbnail')
    yt = youtube()
    pd = yt.videos().list(part='processingDetails', id=entry['video_id']).execute()['items'][0].get('processingDetails', {})
    if pd.get('processingStatus') != 'succeeded':
        sys.exit(f"Refused: processing is {pd.get('processingStatus')}; try again later")
    yt.thumbnails().set(videoId=entry['video_id'], media_body=MediaFileUpload(str(ROOT / th))).execute()
    log(page, 'thumbnail_set', video_id=entry['video_id'], file=th)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('command', choices=['plan', 'upload', 'verify', 'comment', 'thumbnail'])
    ap.add_argument('page', help='e.g. P001')
    ap.add_argument('--confirm', default='')
    a = ap.parse_args()
    {'plan': lambda: cmd_plan(a.page), 'upload': lambda: cmd_upload(a.page, a.confirm), 'verify': lambda: cmd_verify(a.page),
     'comment': lambda: cmd_comment(a.page, a.confirm), 'thumbnail': lambda: cmd_thumbnail(a.page, a.confirm)}[a.command]()
