import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

const BASE = "https://amithdombawala.github.io/daily-word-bible/";
const scenes = [
 {title:"දිනපතා දේව වචනය",eyebrow:"DAILY WORD APP",body:"දේව වචනය කියවීමට, මෙනෙහි කිරීමට සහ ඇදහිල්ලෙන් වර්ධනය වීමට ඔබේ දෛනික සහායකයා.",step:"01  •  යෙදුම විවෘත කිරීම",detail:"දුරකථනයෙන් හෝ පරිගණකයෙන් Daily Word වෙත පිවිසෙන්න.",image:"imageshero-cross.jpg.jfif"},
 {title:"දවසේ බයිබල් පාඨය",eyebrow:"TODAY'S SCRIPTURE",body:"අද දිනයට නියමිත බයිබල් පාඨය සිංහලෙන් සහ ඉංග්‍රීසියෙන් කියවන්න.",step:"02  •  පාඨය කියවීම",detail:"දිනය තෝරාගෙන එදිනට අදාළ පාඨය බලන්න. කියවීමේ සැලැස්මෙන් වෙනත් දිනත් තෝරාගත හැකිය.",image:"open-bible-landscape-v2.jpg"},
 {title:"අර්ථය මෙනෙහි කරන්න",eyebrow:"VERSE MEANING",body:"පාඨයේ අදහස තේරුම්ගෙන ඔබේ ජීවිතයට අදාළ කරගන්න.",step:"03  •  අර්ථය",detail:"පාඨයට පහළින් ඇති අර්ථය කියවා මොහොතක් නිහඬව මෙනෙහි කරන්න.",image:"open-bible-background.jpg"},
 {title:"සම්බන්ධිත බයිබල් පාඨ",eyebrow:"RELATED VERSES",body:"එකම අදහසට සම්බන්ධ වෙනත් බයිබල් පාඨ සොයා බලන්න.",step:"04  •  තවත් පාඨ සොයන්න",detail:"Related Verses තෝරා අදාළ යොමු සහ පැහැදිලි කිරීම් කියවන්න.",image:"imagesbg-bible.jpg.jpeg"},
 {title:"කියවීමේ දින සටහන",eyebrow:"READING STREAK",body:"ඔබ කියවූ දින සලකුණු කර ඔබේ දෛනික පුරුද්ද පවත්වාගන්න.",step:"05  •  කියවීම සලකුණු කිරීම",detail:"කියවීම අවසන් වූ පසු සම්පූර්ණ කළ බව සලකුණු කරන්න. Recovery Code එකත් ආරක්ෂිතව තබාගන්න.",image:"open-bible-landscape-v2.jpg"},
 {title:"මාසික සඟරාව",eyebrow:"MONTHLY JOURNAL",body:"ඔබගේ මෙනෙහි කිරීම් සහ කියවීමේ ගමන නැවත බලන්න.",step:"06  •  සටහන් තබාගැනීම",detail:"ඔබේ අදහස් ලියා Save කරන්න. Monthly Journal තුළින් මාසය අනුව සටහන් නැවත කියවන්න.",image:"imagesbg-bible.jpg.jpeg"},
 {title:"යාච්ඤා සහ සාක්ෂි",eyebrow:"PRAYER NOTES • TESTIMONY",body:"යාච්ඤා ඉල්ලීම් සහ දෙවියන්වහන්සේ කළ දේවල් ප්‍රජාව සමඟ බෙදාගන්න.",step:"07  •  Other මෙනුව",detail:"Other විවෘත කර Daily Discussion, Prayer Notes හෝ Daily Testimony තෝරන්න. ඔබේ පණිවිඩය ලියා පළ කරන්න.",image:"open-bible-background.jpg"},
 {title:"බයිබලය ගැඹුරින් අධ්‍යයනය",eyebrow:"CHARACTER • COMMENTARY • TIMELINE",body:"බයිබලයේ චරිත, ඉගැන්වීම් සහ ඉතිහාසය තවත් හොඳින් හඳුනාගන්න.",step:"08  •  අධ්‍යයන මෙවලම්",detail:"Other මෙනුවෙන් Bible Character Study, Bible Commentary සහ Bible Timeline වෙත යන්න.",image:"timeline-scenes.webp.png"},
 {title:"පදය රූපයක් ලෙස",eyebrow:"VERSE ON IMAGE",body:"ඔබ කැමති බයිබල් පදයක් අලංකාර රූපයක් සමඟ සකස් කරගන්න.",step:"09  •  රූපයක් සකස් කිරීම",detail:"Other මෙනුවේ Verse on Image තෝරා පදය සහ පෙනුම සකස් කර රූපය ලබාගන්න. Dark Mode ද අවශ්‍ය පරිදි මාරු කරන්න.",image:"imageshero-cross.jpg.jfif"},
 {title:"දිනපතා වර්ධනය වෙමු",eyebrow:"DAILY WORD",body:"කියවන්න. මෙනෙහි කරන්න. යාච්ඤා කරන්න. දේව වචනය ඔබේ ජීවිතයට ආලෝකයක් කරගන්න.",step:"10  •  දිනපතා භාවිතය",detail:"සෑම දිනකම යෙදුම විවෘත කර ඔබේ ඇදහිල්ලේ ගමන ඉදිරියට ගෙනයන්න.",image:"open-bible-landscape-v2.jpg"}
];

const Scene = ({item,index}) => {
 const frame=useCurrentFrame();
 const opacity=interpolate(frame,[0,22,490,540],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const zoom=interpolate(frame,[0,540],[1.07,1]);
 const rise=interpolate(frame,[0,38],[28,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 return <AbsoluteFill style={{backgroundColor:"#0b1711",opacity}}>
  <AbsoluteFill style={{overflow:"hidden"}}><Img src={BASE+item.image} style={{width:"100%",height:"100%",objectFit:"cover",transform:"scale("+zoom+")",filter:"brightness(.43) saturate(.72)"}}/></AbsoluteFill>
  <AbsoluteFill style={{background:"linear-gradient(90deg,rgba(5,15,10,.94),rgba(8,22,14,.72) 58%,rgba(8,18,12,.2)),linear-gradient(0deg,rgba(5,12,8,.7),transparent 65%)"}}/>
  <div style={{position:"absolute",left:145,top:125,width:5,height:112,borderRadius:8,background:"#c39a54"}}/>
  <div style={{position:"absolute",left:185,top:125,right:145,bottom:110,display:"flex",flexDirection:"column",justifyContent:"center",color:"#f7f4e9",opacity,transform:"translateY("+rise+"px)"}}>
   <div style={{color:"#dfbd82",fontSize:21,fontWeight:800,letterSpacing:5,marginBottom:26}}>{item.eyebrow}</div>
   <div style={{fontFamily:"'Noto Sans Sinhala',sans-serif",fontSize:62,lineHeight:1.35,fontWeight:800,maxWidth:1250,textShadow:"0 4px 30px #0008"}}>{item.title}</div>
   <div style={{marginTop:25,fontFamily:"'Noto Sans Sinhala',sans-serif",fontSize:30,lineHeight:1.6,color:"#f2e6ce",maxWidth:1120}}>{item.body}</div>
   <div style={{marginTop:36,padding:"17px 24px",maxWidth:1120,border:"1px solid rgba(220,190,135,.48)",borderRadius:14,background:"rgba(8,25,16,.72)"}}>
    <div style={{fontFamily:"'Noto Sans Sinhala',sans-serif",fontSize:25,fontWeight:800,color:"#e8c58b"}}>{item.step}</div>
    <div style={{marginTop:8,fontFamily:"'Noto Sans Sinhala',sans-serif",fontSize:22,lineHeight:1.55,color:"#fff9eb"}}>{item.detail}</div>
   </div>
  </div>
  <div style={{position:"absolute",left:185,right:145,bottom:48,display:"flex",justifyContent:"space-between",color:"rgba(255,255,255,.65)",fontSize:15,letterSpacing:3}}><span>දිනපතා දේව වචනය  |  DAILY WORD</span><span>{String(index+1).padStart(2,"0")} / 10</span></div>
 </AbsoluteFill>;
};
export const DailyWordFilm=()=> <AbsoluteFill style={{backgroundColor:"#0b1711"}}>
 {scenes.map((item,index)=><Sequence key={item.eyebrow} from={index*540} durationInFrames={540}><Scene item={item} index={index}/></Sequence>)}
 <Audio src={staticFile("narration.mp3")} volume={1}/>
</AbsoluteFill>;
