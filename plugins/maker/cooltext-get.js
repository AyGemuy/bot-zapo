// @generated wudysoft-api — /api/maker/cooltext/get (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/cooltext/get",
  name: "cooltext-get",
  params: ["link"],
  required: ["link"],
  primary: "link",
  image: null,
  title: "Cooltext Get",
  resp: ["id"]
};

export default {
  name: "cooltext-get",
  aliases: ["cooltextget"],
  description: "Cooltext Get (API maker)",
  example: "cooltext-get <link>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
