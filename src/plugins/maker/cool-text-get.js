// @generated wudysoft-api — /api/maker/cool-text/get (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/cool-text/get","name":"cool-text-get","params":["link"],"required":["link"],"primary":"link","image":null,"title":"Cool Text Get","resp":["id"]};

export default {
  name: "cool-text-get",
  aliases: ["cooltextget"],
  description: "Cool Text Get (API maker)",
  example: "cool-text-get <link>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
