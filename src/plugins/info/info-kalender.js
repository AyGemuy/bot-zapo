// @generated wudysoft-api — /api/info/kalender
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/kalender","name":"info-kalender","versions":[1,2],"v":{"1":{"params":[],"required":[],"kind":"image"},"2":{"params":[],"required":[],"method":"get","kind":"image"}},"params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Kalender","kind":"image"};

export default {
  name: "info-kalender",
  aliases: ["infokalender","kalender"],
  description: "Kalender (API info) · 2 versi",
  example: "info-kalender --v 2",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
