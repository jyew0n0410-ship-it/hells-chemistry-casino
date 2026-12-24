"use client";
export default function Char({src,size=72,className="",alt=""}){
return(<img src={src} alt={alt} width={size} className={`char ${className}`} style={{width:size,height:"auto"}} onError={e=>{e.currentTarget.style.display="none";}}/>);}
