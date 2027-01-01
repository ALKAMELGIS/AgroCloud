"use strict";(globalThis.webpackChunkagrocloud_management=globalThis.webpackChunkagrocloud_management||[]).push([[387,2768,5625],{22768(t,e,a){a.d(e,{A:()=>C});var n=a(9950),i=a(72004),r=a(65698);function o(t){return String(t).match(/[\d.\-+]*\s*(.*)/)[1]||""}function s(t){return parseFloat(t)}var l=a(88283),h=a(96195),p=a(25853),d=a(48802),u=a(54212),m=a(43396);function c(t){return(0,m.Ay)("MuiSkeleton",t)}(0,u.A)("MuiSkeleton",["root","text","rectangular","rounded","circular","pulse","wave","withChildren","fitContent","heightAuto"]);var g=a(44414);const f=l.i7`
  0% {
    opacity: 1;
  }

  50% {
    opacity: 0.4;
  }

  100% {
    opacity: 1;
  }
`,v=l.i7`
  0% {
    transform: translateX(-100%);
  }

  50% {
    /* +0.5s of delay between each loop */
    transform: translateX(100%);
  }

  100% {
    transform: translateX(100%);
  }
`,b="string"!==typeof f?l.AH`
        animation: ${f} 2s ease-in-out 0.5s infinite;
      `:null,w="string"!==typeof v?l.AH`
        &::after {
          animation: ${v} 2s linear 0.5s infinite;
        }
      `:null,y=(0,h.Ay)("span",{name:"MuiSkeleton",slot:"Root",overridesResolver:(t,e)=>{const{ownerState:a}=t;return[e.root,e[a.variant],!1!==a.animation&&e[a.animation],a.hasChildren&&e.withChildren,a.hasChildren&&!a.width&&e.fitContent,a.hasChildren&&!a.height&&e.heightAuto]}})((0,p.A)(({theme:t})=>{const e=o(t.shape.borderRadius)||"px",a=s(t.shape.borderRadius);return{display:"block",backgroundColor:t.vars?t.vars.palette.Skeleton.bg:t.alpha(t.palette.text.primary,"light"===t.palette.mode?.11:.13),height:"1.2em",variants:[{props:{variant:"text"},style:{marginTop:0,marginBottom:0,height:"auto",transformOrigin:"0 55%",transform:"scale(1, 0.60)",borderRadius:`${a}${e}/${Math.round(a/.6*10)/10}${e}`,"&:empty:before":{content:'"\\00a0"'}}},{props:{variant:"circular"},style:{borderRadius:"50%"}},{props:{variant:"rounded"},style:{borderRadius:(t.vars||t).shape.borderRadius}},{props:({ownerState:t})=>t.hasChildren,style:{"& > *":{visibility:"hidden"}}},{props:({ownerState:t})=>t.hasChildren&&!t.width,style:{maxWidth:"fit-content"}},{props:({ownerState:t})=>t.hasChildren&&!t.height,style:{height:"auto"}},{props:{animation:"pulse"},style:b||{animation:`${f} 2s ease-in-out 0.5s infinite`}},{props:{animation:"wave"},style:{position:"relative",overflow:"hidden",WebkitMaskImage:"-webkit-radial-gradient(white, black)","&::after":{background:`linear-gradient(\n                90deg,\n                transparent,\n                ${(t.vars||t).palette.action.hover},\n                transparent\n              )`,content:'""',position:"absolute",transform:"translateX(-100%)",bottom:0,left:0,right:0,top:0}}},{props:{animation:"wave"},style:w||{"&::after":{animation:`${v} 2s linear 0.5s infinite`}}}]}})),C=n.forwardRef(function(t,e){const a=(0,d.b)({props:t,name:"MuiSkeleton"}),{animation:n="pulse",className:o,component:s="span",height:l,style:h,variant:p="text",width:u,...m}=a,f={...a,animation:n,component:s,variant:p,hasChildren:Boolean(m.children)},v=(t=>{const{classes:e,variant:a,animation:n,hasChildren:i,width:o,height:s}=t,l={root:["root",a,n,i&&"withChildren",i&&!o&&"fitContent",i&&!s&&"heightAuto"]};return(0,r.A)(l,c,e)})(f);return(0,g.jsx)(y,{as:s,ref:e,className:(0,i.A)(v.root,o),ownerState:f,...m,style:{width:u,height:l,...h}})})}}]);