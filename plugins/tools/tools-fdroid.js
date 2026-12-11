// @generated wudysoft-api — /api/tools/fdroid (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/fdroid",
  name: "tools-fdroid",
  params: ["type", "q", "url"],
  required: [],
  primary: "q",
  image: null,
  title: "Fdroid"
};

export default {
  name: "tools-fdroid",
  aliases: ["toolsfdroid"],
  description: "Fdroid (API tools)",
  example: "tools-fdroid <q>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
