// @generated wudysoft-api — /api/tools/transcript/yt
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/transcript/yt",
  name: "transcript-yt",
  versions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  params: ["url", "format", "type", "include"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Transcript Yt",
  kind: "text",
  resp: [
    "result",
    "error",
    "status",
    "message",
    "title",
    "url",
    "subtitles",
    "videoDetails",
    "transcript",
    "relatedVideos",
    "thumbnail",
    "duration"
  ]
};

export default {
  name: "transcript-yt",
  aliases: ["transcriptyt"],
  description: "Transcript Yt (API tools) · 10 versi",
  example: "transcript-yt <url> --v 10",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
