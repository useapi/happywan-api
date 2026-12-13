# HappyWan via useapi.net

This extension connects the hosted useapi.net HappyWan MCP server (`useapi-happywan`, 9 tools). The tools make HappyWan, HappyWan Prime, Wan 3.0 and Happy Horse 1.1 videos from a prompt, from a start and end picture or from reference images, videos and audio, edit videos and upload media, on the user's own HappyWan accounts.

- Endpoint: https://api.useapi.net/v1/happywan/mcp (Streamable HTTP), authorized with the user's useapi.net API token in `USEAPI_TOKEN`.
- Before the tools work, the user needs a useapi.net API token (https://useapi.net/docs/start-here/setup-useapi) and an account connected at https://useapi.net/docs/start-here/setup-happywan.
- If a tool returns 401, ask the user to check `USEAPI_TOKEN` (`gemini extensions config useapi-happywan`). If it says no account is configured, point them to the setup page above.
- Videos spend the credits of the user's HappyWan plan. Ask before starting a video, and report job status and links when they finish.
- Full tool list and limits: https://useapi.net/docs/api-happywan-v1/mcp

useapi.net is a paid third-party API service ($15/month, covers every useapi.net API), not affiliated with HappyWan, Alibaba or Sleepless Horizon Technology.
