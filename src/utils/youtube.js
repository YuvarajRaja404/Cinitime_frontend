// Returns the YouTube video id for watch, youtu.be, embed and shorts links, or null.
export function youtubeId(url) {
  if (typeof url !== "string") return null;
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let id = null;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else {
        const m = /^\/(?:embed|shorts|live)\/([^/]+)/.exec(u.pathname);
        id = m ? m[1] : null;
      }
    }
    return id && /^[A-Za-z0-9_-]{6,15}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export const isHttpUrl = (v) => /^https?:\/\/\S+$/i.test(String(v || "").trim());
