export function getYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1) || null;
    if (u.searchParams.get("v")) return u.searchParams.get("v");
    const parts = u.pathname.split("/");
    const idx = parts.indexOf("embed");
    if (idx !== -1 && parts[idx + 1]) return parts[idx + 1];
    return null;
  } catch {
    return null;
  }
}

export function toYouTubeEmbedUrl(url: string): string {
  const id = getYouTubeId(url);
  const base = id ? `https://www.youtube.com/embed/${id}` : url;
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
    controls: "0",
    showinfo: "0",
    disablekb: "1",
    fs: "0",
    iv_load_policy: "3",
  });
  return `${base}?${params.toString()}`;
}
