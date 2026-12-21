// @generated wudysoft-api — /api/tools/typecast
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/typecast","name":"typecast","params":["text","actor_id","style_label","type","max_seconds","naturalness","speed_x","tempo","pitch","page","limit"],"required":[],"primary":"text","image":null,"title":"Typecast","kind":"audio"};

export default {
  name: "typecast",
  aliases: [],
  description: "Typecast (API tools)",
  example: "typecast <text>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
