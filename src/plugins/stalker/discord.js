// @generated wudysoft-api — /api/stalker/discord (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/discord","name":"discord","versions":[1],"v":{"1":{"params":["id"],"required":["id"],"resp":["timestamp","error"]}},"params":["id"],"required":["id"],"primary":"id","image":null,"title":"Discord","resp":["timestamp","error"]};

export default {
  name: "discord",
  aliases: [],
  description: "Discord (API stalker) · 1 versi",
  example: "discord <id> --v 1",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
