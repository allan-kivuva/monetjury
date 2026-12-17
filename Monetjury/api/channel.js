export function channelFilter(raw) {
  if (typeof raw !== "string" || raw.length > 200) return null;
  let value = raw.trim();
  if (/^(?:https?:\/\/)?(?:www\.|m\.)?youtube\.com\//i.test(value)) {
    try {
      const u = new URL(value.startsWith("http") ? value : "https://" + value);
      const parts = u.pathname.split("/").filter(Boolean).map(decodeURIComponent);
      value = parts[0] === "channel" ? parts[1] : parts[0];
    } catch { return null; }
  }
  if (/^UC[A-Za-z0-9_-]{22}$/.test(value)) return { id: value };
  if (typeof value !== "string") return null;
  value = value.replace(/^@/, "");
  if (!/^[\p{L}\p{M}\p{N}_.·-]{3,100}$/u.test(value)) return null;
  return { forHandle: "@" + value };
}
export default async function lookup(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='GET')return res.status(405).end()
 const filter=channelFilter(req.query.handle)
 if(!filter)return res.status(400).json({error:'Enter a YouTube @handle or channel URL.'})
 const key=process.env.YOUTUBE_API_KEY?.trim()
 if(!key)return res.status(503).json({error:'Channel lookup needs a server API key. You can still complete the review below.'})
 async function get(endpoint,params){
  const r=await fetch('https://www.googleapis.com/youtube/v3/'+endpoint+'?'+new URLSearchParams(params),{headers:{'X-Goog-Api-Key':key},signal:AbortSignal.timeout(8000)})
  if(!r.ok)throw Error()
  return (await r.json()).items||[]
 }
 try{
 const [channel]=await get('channels',{...filter,part:'snippet,contentDetails',fields:'items(id,snippet(title,thumbnails),contentDetails/relatedPlaylists/uploads)'})
 if(!channel)return res.status(404).json({error:'Channel not found. Check the handle.'})
 const playlistId=channel.contentDetails?.relatedPlaylists?.uploads
 const items=playlistId?await get('playlistItems',{part:'snippet',playlistId,maxResults:6,fields:'items(snippet(title,resourceId/videoId,thumbnails))'}).catch(()=>null):[]
 res.setHeader('Cache-Control','public, max-age=60, s-maxage=900')
 return res.json({name:channel.snippet.title,id:channel.id,avatar:channel.snippet.thumbnails?.default?.url,videos:items?.map(({snippet:s})=>({title:s.title,id:s.resourceId.videoId,image:s.thumbnails?.medium?.url})).filter(v=>v.image)??null})
 }catch{return res.status(503).json({error:'YouTube lookup failed. Check the key and quota or continue below.'})}
}
