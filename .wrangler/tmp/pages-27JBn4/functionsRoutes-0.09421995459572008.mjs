import { onRequestDelete as __api_about_blocks_ts_onRequestDelete } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\about\\blocks.ts"
import { onRequestPut as __api_about_blocks_ts_onRequestPut } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\about\\blocks.ts"
import { onRequestPut as __api_about_page_ts_onRequestPut } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\about\\page.ts"
import { onRequestGet as __api_auth_editor_session_ts_onRequestGet } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\auth\\editor-session.ts"
import { onRequestPost as __api_auth_login_ts_onRequestPost } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\auth\\login.ts"
import { onRequestPost as __api_auth_logout_ts_onRequestPost } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\auth\\logout.ts"
import { onRequestPost as __api_auth_register_ts_onRequestPost } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\auth\\register.ts"
import { onRequestGet as __api_auth_session_ts_onRequestGet } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\auth\\session.ts"
import { onRequestDelete as __api_articles__id__ts_onRequestDelete } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\articles\\[id].ts"
import { onRequestGet as __api_articles__id__ts_onRequestGet } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\articles\\[id].ts"
import { onRequestPut as __api_articles__id__ts_onRequestPut } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\articles\\[id].ts"
import { onRequestDelete as __api_editors__userId__ts_onRequestDelete } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\editors\\[userId].ts"
import { onRequestPut as __api_editors__userId__ts_onRequestPut } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\editors\\[userId].ts"
import { onRequestDelete as __api_videos__id__ts_onRequestDelete } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\videos\\[id].ts"
import { onRequestGet as __api_videos__id__ts_onRequestGet } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\videos\\[id].ts"
import { onRequestPut as __api_videos__id__ts_onRequestPut } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\videos\\[id].ts"
import { onRequestGet as __api_about_ts_onRequestGet } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\about.ts"
import { onRequestGet as __api_articles_ts_onRequestGet } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\articles.ts"
import { onRequestPost as __api_articles_ts_onRequestPost } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\articles.ts"
import { onRequestGet as __api_editors_ts_onRequestGet } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\editors.ts"
import { onRequestPost as __api_newsletter_ts_onRequestPost } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\newsletter.ts"
import { onRequestDelete as __api_upload_ts_onRequestDelete } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\upload.ts"
import { onRequestPost as __api_upload_ts_onRequestPost } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\upload.ts"
import { onRequestGet as __api_videos_ts_onRequestGet } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\videos.ts"
import { onRequestPost as __api_videos_ts_onRequestPost } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\videos.ts"
import { onRequestPost as __api_youtube_video_info_ts_onRequestPost } from "C:\\Users\\celic\\ProjetWeb\\sauvonsagricultureadd\\functions\\api\\youtube-video-info.ts"

export const routes = [
    {
      routePath: "/api/about/blocks",
      mountPath: "/api/about",
      method: "DELETE",
      middlewares: [],
      modules: [__api_about_blocks_ts_onRequestDelete],
    },
  {
      routePath: "/api/about/blocks",
      mountPath: "/api/about",
      method: "PUT",
      middlewares: [],
      modules: [__api_about_blocks_ts_onRequestPut],
    },
  {
      routePath: "/api/about/page",
      mountPath: "/api/about",
      method: "PUT",
      middlewares: [],
      modules: [__api_about_page_ts_onRequestPut],
    },
  {
      routePath: "/api/auth/editor-session",
      mountPath: "/api/auth",
      method: "GET",
      middlewares: [],
      modules: [__api_auth_editor_session_ts_onRequestGet],
    },
  {
      routePath: "/api/auth/login",
      mountPath: "/api/auth",
      method: "POST",
      middlewares: [],
      modules: [__api_auth_login_ts_onRequestPost],
    },
  {
      routePath: "/api/auth/logout",
      mountPath: "/api/auth",
      method: "POST",
      middlewares: [],
      modules: [__api_auth_logout_ts_onRequestPost],
    },
  {
      routePath: "/api/auth/register",
      mountPath: "/api/auth",
      method: "POST",
      middlewares: [],
      modules: [__api_auth_register_ts_onRequestPost],
    },
  {
      routePath: "/api/auth/session",
      mountPath: "/api/auth",
      method: "GET",
      middlewares: [],
      modules: [__api_auth_session_ts_onRequestGet],
    },
  {
      routePath: "/api/articles/:id",
      mountPath: "/api/articles",
      method: "DELETE",
      middlewares: [],
      modules: [__api_articles__id__ts_onRequestDelete],
    },
  {
      routePath: "/api/articles/:id",
      mountPath: "/api/articles",
      method: "GET",
      middlewares: [],
      modules: [__api_articles__id__ts_onRequestGet],
    },
  {
      routePath: "/api/articles/:id",
      mountPath: "/api/articles",
      method: "PUT",
      middlewares: [],
      modules: [__api_articles__id__ts_onRequestPut],
    },
  {
      routePath: "/api/editors/:userId",
      mountPath: "/api/editors",
      method: "DELETE",
      middlewares: [],
      modules: [__api_editors__userId__ts_onRequestDelete],
    },
  {
      routePath: "/api/editors/:userId",
      mountPath: "/api/editors",
      method: "PUT",
      middlewares: [],
      modules: [__api_editors__userId__ts_onRequestPut],
    },
  {
      routePath: "/api/videos/:id",
      mountPath: "/api/videos",
      method: "DELETE",
      middlewares: [],
      modules: [__api_videos__id__ts_onRequestDelete],
    },
  {
      routePath: "/api/videos/:id",
      mountPath: "/api/videos",
      method: "GET",
      middlewares: [],
      modules: [__api_videos__id__ts_onRequestGet],
    },
  {
      routePath: "/api/videos/:id",
      mountPath: "/api/videos",
      method: "PUT",
      middlewares: [],
      modules: [__api_videos__id__ts_onRequestPut],
    },
  {
      routePath: "/api/about",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_about_ts_onRequestGet],
    },
  {
      routePath: "/api/articles",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_articles_ts_onRequestGet],
    },
  {
      routePath: "/api/articles",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_articles_ts_onRequestPost],
    },
  {
      routePath: "/api/editors",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_editors_ts_onRequestGet],
    },
  {
      routePath: "/api/newsletter",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_newsletter_ts_onRequestPost],
    },
  {
      routePath: "/api/upload",
      mountPath: "/api",
      method: "DELETE",
      middlewares: [],
      modules: [__api_upload_ts_onRequestDelete],
    },
  {
      routePath: "/api/upload",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_upload_ts_onRequestPost],
    },
  {
      routePath: "/api/videos",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_videos_ts_onRequestGet],
    },
  {
      routePath: "/api/videos",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_videos_ts_onRequestPost],
    },
  {
      routePath: "/api/youtube-video-info",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_youtube_video_info_ts_onRequestPost],
    },
  ]