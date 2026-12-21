// @generated wudysoft-api — /api/islami/myquran
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"islami/myquran","name":"myquran","params":["api","path","apiUrl"],"required":["apiUrl"],"primary":"apiUrl","image":null,"title":"Myquran","kind":"data","resp":["result"]};

export default {
  name: "myquran",
  aliases: [],
  description: "Myquran (API islami)",
  example: "myquran <apiUrl>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
