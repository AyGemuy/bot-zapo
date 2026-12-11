// @generated wudysoft-api — /api/download/videy
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/videy",
  name: "videy",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Videy",
  kind: "data",
  resp: ["result", "id", "ext", "type", "size", "bytes", "meta", "at", "ok", "status", "msg"]
};

export default {
  name: "videy",
  aliases: [],
  description: "Videy (API download)",
  example: "videy <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
