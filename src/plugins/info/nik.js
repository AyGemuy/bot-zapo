// @generated wudysoft-api — /api/info/nik
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/nik","name":"nik","versions":[1],"v":{"1":{"params":["nik"],"required":["nik"],"kind":"text","resp":["status","message","pemroses","data"]}},"params":["nik"],"required":["nik"],"primary":"nik","image":null,"title":"Nik","kind":"text","resp":["status","message","pemroses","data"]};

export default {
  name: "nik",
  aliases: [],
  description: "Nik (API info) · 1 versi",
  example: "nik <nik> --v 1",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
