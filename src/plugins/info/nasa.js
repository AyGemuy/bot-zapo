// @generated wudysoft-api — /api/info/nasa (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/nasa",
  name: "nasa",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Nasa",
  resp: [
    "earthImage",
    "apod",
    "issLocation",
    "nearEarthObjects",
    "marsRoverPhoto",
    "marsWeather",
    "error"
  ]
};

export default {
  name: "nasa",
  aliases: [],
  description: "Nasa (API info)",
  example: "nasa",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
