// @generated wudysoft-api — /api/info/arti-nama
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/arti-nama","name":"arti-nama","params":["nama"],"required":["nama"],"primary":"nama","image":null,"title":"Arti Nama","kind":"data","resp":["success","result"]};

export default {
  name: "arti-nama",
  aliases: [],
  description: "Arti Nama (API info)",
  example: "arti-nama <nama>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
