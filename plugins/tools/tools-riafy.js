// @generated wudysoft-api — /api/tools/riafy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/riafy",
  name: "tools-riafy",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Riafy",
  kind: "text",
  resp: ["status", "code", "message", "valid_modes", "meta"]
};

export default {
  name: "tools-riafy",
  aliases: ["toolsriafy"],
  description: "Riafy (API tools)",
  example: "tools-riafy",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
