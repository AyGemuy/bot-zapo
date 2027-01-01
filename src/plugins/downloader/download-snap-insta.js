// @generated wudysoft-api — /api/download/snap-insta
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/snap-insta","name":"download-snap-insta","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Snap Insta","kind":"data","resp":["success","error","output"]};

export default {
  name: "download-snap-insta",
  aliases: ["downloadsnapinsta"],
  description: "Snap Insta (API download)",
  example: "download-snap-insta <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
