// @generated wudysoft-api — /api/tools/select-pdf (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/select-pdf","name":"select-pdf","params":["html"],"required":["html"],"primary":"html","image":null,"title":"Select Pdf"};

export default {
  name: "select-pdf",
  aliases: ["selectpdf"],
  description: "Select Pdf (API tools)",
  example: "select-pdf <html>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
