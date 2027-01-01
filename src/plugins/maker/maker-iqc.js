// @generated wudysoft-api — /api/maker/iqc (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/iqc","name":"maker-iqc","versions":[1],"params":[],"required":[],"primary":null,"image":null,"title":"Iqc"};

export default {
  name: "maker-iqc",
  aliases: ["makeriqc"],
  description: "Iqc (API maker) · 1 versi",
  example: "maker-iqc --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
