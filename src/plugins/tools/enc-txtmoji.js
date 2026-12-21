// @generated wudysoft-api — /api/tools/enc/txtmoji
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/enc/txtmoji","name":"enc-txtmoji","params":["type","input","pass"],"required":["type","input","pass"],"primary":"type","image":null,"title":"Enc Txtmoji","kind":"data","resp":["result"]};

export default {
  name: "enc-txtmoji",
  aliases: ["enctxtmoji"],
  description: "Enc Txtmoji (API tools)",
  example: "enc-txtmoji <type>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
