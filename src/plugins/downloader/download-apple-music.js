// @generated wudysoft-api — /api/download/apple-music
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/apple-music","name":"download-apple-music","versions":[1],"params":["prompt","url"],"required":[],"primary":"prompt","image":null,"title":"Apple Music","kind":"data","resp":["apple","search","download"]};

export default {
  name: "download-apple-music",
  aliases: ["downloadapplemusic"],
  description: "Apple Music (API download) · 1 versi",
  example: "download-apple-music <prompt> --v 1",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
