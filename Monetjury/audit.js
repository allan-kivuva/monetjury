export const questions=[
['Originality','How much changes between your videos?','Compare the main story, examples and commentary. A recurring character or intro is fine.',
'Each video explores a distinct idea or story','The format repeats and some sections are similar','Mostly names, facts or images change',
'Compare three recent uploads side by side. Write down what viewers learn from each. Replace interchangeable sections with a specific example, original test or story.',1311392],
['Reused material','How do you use other people’s content?','Think about footage, compilations, articles and reactions.',
'I make my own material or add substantial commentary','I add some context, but the source does most of the work','I mostly repost, read or lightly edit existing material',
'Pick the longest borrowed section. Explain what it demonstrates in your own words and cut anything that adds no context. Permission alone does not resolve reused content concerns.',1311392],
['Rights','Can you document your rights to the material?','Include music, stock footage, images and any clips you use.',
'I created it or can document the rights I rely on','I have records for some assets only','I use third-party assets without a clear basis',
'Make an asset list with sources, license terms and receipts. Replace material you cannot justify using commercially. Seek qualified advice for disputed exceptions.',2490020],
['AI disclosure','How do you handle realistic AI edits?','Consider fabricated events, altered footage and cloned voices that could mislead viewers.',
'None require disclosure, or I disclose when required','I haven’t checked every relevant upload','I leave required disclosures off',
'Review each realistic alteration against YouTube’s disclosure examples. Correct missing disclosures in Studio. AI assistance alone does not establish a violation.',14328491],
['Packaging','Do your titles and thumbnails match the videos?','Check what a first-time viewer would expect to see.',
'The video delivers what the title and thumbnail promise','Some claims need more context','Some promise events or results the video never shows',
'Compare the title and thumbnail to the actual footage. Replace claims or scenes that imply something the viewer never sees.',2801973],
['Ad suitability','How do you present sensitive material?','Consider graphic imagery, strong language, sexual content and dangerous acts. This check concerns individual uploads.',
'I avoid these or have reviewed the relevant guidance','Some videos include sensitive material I haven’t reviewed','Graphic or shocking material is a main attraction',
'Review the opening, title and thumbnail against the relevant ad guidelines. Check individual videos in Studio and answer self-certification questions accurately. Limited ads on one video and channel eligibility are separate issues.',6162278]
]
export function compare(a,b){
 const phrases=s=>{
 const words=s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]
 return new Set(words.slice(4).map((_,i)=>words.slice(i,i+5).join(' ')))}
 const x=phrases(a),y=phrases(b)
 if(Math.min(x.size,y.size)<26)return null
 const matches=[...x].filter(v=>y.has(v))
 return {percent:Math.round(100*matches.length/Math.min(x.size,y.size)),examples:matches.slice(0,3)}
}
export function result(answers){
 const counts=[0,0,0,0]
 answers.forEach(n=>counts[n]++)
 return {counts,label:counts[2]?'High priority':counts[1]?'Review recommended':counts[3]?'More evidence needed':'Few concerns reported'}
}
