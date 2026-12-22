import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

const BASE = "https://amithdombawala.github.io/daily-word-bible/";
const scenes = [
{title:"A Word from God.",second:"A Light for Every Day.",si:"දිනපතා දේව වචනය",eyebrow:"DAILY WORD",body:"A quiet moment with Scripture can change the direction of an entire day.",image:BASE+"imageshero-cross.jpg.jfif",tag:"FAITH • SCRIPTURE • DAILY LIFE"},
{title:"Begin every day",second:"with the Word.",si:"සෑම දවසක්ම දේව වචනයෙන් ආරම්භ කරන්න",eyebrow:"TODAY'S SCRIPTURE",body:"Read the daily Bible passage in Sinhala and English, with a calm, beautiful reading experience.",image:BASE+"open-bible-landscape-v2.jpg",tag:"SINHALA + ENGLISH"},
{title:"Understand the",second:"meaning behind the verse.",si:"දේව වචනයේ අර්ථය ජීවිතයට ගන්න",eyebrow:"VERSE MEANING",body:"Take time to reflect on the message and discover how God's Word speaks into everyday life.",image:BASE+"open-bible-background.jpg",tag:"REFLECT • LEARN • GROW"},
{title:"Let Scripture",second:"connect with Scripture.",si:"සම්බන්ධිත බයිබල් පද තුළින් තවත් ගැඹුරට",eyebrow:"RELATED VERSES",body:"Explore related Bible references and follow the themes that connect the whole story of Scripture.",image:BASE+"imagesbg-bible.jpg.jpeg",tag:"DISCOVER THE CONNECTIONS"},
{title:"Build a daily",second:"rhythm of reading.",si:"දිනපතා කියවීමේ පුරුද්දක් ගොඩනඟන්න",eyebrow:"READING STREAK",body:"Mark the days you read, keep your progress visible, and stay encouraged as consistency grows.",image:BASE+"open-bible-landscape-v2.jpg",tag:"ONE DAY • ONE STEP • EVERY DAY"},
{title:"Remember the",second:"journey of faith.",si:"ඔබගේ ඇදහිල්ලේ ගමන සටහන් කරගන්න",eyebrow:"MONTHLY JOURNAL",body:"A simple monthly view helps you look back on the days you spent in the Word and celebrate steady growth.",image:BASE+"imagesbg-bible.jpg.jpeg",tag:"REFLECT ON YOUR JOURNEY"},
{title:"Pray with purpose.",second:"Grow together.",si:"අරමුණක් ඇතිව යාච්ඤා කරමු",eyebrow:"PRAYER NOTES",body:"Keep prayer close to your heart and remember the needs and hopes shared within the church community.",image:BASE+"open-bible-background.jpg",tag:"PRAYER • CARE • COMMUNITY"},
{title:"Share what God",second:"has done.",si:"දෙවියන්වහන්සේ කළ දේ බෙදාගන්න",eyebrow:"DAILY TESTIMONY",body:"Celebrate answered prayers, moments of grace, and the testimonies that encourage someone else's faith.",image:BASE+"imageshero-cross.jpg.jpg",tag:"EVERY STORY CAN ENCOURAGE"},
{title:"Go deeper",second:"into the Bible.",si:"බයිබලය තවත් ගැඹුරින් අධ්‍යයනය කරන්න",eyebrow:"STUDY • HISTORY • DISCOVERY",body:"Explore Bible Character Study, Bible Commentary, and the Bible Timeline to discover people, context, and the unfolding story of Scripture.",image:BASE+"timeline-scenes.webp.png",tag:"CHARACTERS • COMMENTARY • TIMELINE"},
{title:"Make room",second:"for the Word every day.",si:"දිනපතා දේව වචනයෙන් ජීවිතයට ආලෝකය",eyebrow:"DAILY WORD",body:"A simple companion for reading, reflection, prayer, and a closer walk with God.",image:BASE+"open-bible-landscape-v2.jpg",tag:"DAILY WORD  |  දිනපතා දේව වචනය"}
];

const Scene = ({item,index}) => {
 const frame = useCurrentFrame();
 const opacity = interpolate(frame,[0,22,490,540],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const zoom = interpolate(frame,[0,540],[1.08,1.0]);
 const rise = interpolate(frame,[0,38],[34,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 return <AbsoluteFill style={{backgroundColor:"#0b1711",opacity}}>
  <AbsoluteFill style={{overflow:"hidden"}}>
   <Img src={item.image} style={{width:"100%",height:"100%",objectFit:"cover",transform:"scale("+zoom+")",filter:"brightness(0.57) saturate(0.78)"}} />
  </AbsoluteFill>
  <AbsoluteFill style={{background:"linear-gradient(90deg, rgba(5,15,10,.92) 0%, rgba(8,22,14,.72) 48%, rgba(8,18,12,.24) 100%), linear-gradient(0deg, rgba(5,12,8,.65), transparent 55%)"}} />
  <div style={{position:"absolute",left:150,top:132,width:5,height:112,borderRadius:8,background:"#c39a54"}} />
  <div style={{position:"absolute",left:190,top:130,right:150,bottom:125,display:"flex",flexDirection:"column",justifyContent:"center",color:"#f7f4e9",opacity,transform:"translateY("+rise+"px)"}}>
   <div style={{color:"#dfbd82",fontSize:22,fontWeight:700,letterSpacing:7,marginBottom:32}}>{item.eyebrow}</div>
   <div style={{fontSize:index===0||index===9?82:72,lineHeight:1.08,fontWeight:700,letterSpacing:-2,maxWidth:1120,textShadow:"0 4px 30px rgba(0,0,0,.35)"}}>{item.title}<br/><span style={{color:"#e5c58e"}}>{item.second}</span></div>
   <div style={{marginTop:32,fontFamily:"'Noto Sans Sinhala', sans-serif",fontSize:31,lineHeight:1.6,color:"#f4ead6",maxWidth:1050}}>{item.si}</div>
   <div style={{marginTop:24,maxWidth:890,color:"rgba(247,244,233,.88)",fontSize:25,lineHeight:1.55,fontWeight:400}}>{item.body}</div>
   <div style={{marginTop:42,color:"#d8bd8a",fontSize:16,fontWeight:700,letterSpacing:4}}>{item.tag}</div>
  </div>
  <div style={{position:"absolute",left:190,right:150,bottom:58,display:"flex",justifyContent:"space-between",color:"rgba(255,255,255,.66)",fontSize:15,letterSpacing:3}}><span>DAILY WORD</span><span>{String(index+1).padStart(2,"0")} / 10</span></div>
 </AbsoluteFill>;
};

export const DailyWordFilm = () => <AbsoluteFill style={{backgroundColor:"#0b1711"}}>
 {scenes.map((item,index)=><Sequence key={item.eyebrow} from={index*540} durationInFrames={540}><Scene item={item} index={index}/></Sequence>)}
 <Audio src={staticFile("narration.mp3")} volume={0.96}/>
</AbsoluteFill>;