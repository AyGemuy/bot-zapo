// @generated wudysoft-api — /api/download/apple-music (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/apple-music","name":"download-apple-music","versions":[0,1],"v":{"0":{"params":["url"],"required":["url"],"kind":"data","resp":["apple","search","download"]},"1":{"params":["prompt"],"required":["prompt"]}},"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Apple Music"};

export default {
  name: "download-apple-music",
  aliases: ["downloadapplemusic","apple-music", "aaplemusic"],
  description: "Apple Music (API download) · 2 versi",
  example: "download-apple-music <prompt> --v 1",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
