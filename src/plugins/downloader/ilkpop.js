// @generated wudysoft-api — /api/download/ilkpop (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/ilkpop",
  name: "ilkpop",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Ilkpop",
  kind: "data",
  resp: [
    "title",
    "artist",
    "album",
    "genre",
    "year",
    "duration",
    "fileFormat",
    "mimeType",
    "bitrate",
    "size",
    "views",
    "uploadDate"
  ]
};

export default {
  name: "ilkpop",
  aliases: [],
  description: "Ilkpop (API download)",
  example: "ilkpop <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
