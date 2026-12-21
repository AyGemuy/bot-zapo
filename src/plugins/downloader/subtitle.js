// @generated wudysoft-api — /api/download/subtitle (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/subtitle","name":"subtitle","versions":[1],"v":{"1":{"params":["url"],"required":["url"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Subtitle"};

export default {
  name: "subtitle",
  aliases: [],
  description: "Subtitle (API download) · 1 versi",
  example: "subtitle <url> --v 1",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
