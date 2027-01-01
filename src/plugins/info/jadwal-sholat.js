// @generated wudysoft-api — /api/info/jadwal-sholat
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/jadwal-sholat","name":"jadwal-sholat","versions":[1,2,3,4,5,6],"params":["city","prov","kab"],"required":[],"primary":null,"image":null,"title":"Jadwal Sholat","kind":"text","resp":["success","error","lokasi","kota","negara","tanggal","update","koordinat","metode_perhitungan","sumber","jadwal","sholat_berikutnya"]};

export default {
  name: "jadwal-sholat",
  aliases: [],
  description: "Jadwal Sholat (API info) · 6 versi",
  example: "jadwal-sholat --v 6",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
