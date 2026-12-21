// @generated wudysoft-api — /api/info/live-sport
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/live-sport","name":"live-sport","versions":[1,2],"v":{"1":{"params":[],"required":[],"kind":"data","resp":["meta","data"]},"2":{"params":[],"required":[],"kind":"data","resp":["meta","data"]}},"params":[],"required":[],"primary":null,"image":null,"title":"Live Sport","kind":"data","resp":["meta","data"]};

export default {
  name: "live-sport",
  aliases: ["livesport"],
  description: "Live Sport (API info) · 2 versi",
  example: "live-sport --v 2",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
