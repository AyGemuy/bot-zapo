// @generated wudysoft-api — /api/tools/whisper
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/whisper",
  name: "whisper",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Whisper",
  kind: "data",
  resp: ["output", "provider"]
};

export default {
  name: "whisper",
  aliases: [],
  description: "Whisper (API tools)",
  example: "whisper <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
