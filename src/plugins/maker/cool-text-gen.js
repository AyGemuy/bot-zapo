// @generated wudysoft-api — /api/maker/cool-text/gen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/cool-text/gen","name":"cool-text-gen","params":["id","text"],"required":["id","text"],"primary":"id","image":null,"title":"Cool Text Gen"};

export default {
  name: "cool-text-gen",
  aliases: ["cooltextgen"],
  description: "Cool Text Gen (API maker)",
  example: "cool-text-gen <id>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
