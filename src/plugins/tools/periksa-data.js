// @generated wudysoft-api — /api/tools/periksa-data (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/periksa-data","name":"periksa-data","params":["email"],"required":["email"],"primary":"email","image":null,"title":"Periksa Data","kind":"text","resp":["email","status","message","totalIncidents","totalDataLeaked","breaches","recommendations","error"]};

export default {
  name: "periksa-data",
  aliases: ["periksadata"],
  description: "Periksa Data (API tools)",
  example: "periksa-data <email>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
