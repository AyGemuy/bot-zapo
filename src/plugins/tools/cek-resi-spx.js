// @generated wudysoft-api — /api/tools/cek-resi/spx (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/cek-resi/spx","name":"cek-resi-spx","params":["resi"],"required":["resi"],"primary":"resi","image":null,"title":"Cek Resi Spx"};

export default {
  name: "cek-resi-spx",
  aliases: ["cekresispx"],
  description: "Cek Resi Spx (API tools)",
  example: "cek-resi-spx <resi>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
