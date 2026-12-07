import { youtubeId } from "../utils/youtube.js";

// Shows a YouTube video inline. Any other link is shown as a plain "Watch video" link.
export default function VideoEmbed({ url, title = "Video" }) {
  const id = youtubeId(url);
  if (id) {
    return (
      <div className="ratio ratio-16x9 rounded overflow-hidden">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}`}
          title={title}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">
      Watch video
    </a>
  );
}
