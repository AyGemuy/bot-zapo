// @generated wudysoft-api — /api/tools/enc/txtmoji
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/enc/txtmoji","name":"enc-txtmoji","params":["type","input","pass"],"required":[],"primary":"input","image":null,"title":"Enc Txtmoji","kind":"data","resp":["result"]};

export default {
  name: "enc-txtmoji",
  aliases: ["enctxtmoji"],
  description: "Enc Txtmoji (API tools)",
  example: "enc-txtmoji <input>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
