// @generated wudysoft-api — /api/apps/gplay/dl
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/gplay/dl",
  name: "gplay-dl",
  versions: [1, 2, 3],
  params: ["query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Gplay Dl",
  kind: "text",
  resp: [
    "error",
    "message",
    "source",
    "status",
    "download",
    "detail",
    "success",
    "details",
    "version_code",
    "channel",
    "type",
    "pkg"
  ]
};

export default {
  name: "gplay-dl",
  aliases: ["gplaydl"],
  description: "Gplay Dl (API apps) · 3 versi",
  example: "gplay-dl <query> --v 3",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
