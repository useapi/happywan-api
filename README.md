# HappyWan API examples (useapi.net)

Runnable Node.js and Python examples for the [HappyWan API](https://useapi.net/docs/api-happywan-v1?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api) by [useapi.net](https://useapi.net/?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api). Make videos with sound on HappyWan, HappyWan Prime, Wan 3.0 and Happy Horse 1.1 through a REST API that runs on your [HappyWan subscription](https://www.happywan.com/subscription) for [HappyWan](https://www.happywan.com) by Alibaba: Free, Standard $12, Pro $36 or Ultra $72 a month (as of December 2026). A video starts from a prompt, from a start and end picture, or from reference images, videos and audio, and the API can edit a video too.

HappyWan, the default model, costs $0.072 a second at 720p on Ultra. Alibaba's own HappyWan API on Model Studio charges $0.10 a second at 720p (as of December 2026). Every model and plan is on the [Prices](https://useapi.net/prices?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api#services=happywan) page.

Each example ships JavaScript and Python implementations (`.mjs` and `.py`) driven by a `prompts.json` you edit. They are batch runners: they submit every prompt in the file and download every result.

| Example | What it does | Tutorial | Tutorial date |
|---|---|---|---|
| [`video/`](./video) | Batch-generate **HappyWan**, **HappyWan Prime**, **Wan 3.0** and **Happy Horse 1.1** videos: from a prompt, from a start and end picture, from reference images, videos and audio, or by editing a video. Local files named in `prompts.json` are uploaded for you | [How to Generate AI Videos with the HappyWan API](https://useapi.net/docs/articles/happywan-api?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api) | December 9, 2026 |

Swap the person or the product in a video you filmed, or restyle it with a prompt: [How to Swap a Person or Product in Your Own Video with AI](https://useapi.net/docs/articles/swap-person-or-product-in-video-api) runs the same clip through Google Flow, HappyWan, Kling and PixVerse, with the price of an 8-second edit and curl for each.

The article in other languages: [中文](https://useapi.net/docs/articles/swap-person-or-product-in-video-api-zh) · [日本語](https://useapi.net/docs/articles/swap-person-or-product-in-video-api-ja) · [Português](https://useapi.net/docs/articles/swap-person-or-product-in-video-api-pt) · [Español](https://useapi.net/docs/articles/swap-person-or-product-in-video-api-es) · [Tiếng Việt](https://useapi.net/docs/articles/swap-person-or-product-in-video-api-vi) · [Bahasa Indonesia](https://useapi.net/docs/articles/swap-person-or-product-in-video-api-id) · [ไทย](https://useapi.net/docs/articles/swap-person-or-product-in-video-api-th).

## Quick start

You need [Node.js](https://nodejs.org) v21 or newer or [Python](https://www.python.org) 3.x (neither has any dependencies to install), a useapi.net [API token](https://useapi.net/docs/start-here/setup-useapi?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api), and a connected [HappyWan account](https://useapi.net/docs/start-here/setup-happywan?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api) (one [$15/month subscription](https://useapi.net/docs/subscription?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api) covers every useapi.net API and 3 HappyWan accounts):

```bash
git clone https://github.com/useapi/happywan-api.git
cd happywan-api/video
node ./happywan.mjs <API_TOKEN>
# or, equivalently, with Python:
python3 ./happywan.py <API_TOKEN>
```

Edit `prompts.json` to queue your own prompts. Every supported parameter is documented on [POST /jobs/video](https://useapi.net/docs/api-happywan-v1/post-happywan-jobs-video?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api).

## MCP server

[![HappyWan MCP connector](https://glama.ai/mcp/connectors/net.useapi/happywan/badges/score.svg)](https://glama.ai/mcp/connectors/net.useapi/happywan)

useapi.net also runs a hosted [Model Context Protocol](https://modelcontextprotocol.io) server for HappyWan, so an AI assistant such as the Claude app, ChatGPT, Claude Code, Cursor or VS Code Copilot can make videos on your HappyWan account. It has 9 tools: make a video from a prompt, frames or reference media, edit a video, upload media, list the account's videos and jobs, and read, tune or remove your connected accounts. Nothing to install or run locally.

- Endpoint: `https://api.useapi.net/v1/happywan/mcp`
- Transport: Streamable HTTP
- Authorization: your useapi.net API token in the `Authorization: Bearer …` header (the Claude app and ChatGPT sign in with OAuth instead), and an account connected with the [HappyWan setup](https://useapi.net/docs/start-here/setup-happywan?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api)
- Listed in the official MCP Registry as `net.useapi/happywan`

Claude Code:

```bash
claude mcp add --transport http useapi-happywan https://api.useapi.net/v1/happywan/mcp --header "Authorization: Bearer YOUR_API_TOKEN"
```

Cursor, VS Code, Windsurf and the full tool list: [HappyWan MCP server docs](https://useapi.net/docs/api-happywan-v1/mcp?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api).

## Use with Claude Code

This repo is also a Claude Code plugin marketplace. The plugin adds the hosted HappyWan MCP server, and reads your token from the `USEAPI_TOKEN` environment variable, so set it before you start Claude Code:

```bash
export USEAPI_TOKEN=user:12345-...      # your useapi.net API token
```

Then, inside Claude Code:

```
/plugin marketplace add useapi/happywan-api
/plugin install happywan@useapi-happywan
```

On Claude Code 2.1.275 or later, `/plugin install happywan --marketplace useapi/happywan-api` does both in one step. Run `/mcp` to check that `useapi-happywan` is connected.

## Use with Gemini CLI

This repo is also a Gemini CLI extension with the same MCP server:

```bash
gemini extensions install https://github.com/useapi/happywan-api
```

The install asks for your useapi.net API token and keeps it in the system keychain. Change it later with `gemini extensions config useapi-happywan`, and check the connection with `gemini mcp list`.

## About useapi.net

[useapi.net](https://useapi.net/?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api) is a third-party REST API for AI services, not affiliated with HappyWan, Alibaba or Sleepless Horizon Technology. The [HappyWan API](https://useapi.net/docs/api-happywan-v1?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api) runs on your HappyWan subscription, so you spend its plan credits instead of paying metered developer-API prices. See the [models](https://useapi.net/docs/api-happywan-v1?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api#models) and the [pricing](https://useapi.net/docs/api-happywan-v1?utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api#pricing).

Is HappyWan working right now? See the [status page](https://useapi.net/status?api=happywan&utm_source=github.com&utm_medium=referral&utm_campaign=happywan-api).

Visit our [Discord Server](https://discord.gg/w28uK3cnmF) or [Telegram Channel](https://t.me/use_api) for any support questions and concerns.

We regularly post guides and tutorials on the [YouTube Channel](https://www.youtube.com/@useapi-net).

## License

The example code in this repository is released under the [MIT License](./LICENSE). It covers the example scripts only, not the useapi.net service or API.
