// @generated wudysoft-api — /api/tools/audio/noise-removal
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/audio/noise-removal","name":"audio-noise-removal","params":["url","mode"],"required":["url"],"primary":"url","image":null,"title":"Audio Noise Removal","kind":"data","resp":["result"]};

export default {
  name: "audio-noise-removal",
  aliases: ["audionoiseremoval"],
  description: "Audio Noise Removal (API tools)",
  example: "audio-noise-removal <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
