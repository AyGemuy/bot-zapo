// @generated wudysoft-api — /api/download/storiesig
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/storiesig",
  name: "storiesig",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Storiesig",
  kind: "data",
  resp: ["success", "error", "output"]
};

export default {
  name: "storiesig",
  aliases: [],
  description: "Storiesig (API download)",
  example: "storiesig <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
