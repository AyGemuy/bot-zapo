// @generated wudysoft-api — /api/maker/emojimix (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/emojimix","name":"maker-emojimix","versions":[1,2,3,4],"v":{"1":{"params":["emoji"],"required":["emoji"],"kind":"image"},"2":{"params":["emoji"],"required":["emoji"],"kind":"image"},"3":{"params":["emoji"],"required":["emoji"],"kind":"image"},"4":{"params":["emoji"],"required":["emoji"]}},"params":["emoji"],"required":["emoji"],"primary":"emoji","image":null,"title":"Emojimix"};

export default {
  name: "maker-emojimix",
  aliases: ["makeremojimix"],
  description: "Emojimix (API maker) · 4 versi",
  example: "maker-emojimix <emoji> --v 4",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
