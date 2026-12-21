// @generated wudysoft-api — /api/download/snack-video
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/snack-video","name":"snack-video","versions":[1,2,3,4,5],"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Snack Video","kind":"image","resp":["success","source","metadata","author","media","audio","stats","navigation","error","thumbnail","description","result"]};

export default {
  name: "snack-video",
  aliases: ["snackvideo"],
  description: "Snack Video (API download) · 5 versi",
  example: "snack-video <url> --v 5",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
