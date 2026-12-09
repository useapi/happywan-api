# HappyWan video: batch generation with the HappyWan API (Node.js and Python)

Batch-generate HappyWan, HappyWan Prime, Wan 3.0 and Happy Horse 1.1 videos through the [HappyWan API](https://useapi.net/docs/api-happywan-v1?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api) by [useapi.net](https://useapi.net/?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api).

Full walkthrough: **[How to Generate AI Videos with the HappyWan API (Wan 3.0, Happy Horse 1.1)](https://useapi.net/docs/articles/happywan-api?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api)**, December 9, 2026

`happywan.mjs` (Node.js) and `happywan.py` (Python) do the same thing. Each reads its prompts from `prompts.json`, uploads any local file a prompt names with [POST /assets](https://useapi.net/docs/api-happywan-v1/post-happywan-assets?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api), sends every video to [POST /jobs/video](https://useapi.net/docs/api-happywan-v1/post-happywan-jobs-video?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api) in async mode, polls [GET /jobs/`jobid`](https://useapi.net/docs/api-happywan-v1/get-happywan-jobs-jobid?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api) every 15 seconds, and saves every finished MP4 next to `prompts.json` as `happywan-<prompt>-<video>.mp4`.

## Prerequisites

- [Node.js](https://nodejs.org) v21 or newer (no dependencies to install, it uses the built-in `fetch`), or [Python](https://www.python.org) 3.x (standard library only)
- A useapi.net [API token](https://useapi.net/docs/start-here/setup-useapi?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api)
- At least one connected [HappyWan account](https://useapi.net/docs/start-here/setup-happywan?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api)

## Usage

```bash
node ./happywan.mjs <API_TOKEN> [EMAIL] [PROMPTS_FILE]
python3 ./happywan.py <API_TOKEN> [EMAIL] [PROMPTS_FILE]
```

`EMAIL` is optional: left out, the API picks one of your HappyWan accounts that isn't busy and has enough credits. Pass `""` to skip it and still give a `PROMPTS_FILE`, which defaults to `prompts.json` next to the script. When every account is busy the API answers `429`, and the script waits 15 seconds and sends the prompt again.

## Prompts

`prompts.json` is an array of request bodies for [POST /jobs/video](https://useapi.net/docs/api-happywan-v1/post-happywan-jobs-video?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api). Everything is optional and falls back to the API defaults: the `happywan` model, 5 seconds, 16:9, 720p, one video. The models are `happywan`, `happywan-prime`, `wan3.0` and `happyhorse1.1`. HappyWan Prime, `1080p` and 2 to 4 videos per request need a paid HappyWan plan.

- **First and last frame:** set `firstFrame` (and optionally `lastFrame`) to a local image path.
- **References:** set `referenceImages`, `referenceVideos` or `referenceAudios` to a list of local paths, and point at them in the prompt as `@image_1`, `@video_1` or `@audio_1`. Happy Horse 1.1 takes reference images only.
- **Edit a video:** set `sourceVideo` to a local video path and say in `prompt` what to change.

The script uploads each local file first and sends its `assetId` instead. An upload belongs to one HappyWan account, so the script sends every upload of a prompt, and the video itself, to the same account. A value that is not a local file is sent as it is, so you can also paste an `assetId` you uploaded before. Local files in `prompts.json` are inputs **you** supply: none are included in this repo.

---

Support: [Discord](https://discord.gg/w28uK3cnmF) · [Telegram](https://t.me/use_api) · [YouTube](https://www.youtube.com/@useapi-net)
