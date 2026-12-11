// @generated wudysoft-api — /api/download/savefromx
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/savefromx",
  name: "savefromx",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Savefromx",
  kind: "data",
  resp: ["success", "error", "output"]
};

export default {
  name: "savefromx",
  aliases: [],
  description: "Savefromx (API download)",
  example: "savefromx <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
