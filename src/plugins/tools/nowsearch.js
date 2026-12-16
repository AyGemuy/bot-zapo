// @generated wudysoft-api — /api/tools/nowsearch (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/nowsearch",
  name: "nowsearch",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Nowsearch",
  resp: ["error", "token", "detail"]
};

export default {
  name: "nowsearch",
  aliases: [],
  description: "Nowsearch (API tools)",
  example: "nowsearch",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
