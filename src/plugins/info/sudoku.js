// @generated wudysoft-api — /api/info/sudoku (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/sudoku","name":"sudoku","params":["action","difficulty","values"],"required":[],"actions":["create","set","analyze","hint"],"options":{"action":["create","set","analyze","hint"]},"primary":null,"image":null,"title":"Sudoku"};

export default {
  name: "sudoku",
  aliases: [],
  description: "Sudoku (API info)",
  example: "sudoku",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
