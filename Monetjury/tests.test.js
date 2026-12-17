import test from 'node:test'
import assert from 'node:assert/strict'
import {compare,result} from './audit.js'
import lookup,{channelFilter} from './api/channel.js'
test('uncertainty and high concerns',()=>{
 assert.equal(result([0,0,3,0,0,0]).label,'More evidence needed')
 assert.equal(result([1,2,3,0,2,0]).counts[2],2)
})
test('script comparison',()=>{
 const words=Array.from({length:50},(_,i)=>'word'+i).join(' ')
 assert.equal(compare(words,words).percent,100)
 assert.equal(compare('abc',words),null)
 assert.equal(compare(words,words.replaceAll('word','new')).percent,0)
})
test('channel reference',async t=>{
 assert.equal(channelFilter('https://invalid.test/hi'),null)
 assert.deepEqual(channelFilter('youtube.com/@test/videos'),{forHandle:'@test'})
 const old=process.env.YOUTUBE_API_KEY
 t.after(()=>{if(old)process.env.YOUTUBE_API_KEY=old;else delete process.env.YOUTUBE_API_KEY})
 process.env.YOUTUBE_API_KEY='mock'
 t.mock.method(globalThis,'fetch',async url=>Response.json({items:url.includes('playlistItems')?[{snippet:{title:'One',resourceId:{videoId:'test'},thumbnails:{medium:{url:'img'}}}}]:[{id:'abc',snippet:{title:'Channel'},contentDetails:{relatedPlaylists:{uploads:'list'}}}]}))
 await lookup({method:'GET',query:{handle:'@test'}},{setHeader(){},json(c){assert.equal(c.videos[0].title,'One');assert.equal(c.name,'Channel')}})
})
