// @generated wudysoft-api — /api/stalker/twitter
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "stalker/twitter",
  name: "stalker-twitter",
  versions: [1, 2],
  params: ["username"],
  required: ["username"],
  primary: "username",
  image: null,
  title: "Twitter",
  kind: "data",
  resp: ["result", "userInfo", "shadowBanInfo"]
};

export default {
  name: "stalker-twitter",
  aliases: ["stalkertwitter"],
  description: "Twitter (API stalker) · 2 versi",
  example: "stalker-twitter <username> --v 2",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
