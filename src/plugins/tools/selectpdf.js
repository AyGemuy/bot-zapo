// @generated wudysoft-api — /api/tools/selectpdf (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/selectpdf",
  name: "selectpdf",
  params: ["html"],
  required: [],
  primary: "html",
  image: null,
  title: "Selectpdf"
};

export default {
  name: "selectpdf",
  aliases: [],
  description: "Selectpdf (API tools)",
  example: "selectpdf <html>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
