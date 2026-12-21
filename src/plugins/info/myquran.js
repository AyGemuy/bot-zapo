// @generated wudysoft-api — /api/islami/myquran (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"islami/myquran","name":"myquran","params":["apiUrl","api"],"required":["apiUrl"],"primary":"apiUrl","image":null,"title":"Myquran"};

export default {
  name: "myquran",
  aliases: [],
  description: "Myquran (API islami)",
  example: "myquran <apiUrl>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
