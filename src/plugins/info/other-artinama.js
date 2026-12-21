// @generated wudysoft-api — /api/info/arti-nama
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/arti-nama","name":"other-artinama","params":["nama"],"required":["nama"],"primary":"nama","image":null,"title":"Arti Nama","kind":"data","resp":["success","result"]};

export default {
  name: "other-artinama",
  aliases: ["otherartinama","arti-nama"],
  description: "Arti Nama (API info)",
  example: "other-artinama <nama>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
