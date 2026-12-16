// @generated wudysoft-api — /api/info/kartu/im3 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/kartu/im3",
  name: "kartu-im3",
  params: ["nik", "kk"],
  required: ["nik", "kk"],
  primary: "nik",
  image: null,
  title: "Kartu Im3",
  resp: ["thumbs", "listNumbers"]
};

export default {
  name: "kartu-im3",
  aliases: ["kartuim3"],
  description: "Kartu Im3 (API info)",
  example: "kartu-im3 <nik>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
