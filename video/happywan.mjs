#!/usr/bin/env node
// Batch-generate HappyWan videos through the HappyWan API by useapi.net.
// Docs: https://useapi.net/docs/api-happywan-v1
//
// Usage: node ./happywan.mjs <API_TOKEN> [EMAIL] [PROMPTS_FILE]
//
// Reads prompts.json, uploads any local files it names (POST /assets), submits every video
// (POST /jobs/video, async), polls each job (GET /jobs/{jobid}) and downloads every finished MP4.

import { readFile, writeFile, stat } from 'node:fs/promises'
import { basename, dirname, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const API = 'https://api.useapi.net/v1/happywan'
const POLL_SECONDS = 15

const [token, emailArg, promptsArg] = process.argv.slice(2)
if (!token) {
  console.error('Usage: node ./happywan.mjs <API_TOKEN> [EMAIL] [PROMPTS_FILE]')
  process.exit(1)
}
const promptsFile = resolve(promptsArg ?? fileURLToPath(new URL('./prompts.json', import.meta.url)))
const auth = { Authorization: `Bearer ${token}` }
const sleep = s => new Promise(r => setTimeout(r, s * 1000))

const MIME = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif',
  '.bmp': 'image/bmp', '.tif': 'image/tiff', '.tiff': 'image/tiff', '.heic': 'image/heic', '.heif': 'image/heif',
  '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
}
// Fields that take media ids from POST /assets. A local file path in prompts.json is uploaded first.
const SINGLE = ['firstFrame', 'lastFrame', 'sourceVideo']
const LISTS = ['referenceImages', 'referenceVideos', 'referenceAudios']

const isFile = async p => { try { return (await stat(p)).isFile() } catch { return false } }

// An upload belongs to one HappyWan account, so every upload and the video that uses them go to the same account.
const upload = async (path, email) => {
  const type = MIME[extname(path).toLowerCase()]
  if (!type) throw new Error(`${path}: unknown file type, use one of ${Object.keys(MIME).join(' ')}`)
  const query = new URLSearchParams({ filename: basename(path), ...(email ? { email } : {}) })
  const res = await fetch(`${API}/assets?${query}`, { method: 'POST', headers: { ...auth, 'Content-Type': type }, body: await readFile(path) })
  const body = await res.json()
  if (!res.ok) throw new Error(`POST /assets ${path}: ${res.status} ${JSON.stringify(body)}`)
  console.log(`  uploaded ${path} -> assetId ${body.assetId} on ${body.email}`)
  return body
}

// Replace local file paths with asset ids. Returns the request body and the account the uploads landed on.
const prepare = async (item, baseDir) => {
  const body = { ...item }
  let email = body.email ?? emailArg
  const toId = async value => {
    const path = resolve(baseDir, value)
    if (!(await isFile(path))) return value // already a media id
    const asset = await upload(path, email)
    email = asset.email
    return asset.assetId
  }
  for (const key of SINGLE) if (typeof body[key] === 'string') body[key] = await toId(body[key])
  for (const key of LISTS) if (Array.isArray(body[key])) {
    const ids = []
    for (const v of body[key]) ids.push(await toId(v))
    body[key] = ids
  }
  if (email) body.email = email
  return body
}

// POST /jobs/video in async mode. 429 means every account is busy: wait and send it again.
const submit = async body => {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`${API}/jobs/video`, { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, async: true }) })
    const job = await res.json()
    if (res.status === 429 && attempt < 20) {
      console.log(`  429, every account is busy: waiting ${POLL_SECONDS} s (${attempt})`)
      await sleep(POLL_SECONDS)
      continue
    }
    if (!res.ok) throw new Error(`POST /jobs/video: ${res.status} ${JSON.stringify(job)}`)
    return job
  }
}

const poll = async jobid => {
  for (;;) {
    const res = await fetch(`${API}/jobs/${encodeURIComponent(jobid)}`, { headers: auth })
    const job = await res.json()
    if (!res.ok) throw new Error(`GET /jobs: ${res.status} ${JSON.stringify(job)}`)
    if (job.status === 'completed' || job.status === 'failed') return job
    await sleep(POLL_SECONDS)
  }
}

const download = async (url, file) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`download ${url}: ${res.status}`)
  await writeFile(file, Buffer.from(await res.arrayBuffer()))
}

const main = async () => {
  const items = JSON.parse(await readFile(promptsFile, 'utf8'))
  const baseDir = dirname(promptsFile)
  console.log(`${items.length} prompt(s) from ${promptsFile}`)

  const jobs = []
  for (const [i, item] of items.entries()) {
    console.log(`#${i + 1} ${item.model ?? 'happywan'}: ${(item.prompt ?? '').slice(0, 70)}`)
    try {
      const job = await submit(await prepare(item, baseDir))
      console.log(`  job ${job.jobid} on ${job.email}, ${job.status}`)
      jobs.push({ i, jobid: job.jobid })
    } catch (e) {
      console.error(`  ${e.message}`)
    }
  }

  await Promise.all(jobs.map(async ({ i, jobid }) => {
    const job = await poll(jobid)
    if (job.status === 'failed') return console.error(`#${i + 1} failed: ${job.error?.code} ${job.error?.message}`)
    for (const [n, out] of job.result.outputs.entries()) {
      const file = resolve(baseDir, `happywan-${i + 1}-${n + 1}.mp4`)
      await download(out.resultVideoUrl, file)
      console.log(`#${i + 1} done: ${file}`)
    }
    for (const w of job.warnings ?? []) console.log(`#${i + 1} warning: ${w}`)
  }))
}

main().catch(e => { console.error(e.message); process.exit(1) })
