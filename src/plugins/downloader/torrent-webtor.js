// @generated wudysoft-api — /api/download/torrent/webtor (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/torrent/webtor",
  name: "torrent-webtor",
  params: ["magnet"],
  required: ["magnet"],
  primary: "magnet",
  image: null,
  title: "Torrent Webtor",
  kind: "data",
  resp: ["success", "magnet_link", "infohash", "files"]
};

export default {
  name: "torrent-webtor",
  aliases: ["torrentwebtor"],
  description: "Torrent Webtor (API download)",
  example: "torrent-webtor <magnet>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
