// @generated wudysoft-api — /api/maker/cool-text/gen
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/cool-text/gen","name":"cooltext-gen","params":["id","text"],"required":["id","text"],"primary":"id","image":null,"title":"Cool Text Gen","kind":"image"};

export default {
  name: "cooltext-gen",
  aliases: ["cooltextgen","cool-text-gen"],
  description: "Cool Text Gen (API maker)",
  example: "cooltext-gen <id>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
