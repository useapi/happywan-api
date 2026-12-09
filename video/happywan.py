#!/usr/bin/env python3
"""Batch-generate HappyWan videos through the HappyWan API by useapi.net.
Docs: https://useapi.net/docs/api-happywan-v1

Usage: python3 ./happywan.py <API_TOKEN> [EMAIL] [PROMPTS_FILE]

Reads prompts.json, uploads any local files it names (POST /assets), submits every video
(POST /jobs/video, async), polls each job (GET /jobs/{jobid}) and downloads every finished MP4.
Standard library only.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

API = 'https://api.useapi.net/v1/happywan'
POLL_SECONDS = 15

MIME = {
    '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif',
    '.bmp': 'image/bmp', '.tif': 'image/tiff', '.tiff': 'image/tiff', '.heic': 'image/heic', '.heif': 'image/heif',
    '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
}
# Fields that take media ids from POST /assets. A local file path in prompts.json is uploaded first.
SINGLE = ['firstFrame', 'lastFrame', 'sourceVideo']
LISTS = ['referenceImages', 'referenceVideos', 'referenceAudios']

if len(sys.argv) < 2:
    sys.exit('Usage: python3 ./happywan.py <API_TOKEN> [EMAIL] [PROMPTS_FILE]')
TOKEN = sys.argv[1]
EMAIL_ARG = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] else None
PROMPTS_FILE = os.path.abspath(sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'prompts.json'))


def call(method, url, body=None, content_type=None):
    """Returns (status, parsed JSON answer)."""
    headers = {'Authorization': f'Bearer {TOKEN}'}
    if content_type:
        headers['Content-Type'] = content_type
    req = urllib.request.Request(url, data=body, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req) as res:
            return res.status, json.loads(res.read() or b'{}')
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b'{}')


def upload(path, email):
    """An upload belongs to one HappyWan account, so every upload and the video that uses them go to the same account."""
    mime = MIME.get(os.path.splitext(path)[1].lower())
    if not mime:
        raise RuntimeError(f'{path}: unknown file type, use one of {" ".join(MIME)}')
    query = {'filename': os.path.basename(path)}
    if email:
        query['email'] = email
    with open(path, 'rb') as f:
        status, body = call('POST', f'{API}/assets?{urllib.parse.urlencode(query)}', f.read(), mime)
    if status >= 300:
        raise RuntimeError(f'POST /assets {path}: {status} {json.dumps(body)}')
    print(f'  uploaded {path} -> assetId {body["assetId"]} on {body["email"]}')
    return body


def prepare(item, base_dir):
    """Replace local file paths with asset ids."""
    body = dict(item)
    email = body.get('email') or EMAIL_ARG

    def to_id(value):
        nonlocal email
        path = os.path.join(base_dir, value)
        if not os.path.isfile(path):
            return value  # already a media id
        asset = upload(path, email)
        email = asset['email']
        return asset['assetId']

    for key in SINGLE:
        if isinstance(body.get(key), str):
            body[key] = to_id(body[key])
    for key in LISTS:
        if isinstance(body.get(key), list):
            body[key] = [to_id(v) for v in body[key]]
    if email:
        body['email'] = email
    return body


def submit(body):
    """POST /jobs/video in async mode. 429 means every account is busy: wait and send it again."""
    data = json.dumps({**body, 'async': True}).encode()
    for attempt in range(1, 21):
        status, job = call('POST', f'{API}/jobs/video', data, 'application/json')
        if status == 429 and attempt < 20:
            print(f'  429, every account is busy: waiting {POLL_SECONDS} s ({attempt})')
            time.sleep(POLL_SECONDS)
            continue
        if status >= 300:
            raise RuntimeError(f'POST /jobs/video: {status} {json.dumps(job)}')
        return job


def poll(jobid):
    while True:
        status, job = call('GET', f'{API}/jobs/{urllib.parse.quote(jobid, safe="")}')
        if status >= 300:
            raise RuntimeError(f'GET /jobs: {status} {json.dumps(job)}')
        if job['status'] in ('completed', 'failed'):
            return job
        time.sleep(POLL_SECONDS)


def main():
    with open(PROMPTS_FILE, encoding='utf-8') as f:
        items = json.load(f)
    base_dir = os.path.dirname(PROMPTS_FILE)
    print(f'{len(items)} prompt(s) from {PROMPTS_FILE}')

    jobs = []
    for i, item in enumerate(items):
        print(f'#{i + 1} {item.get("model", "happywan")}: {item.get("prompt", "")[:70]}')
        try:
            job = submit(prepare(item, base_dir))
            print(f'  job {job["jobid"]} on {job["email"]}, {job["status"]}')
            jobs.append((i, job['jobid']))
        except RuntimeError as e:
            print(f'  {e}', file=sys.stderr)

    # One job at a time: a video takes minutes, and every job keeps rendering while we wait on another.
    for i, jobid in jobs:
        job = poll(jobid)
        if job['status'] == 'failed':
            err = job.get('error') or {}
            print(f'#{i + 1} failed: {err.get("code")} {err.get("message")}', file=sys.stderr)
            continue
        for n, out in enumerate(job['result']['outputs']):
            file = os.path.join(base_dir, f'happywan-{i + 1}-{n + 1}.mp4')
            urllib.request.urlretrieve(out['resultVideoUrl'], file)
            print(f'#{i + 1} done: {file}')
        for w in job.get('warnings') or []:
            print(f'#{i + 1} warning: {w}')


if __name__ == '__main__':
    main()
