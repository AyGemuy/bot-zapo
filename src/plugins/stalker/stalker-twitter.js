// @generated wudysoft-api — /api/stalker/twitter (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/twitter","name":"stalker-twitter","versions":[1,2],"v":{"1":{"params":["username"],"required":["username"],"kind":"data","resp":["result"]},"2":{"params":["username"],"required":["username"],"resp":["userInfo","shadowBanInfo"]}},"params":["username"],"required":["username"],"primary":"username","image":null,"title":"Twitter","resp":["userInfo","shadowBanInfo"]};

export default {
  name: "stalker-twitter",
  aliases: ["stalkertwitter"],
  description: "Twitter (API stalker) · 2 versi",
  example: "stalker-twitter <username> --v 2",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
