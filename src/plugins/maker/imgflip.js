// @generated wudysoft-api — /api/maker/imgflip
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/imgflip","name":"imgflip","params":["action","id"],"required":[],"method":"get","primary":"id","image":null,"title":"Imgflip","kind":"image","resp":["success","memes"]};

export default {
  name: "imgflip",
  aliases: [],
  description: "Imgflip (API maker)",
  example: "imgflip <id>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
