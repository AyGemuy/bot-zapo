// @generated wudysoft-api — /api/download/instasupersave
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/instasupersave",
  name: "instasupersave",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Instasupersave",
  kind: "data",
  resp: ["success", "error", "output"]
};

export default {
  name: "instasupersave",
  aliases: [],
  description: "Instasupersave (API download)",
  example: "instasupersave <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
