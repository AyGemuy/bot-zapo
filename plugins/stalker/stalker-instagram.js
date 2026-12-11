// @generated wudysoft-api — /api/stalker/instagram
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "stalker/instagram",
  name: "stalker-instagram",
  versions: [1, 2, 3, 4, 5, 6, 7, 8],
  params: ["query", "limit", "type", "channel"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Instagram",
  kind: "data",
  resp: [
    "result",
    "username",
    "fullName",
    "profileImage",
    "bio",
    "followers",
    "uploads",
    "engagement",
    "isVerified"
  ]
};

export default {
  name: "stalker-instagram",
  aliases: ["stalkerinstagram"],
  description: "Instagram (API stalker) · 8 versi",
  example: "stalker-instagram <query> --v 8",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
