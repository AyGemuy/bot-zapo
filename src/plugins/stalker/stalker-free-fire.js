// @generated wudysoft-api — /api/stalker/free-fire
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/free-fire","name":"stalker-free-fire","versions":[1,2,3,4,5,6],"params":["id","uid"],"required":[],"primary":"id","image":null,"title":"Free Fire","kind":"text","resp":["status","code","message","result","error","accountInfo","petInfo","guildInfo","equipped"]};

export default {
  name: "stalker-free-fire",
  aliases: ["stalkerfreefire"],
  description: "Free Fire (API stalker) · 6 versi",
  example: "stalker-free-fire <id> --v 6",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
