// @generated wudysoft-api — /api/stalker/tiktok
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "stalker/tiktok",
  name: "stalker-tiktok",
  versions: [1, 2, 3, 4, 5, 6, 7, 8, 9],
  params: ["username", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Tiktok",
  kind: "text",
  resp: ["result", "profile", "followingList", "error", "message", "status"]
};

export default {
  name: "stalker-tiktok",
  aliases: ["stalkertiktok"],
  description: "Tiktok (API stalker) · 9 versi",
  example: "stalker-tiktok <query> --v 9",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
