// @generated wudysoft-api — /api/tools/transcript/tiktok
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/transcript/tiktok",
  name: "transcript-tiktok",
  versions: [1, 2],
  params: ["url", "transcript"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Transcript Tiktok",
  kind: "text",
  resp: ["status", "code", "result", "success", "text", "meta", "quota", "error"]
};

export default {
  name: "transcript-tiktok",
  aliases: ["transcripttiktok"],
  description: "Transcript Tiktok (API tools) · 2 versi",
  example: "transcript-tiktok <url> --v 2",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
