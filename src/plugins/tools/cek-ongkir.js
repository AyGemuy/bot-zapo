// @generated wudysoft-api — /api/tools/cek-ongkir (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/cek-ongkir","name":"cek-ongkir","versions":[1,2],"v":{"1":{"params":["action","input"],"required":[],"actions":["area","check"]},"2":{"params":["action","input"],"required":[],"actions":["city","region","check"]}},"params":["action","input"],"required":[],"actions":["city","region","check"],"primary":"input","image":null,"title":"Cek Ongkir"};

export default {
  name: "cek-ongkir",
  aliases: ["cekongkir"],
  description: "Cek Ongkir (API tools) · 2 versi",
  example: "cek-ongkir <input> --v 2",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
