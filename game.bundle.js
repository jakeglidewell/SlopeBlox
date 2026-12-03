// Slopestyle source fingerprint: 5190ae60b00a6f98b2b6a46b424baf655fccb4affc7ee90859f2e07af21928ef
(()=>{var a0=Object.defineProperty;var Un=(n,e,t)=>()=>{if(t)throw t[0];try{return n&&(e=n(n=0)),e}catch(i){throw t=[i],i}};var l0=(n,e)=>{for(var t in e)a0(n,t,{get:e[t],enumerable:!0})};function fd(n){return oa(n)}function h0(n,e){let t=Math.max(0,Number.isFinite(n)?n:0),i=Math.max(0,Number.isFinite(e)?e:0);return 1+.07*(Math.sin((t+i)*.046+.3)-Math.sin(t*.046+.3))}function ra(n){let e=Math.max(0,Number.isFinite(n)?n:0);return Math.sin(e*.11)*.45+Math.sin(e*.38)*.18}function d0(n){let e=Math.max(0,Number.isFinite(n)?n:0);return Math.min(3,Math.floor(e/72))}function Oc(n){let e=Math.floor(Math.max(0,Number.isFinite(n)?n:0)/36);return dd[Math.floor(e/4)%dd.length]}function oa(n){let e=Math.max(0,Number.isFinite(n)?n:0);return Math.sin(e*.035-.5)*2.8+Math.sin(e*.082+.7)}function f0(n,{halfWidth:e=24,seed:t=1}={}){if(!Number.isInteger(n)||n<0)throw new RangeError("Chunk index must be a non-negative integer");if(!Number.isFinite(e)||e<=0)throw new RangeError("Slope half-width must be positive and finite");let i=d0(n*36),s=Oc(n*36),o={summit:7,forest:15,rocky:10,glow:9}[s]+i*2,a=Array.from({length:o},(l,c)=>{let h=Hr(t,n,c,4)<.5?-1:1,u=36/o,d=n*36+(c+.3+Hr(t,n,c,0)*.4)*u,f=2.2+Hr(t,n,c,1)*17,p={summit:.46,forest:.1,rocky:.68,glow:.22}[s];return Object.freeze({kind:Hr(t,n,c,2)<p?"rock":"pine",size:.72+Hr(t,n,c,3)*.75,x:h*(e+f),z:d})});return Object.freeze({biome:s,index:n,tier:i,scenery:Object.freeze(a)})}function aa(n,e,t={}){if(!Number.isFinite(e)||e<0)throw new RangeError("View distance must be non-negative and finite");let i=Math.max(0,Number.isFinite(n)?n:0),s=Math.floor(i/36),r=Math.floor((i+e)/36);return Array.from({length:r-s+1},(o,a)=>u0(s+a,t))}function Wr(n,e){let t=Vr((e/n.height-.36)/.64,0,1);return n.width*(.058+.285*t**1.16)}function pd(n,e,t,i=1,s=24){let r=(e-t)*14*Vr(i||1,.82,1),o=Math.max(1,Wr(n,n.height*.78));return e-r*s/o}function ri(n,e,t,{halfWidth:i=24,travel:s=0,viewDistance:r=44}={}){let o=Vr(t.z,0,r),a=1-o/r,l=a*a*(3-2*a),c=n.height*(.36+l*(.78-.36)),h=.23+l*.77,u=Vr(o/7,0,1),d=u*u*(3-2*u),f=(ra(s+o)-ra(s))*d,p=c-f*h*n.height*.045,y=Wr(n,p)*(1+(h0(s,o)-1)*d),m=(fd(s+o)-fd(s))*d;return Object.freeze({alpha:Vr(l*1.6+.2,0,1),pathHalf:y,scale:h,x:n.width/2+(t.x-e+m)/i*y,y:p})}var dd,Vr,c0,Hr,Gr,u0,la=Un(()=>{dd=Object.freeze(["summit","forest","rocky","glow"]),Vr=(n,e,t)=>Math.min(t,Math.max(e,n)),c0=n=>{let e=n|0;return e=Math.imul(e^e>>>16,2146121005),e=Math.imul(e^e>>>15,2221713035),(e^e>>>16)>>>0},Hr=(n,e,t,i)=>c0(n^Math.imul(e+1,2654435761)^Math.imul(t+1,2246822507)^i)/4294967296;Gr=new Map,u0=(n,e)=>{let t=[n,e.halfWidth??24,e.seed??1].join(":"),i=Gr.get(t);return i||(i=f0(n,e),Gr.set(t,i),Gr.size>32&&Gr.delete(Gr.keys().next().value)),i}});function p0(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function m0(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function io(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Pf(){let n=io("canvas");return n.style.display="block",n}function Xh(...n){let e="THREE."+n.shift();_r?_r("log",e,...n):console.log(e,...n)}function Lf(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function it(...n){n=Lf(n);let e="THREE."+n.shift();if(_r)_r("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function ct(...n){n=Lf(n);let e="THREE."+n.shift();if(_r)_r("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function $r(...n){let e=n.join(" ");e in md||(md[e]=!0,it(...n))}function Nf(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}function Cr(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(En[n&255]+En[n>>8&255]+En[n>>16&255]+En[n>>24&255]+"-"+En[e&255]+En[e>>8&255]+"-"+En[e>>16&15|64]+En[e>>24&255]+"-"+En[t&63|128]+En[t>>8&255]+"-"+En[t>>16&255]+En[t>>24&255]+En[i&255]+En[i>>8&255]+En[i>>16&255]+En[i>>24&255]).toLowerCase()}function Et(n,e,t){return Math.max(e,Math.min(t,n))}function g0(n,e){return(n%e+e)%e}function Bc(n,e,t){return(1-t)*n+t*e}function Ff(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function qh(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function _0(n,e){if(e.constructor===Float32Array)return n;let t=qh(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function x0(n,e){if(e.constructor===Float32Array)return n;let t=qh(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}function y0(){let n={enabled:!0,workingColorSpace:to,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Ot&&(s.r=Fi(s.r),s.g=Fi(s.g),s.b=Fi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ot&&(s.r=fr(s.r),s.g=fr(s.g),s.b=fr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Gi?no:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[to]:{primaries:e,whitePoint:i,transfer:no,toXYZ:_d,fromXYZ:xd,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:An},outputColorSpaceConfig:{drawingBufferColorSpace:An}},[An]:{primaries:e,whitePoint:i,transfer:Ot,toXYZ:_d,fromXYZ:xd,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:An}}}),n}function Fi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function fr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}function Hc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Ya.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(it("Texture: Unable to serialize Texture."),{})}function Wc(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}function jc(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Is.fromArray(n,r);let a=s.x*Math.abs(Is.x)+s.y*Math.abs(Is.y)+s.z*Math.abs(Is.z),l=e.dot(Is),c=t.dot(Is),h=i.dot(Is);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}function F0(n,e,t,i,s,r,o,a){let l;if(e.side===Mn?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,e.side===ms,a),l===null)return null;ba.copy(a),ba.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(ba);return c<t.near||c>t.far?null:{distance:c,point:ba.clone(),object:n}}function wa(n,e,t,i,s,r,o,a,l,c){n.getVertexPosition(a,ya),n.getVertexPosition(l,va),n.getVertexPosition(c,Ma);let h=F0(n,e,t,i,ya,va,Ma,Cd);if(h){let u=new F;as.getBarycoord(Cd,ya,va,Ma,u),s&&(h.uv=as.getInterpolatedAttribute(s,a,l,c,u,new Ve)),r&&(h.uv1=as.getInterpolatedAttribute(r,a,l,c,u,new Ve)),o&&(h.normal=as.getInterpolatedAttribute(o,a,l,c,u,new F),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new F,materialIndex:0};as.getNormal(ya,va,Ma,d.normal),h.face=d,h.barycoord=u}return h}function Aa(n,e,t,i,s,r,o){let a=n.geometry.attributes.position;if(ja.fromBufferAttribute(a,s),Qa.fromBufferAttribute(a,r),t.distanceSqToSegment(ja,Qa,sh,Ld)>i)return;sh.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(sh);if(!(c<e.near||c>e.far))return{distance:c,point:Ld.clone().applyMatrix4(n.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:n}}function Od(n,e,t,i,s,r,o){let a=fh.distanceSqToPoint(n);if(a<t){let l=new F;fh.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}function Yh(){let n=0,e=0,t=0,i=0;function s(r,o,a,l){n=r,e=a,t=-3*r+3*o-2*a-l,i=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let d=(o-r)/c-(a-r)/(c+h)+(a-o)/h,f=(a-o)/h-(l-o)/(h+u)+(l-a)/u;d*=h,f*=h,s(o,a,d,f)},calc:function(r){let o=r*r,a=o*r;return n+e*r+t*o+i*a}}}function zd(n,e,t,i,s){let r=(i-e)*.5,o=(s-t)*.5,a=n*n,l=n*a;return(2*t-2*i+r+o)*l+(-3*t+3*i-2*r-o)*a+r*n+t}function U0(n,e){let t=1-n;return t*t*e}function B0(n,e){return 2*(1-n)*n*e}function z0(n,e){return n*n*e}function jr(n,e,t,i){return U0(n,e)+B0(n,t)+z0(n,i)}function k0(n,e){let t=1-n;return t*t*t*e}function H0(n,e){let t=1-n;return 3*t*t*n*e}function G0(n,e){return 3*(1-n)*n*n*e}function V0(n,e){return n*n*n*e}function Qr(n,e,t,i,s){return k0(n,e)+H0(n,t)+G0(n,i)+V0(n,s)}function W0(n,e,t=2){let i=e&&e.length,s=i?e[0]*t:n.length,r=Uf(n,0,s,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(i&&(r=J0(n,e,r,t)),n.length>80*t){a=n[0],l=n[1];let h=a,u=l;for(let d=t;d<s;d+=t){let f=n[d],p=n[d+1];f<a&&(a=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-a,u-l),c=c!==0?32767/c:0}return bo(r,o,t,a,l,c,0),o}function Uf(n,e,t,i,s){let r;if(s===og(n,e,t,i)>0)for(let o=e;o<t;o+=i)r=Hd(o/i|0,n[o],n[o+1],r);else for(let o=t-i;o>=e;o-=i)r=Hd(o/i|0,n[o],n[o+1],r);return r&&br(r,r.next)&&(Eo(r),r=r.next),r}function Ds(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(br(t,t.next)||qt(t.prev,t,t.next)===0)){if(Eo(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function bo(n,e,t,i,s,r,o){if(!n)return;!o&&r&&eg(n,i,s,r);let a=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(r?q0(n,i,s,r):X0(n)){e.push(l.i,n.i,c.i),Eo(n),n=c.next,a=c.next;continue}if(n=c,n===a){o?o===1?(n=Y0(Ds(n),e),bo(n,e,t,i,s,r,2)):o===2&&Z0(n,e,t,i,s,r):bo(Ds(n),e,t,i,s,r,1);break}}}function X0(n){let e=n.prev,t=n,i=n.next;if(qt(e,t,i)>=0)return!1;let s=e.x,r=t.x,o=i.x,a=e.y,l=t.y,c=i.y,h=Math.min(s,r,o),u=Math.min(a,l,c),d=Math.max(s,r,o),f=Math.max(a,l,c),p=i.next;for(;p!==e;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&Kr(s,a,r,l,o,c,p.x,p.y)&&qt(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function q0(n,e,t,i){let s=n.prev,r=n,o=n.next;if(qt(s,r,o)>=0)return!1;let a=s.x,l=r.x,c=o.x,h=s.y,u=r.y,d=o.y,f=Math.min(a,l,c),p=Math.min(h,u,d),y=Math.max(a,l,c),m=Math.max(h,u,d),g=ph(f,p,e,t,i),v=ph(y,m,e,t,i),M=n.prevZ,S=n.nextZ;for(;M&&M.z>=g&&S&&S.z<=v;){if(M.x>=f&&M.x<=y&&M.y>=p&&M.y<=m&&M!==s&&M!==o&&Kr(a,h,l,u,c,d,M.x,M.y)&&qt(M.prev,M,M.next)>=0||(M=M.prevZ,S.x>=f&&S.x<=y&&S.y>=p&&S.y<=m&&S!==s&&S!==o&&Kr(a,h,l,u,c,d,S.x,S.y)&&qt(S.prev,S,S.next)>=0))return!1;S=S.nextZ}for(;M&&M.z>=g;){if(M.x>=f&&M.x<=y&&M.y>=p&&M.y<=m&&M!==s&&M!==o&&Kr(a,h,l,u,c,d,M.x,M.y)&&qt(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;S&&S.z<=v;){if(S.x>=f&&S.x<=y&&S.y>=p&&S.y<=m&&S!==s&&S!==o&&Kr(a,h,l,u,c,d,S.x,S.y)&&qt(S.prev,S,S.next)>=0)return!1;S=S.nextZ}return!0}function Y0(n,e){let t=n;do{let i=t.prev,s=t.next.next;!br(i,s)&&zf(i,t,t.next,s)&&wo(i,s)&&wo(s,i)&&(e.push(i.i,t.i,s.i),Eo(t),Eo(t.next),t=n=s),t=t.next}while(t!==n);return Ds(t)}function Z0(n,e,t,i,s,r){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&ig(o,a)){let l=kf(o,a);o=Ds(o,o.next),l=Ds(l,l.next),bo(o,e,t,i,s,r,0),bo(l,e,t,i,s,r,0);return}a=a.next}o=o.next}while(o!==n)}function J0(n,e,t,i){let s=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*i,l=r<o-1?e[r+1]*i:n.length,c=Uf(n,a,l,i,!1);c===c.next&&(c.steiner=!0),s.push(ng(c))}s.sort(K0);for(let r=0;r<s.length;r++)t=$0(s[r],t);return t}function K0(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function $0(n,e){let t=j0(n,e);if(!t)return e;let i=kf(t,n);return Ds(i,i.next),Ds(t,t.next)}function j0(n,e){let t=e,i=n.x,s=n.y,r=-1/0,o;if(br(n,t))return t;do{if(br(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=i&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===i))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,l=o.x,c=o.y,h=1/0;t=o;do{if(i>=t.x&&t.x>=l&&i!==t.x&&Bf(s<c?i:r,s,l,c,s<c?r:i,s,t.x,t.y)){let u=Math.abs(s-t.y)/(i-t.x);wo(t,n)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&Q0(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function Q0(n,e){return qt(n.prev,n,e.prev)<0&&qt(e.next,n,n.next)<0}function eg(n,e,t,i){let s=n;do s.z===0&&(s.z=ph(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,tg(s)}function tg(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let o=i,a=0;for(let c=0;c<t&&(a++,o=o.nextZ,!!o);c++);let l=t;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||i.z<=o.z)?(s=i,i=i.nextZ,a--):(s=o,o=o.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=o}r.nextZ=null,t*=2}while(e>1);return n}function ph(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function ng(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Bf(n,e,t,i,s,r,o,a){return(s-o)*(e-a)>=(n-o)*(r-a)&&(n-o)*(i-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(i-a)}function Kr(n,e,t,i,s,r,o,a){return!(n===o&&e===a)&&Bf(n,e,t,i,s,r,o,a)}function ig(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!sg(n,e)&&(wo(n,e)&&wo(e,n)&&rg(n,e)&&(qt(n.prev,n,e.prev)||qt(n,e.prev,e))||br(n,e)&&qt(n.prev,n,n.next)>0&&qt(e.prev,e,e.next)>0)}function qt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function br(n,e){return n.x===e.x&&n.y===e.y}function zf(n,e,t,i){let s=Pa(qt(n,e,t)),r=Pa(qt(n,e,i)),o=Pa(qt(t,i,n)),a=Pa(qt(t,i,e));return!!(s!==r&&o!==a||s===0&&Ia(n,t,e)||r===0&&Ia(n,i,e)||o===0&&Ia(t,n,i)||a===0&&Ia(t,e,i))}function Ia(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function Pa(n){return n>0?1:n<0?-1:0}function sg(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&zf(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function wo(n,e){return qt(n.prev,n,n.next)<0?qt(n,e,n.next)>=0&&qt(n,n.prev,e)>=0:qt(n,e,n.prev)<0||qt(n,n.next,e)<0}function rg(n,e){let t=n,i=!1,s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function kf(n,e){let t=mh(n.i,n.x,n.y),i=mh(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function Hd(n,e,t,i){let s=mh(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function Eo(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function mh(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function og(n,e,t,i){let s=0;for(let r=e,o=t-i;r<t;r+=i)s+=(n[o]-n[r])*(n[r+1]+n[o+1]),o=r;return s}function Gd(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Vd(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}function ag(n,e){if(e.shapes=[],Array.isArray(n))for(let t=0,i=n.length;t<i;t++){let s=n[t];e.shapes.push(s.uuid)}else e.shapes.push(n.uuid);return e}function ks(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(Wd(s))s.isRenderTargetTexture?(it("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(Wd(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function Rn(n){let e={};for(let t=0;t<n.length;t++){let i=ks(n[t]);for(let s in i)e[s]=i[s]}return e}function Wd(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function lg(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Zh(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Tt.workingColorSpace}function hr(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function La(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}function Gf(n,e,t,i,s){let r=1-n;return r*r*r*e+3*r*r*n*t+3*r*n*n*i+n*n*n*s}function ug(n,e,t,i,s){let r=1-n;return 3*r*r*(t-e)+6*r*n*(i-t)+3*n*n*(s-i)}function dg(n,e,t,i,s){let r=(n-e)/(s-e);for(let o=0;o<8;o++){let a=Gf(r,e,t,i,s)-n;if(Math.abs(a)<1e-10)break;let l=ug(r,e,t,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}function Xd(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function qd(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}function $h(n,e,t,i){let s=Mg(i);switch(t){case Bh:return n*e;case kh:return n*e/s.components*s.byteLength;case Pl:return n*e/s.components*s.byteLength;case gs:return n*e*2/s.components*s.byteLength;case Ll:return n*e*2/s.components*s.byteLength;case zh:return n*e*3/s.components*s.byteLength;case mi:return n*e*4/s.components*s.byteLength;case Nl:return n*e*4/s.components*s.byteLength;case Oo:case Uo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Bo:case zo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Fl:case Ul:return Math.max(n,16)*Math.max(e,8)/4;case Dl:case Ol:return Math.max(n,8)*Math.max(e,8)/2;case Bl:case zl:case Hl:case Gl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case kl:case ko:case Vl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Wl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Xl:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case ql:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Yl:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Zl:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Jl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Kl:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case $l:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case jl:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Ql:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case ec:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case tc:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case nc:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case ic:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case sc:case rc:case oc:return Math.ceil(n/4)*Math.ceil(e/4)*16;case ac:case lc:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Ho:case cc:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Mg(n){switch(n){case Fn:case Dh:return{byteLength:1,components:1};case Rr:case Fh:case pi:return{byteLength:2,components:1};case Cl:case Il:return{byteLength:2,components:4};case di:case Rl:case fi:return{byteLength:4,components:1};case Oh:case Uh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}var $d,vh,jd,Fs,Qd,Er,ms,Mn,Kt,Os,Tr,Mh,Sh,bh,ef,Us,tf,nf,sf,rf,of,af,lf,cf,wh,Eh,hf,uf,df,ff,pf,mf,gf,_f,xf,Ua,Ba,za,mr,ka,Ha,Ga,Va,Th,yf,vf,vi,Ah,Rh,Ch,Do,Ih,Ph,Lh,Nh,Bs,Ar,El,Tl,Ns,_i,Wa,_n,Mf,Fo,Ln,Al,ki,Fn,Dh,Fh,Rr,Rl,di,fi,pi,Cl,Il,zs,Oh,Uh,Bh,zh,mi,Oi,Hi,kh,Pl,gs,Ll,Nl,Oo,Uo,Bo,zo,Dl,Fl,Ol,Ul,Bl,zl,kl,Hl,Gl,ko,Vl,Wl,Xl,ql,Yl,Zl,Jl,Kl,$l,jl,Ql,ec,tc,nc,ic,sc,rc,oc,ac,lc,Ho,cc,eo,Xa,Fa,ch,hh,uh,dh,Sf,hc,bf,Gi,An,to,no,Ot,Oa,wf,Ef,Tf,Af,Hh,Rf,Cf,Gh,Vh,If,Wh,Kn,gr,md,_r,Df,xi,En,Uc,qa,jh,Ve,kn,Qh,F,zc,gd,eu,ut,kc,_d,xd,Tt,er,Ya,v0,xr,M0,Gc,Nn,tu,Xt,Za,Hn,so,Ja,wl,Lt,tr,oi,S0,b0,ns,ca,Bn,yd,vd,hi,ro,w0,Md,nr,Ii,ha,Xr,E0,T0,Sd,bd,wd,Ed,A0,ir,Vc,an,Bt,R0,yr,Of,is,ua,nt,Tn,oo,ao,ai,Pi,Xc,Li,sr,rr,Td,qc,Yc,Zc,Jc,Kc,$c,as,ls,Ni,li,da,or,ar,lr,ss,rs,Cs,qr,fa,pa,Is,on,ma,C0,dn,lo,co,yt,I0,Yr,Qc,cs,P0,Jn,eh,cr,zn,Zr,gn,kt,th,L0,N0,ci,D0,yi,Di,nh,ga,_a,vr,Dn,Ad,Ps,xa,Rd,ya,va,Ma,ih,Sa,Cd,ba,sn,Ka,Ls,O0,Ea,hs,Id,$a,Mr,ja,Qa,Pd,Jr,Ta,sh,Ld,el,Nd,Dd,ho,tl,Fd,fh,Ra,Ca,uo,fo,po,Ui,mo,go,Ut,_o,$n,Bi,nl,ui,Gn,Sr,il,Ud,Bd,rh,oh,ah,sl,xo,rl,yo,ol,vo,al,Mo,kd,ll,So,zi,gh,pr,To,us,Ao,Hf,cg,hg,jn,cl,vn,hl,ul,ds,dl,fl,pl,ml,Vn,fs,gl,_l,xl,Ro,ps,yl,vl,Vf,Ml,Co,Io,lh,Yd,Zd,Sl,Na,Da,gi,Po,os,Jd,Kd,Pn,Lo,_h,No,ur,dr,wr,bl,Jh,fg,Kh,pg,mg,gg,_g,xg,yg,vg,xh,Vt,Tb,nu,yh,iu=Un(()=>{$d=0,vh=1,jd=2,Fs=1,Qd=2,Er=3,ms=0,Mn=1,Kt=2,Os=0,Tr=1,Mh=2,Sh=3,bh=4,ef=5,Us=100,tf=101,nf=102,sf=103,rf=104,of=200,af=201,lf=202,cf=203,wh=204,Eh=205,hf=206,uf=207,df=208,ff=209,pf=210,mf=211,gf=212,_f=213,xf=214,Ua=0,Ba=1,za=2,mr=3,ka=4,Ha=5,Ga=6,Va=7,Th=0,yf=1,vf=2,vi=0,Ah=1,Rh=2,Ch=3,Do=4,Ih=5,Ph=6,Lh=7,Nh=300,Bs=301,Ar=302,El=303,Tl=304,Ns=1e3,_i=1001,Wa=1002,_n=1003,Mf=1004,Fo=1005,Ln=1006,Al=1007,ki=1008,Fn=1009,Dh=1010,Fh=1011,Rr=1012,Rl=1013,di=1014,fi=1015,pi=1016,Cl=1017,Il=1018,zs=1020,Oh=35902,Uh=35899,Bh=1021,zh=1022,mi=1023,Oi=1026,Hi=1027,kh=1028,Pl=1029,gs=1030,Ll=1031,Nl=1033,Oo=33776,Uo=33777,Bo=33778,zo=33779,Dl=35840,Fl=35841,Ol=35842,Ul=35843,Bl=36196,zl=37492,kl=37496,Hl=37488,Gl=37489,ko=37490,Vl=37491,Wl=37808,Xl=37809,ql=37810,Yl=37811,Zl=37812,Jl=37813,Kl=37814,$l=37815,jl=37816,Ql=37817,ec=37818,tc=37819,nc=37820,ic=37821,sc=36492,rc=36494,oc=36495,ac=36283,lc=36284,Ho=36285,cc=36286,eo=2300,Xa=2301,Fa=2302,ch=2303,hh=2400,uh=2401,dh=2402,Sf=3200,hc=0,bf=1,Gi="",An="srgb",to="srgb-linear",no="linear",Ot="srgb",Oa=7680,wf=519,Ef=512,Tf=513,Af=514,Hh=515,Rf=516,Cf=517,Gh=518,Vh=519,If=35044,Wh="300 es",Kn=2e3,gr=2001;md={},_r=null;Df={[Ua]:Ua,[za]:Ga,[ka]:ka,[mr]:Ha,[Ba]:Ba,[Ga]:za,[Va]:Va,[Ha]:mr},xi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},En=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Uc=Math.PI/180,qa=180/Math.PI;jh=class jh{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Et(this.x,e.x,t.x),this.y=Et(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Et(this.x,e,t),this.y=Et(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Et(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};jh.prototype.isVector2=!0;Ve=jh,kn=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],d=r[o+0],f=r[o+1],p=r[o+2],y=r[o+3];if(u!==y||l!==d||c!==f||h!==p){let m=l*d+c*f+h*p+u*y;m<0&&(d=-d,f=-f,p=-p,y=-y,m=-m);let g=1-a;if(m<.9995){let v=Math.acos(m),M=Math.sin(v);g=Math.sin(g*v)/M,a=Math.sin(a*v)/M,l=l*g+d*a,c=c*g+f*a,h=h*g+p*a,u=u*g+y*a}else{l=l*g+d*a,c=c*g+f*a,h=h*g+p*a,u=u*g+y*a;let v=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=v,c*=v,h*=v,u*=v}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[o],d=r[o+1],f=r[o+2],p=r[o+3];return e[t]=a*p+h*u+l*f-c*d,e[t+1]=l*p+h*d+c*u-a*f,e[t+2]=c*p+h*f+a*d-l*u,e[t+3]=h*p-a*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(s/2),u=a(r/2),d=l(i/2),f=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:it("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=i+a+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(i>a&&i>u){let f=2*Math.sqrt(1+i-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>u){let f=2*Math.sqrt(1+a-i-u);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-i-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Et(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-s*a,this._w=o*h-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Qh=class Qh{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(gd.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(gd.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*i),h=2*(a*t-r*s),u=2*(r*i-o*t);return this.x=t+l*c+o*u-a*h,this.y=i+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Et(this.x,e.x,t.x),this.y=Et(this.y,e.y,t.y),this.z=Et(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Et(this.x,e,t),this.y=Et(this.y,e,t),this.z=Et(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return zc.copy(this).projectOnVector(e),this.sub(zc)}reflect(e){return this.sub(zc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Et(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Qh.prototype.isVector3=!0;F=Qh,zc=new F,gd=new kn,eu=class eu{constructor(e,t,i,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c)}set(e,t,i,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],f=i[5],p=i[8],y=s[0],m=s[3],g=s[6],v=s[1],M=s[4],S=s[7],T=s[2],x=s[5],_=s[8];return r[0]=o*y+a*v+l*T,r[3]=o*m+a*M+l*x,r[6]=o*g+a*S+l*_,r[1]=c*y+h*v+u*T,r[4]=c*m+h*M+u*x,r[7]=c*g+h*S+u*_,r[2]=d*y+f*v+p*T,r[5]=d*m+f*M+p*x,r[8]=d*g+f*S+p*_,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-i*r*h+i*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,d=a*l-h*r,f=c*r-o*l,p=t*u+i*d+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/p;return e[0]=u*y,e[1]=(s*c-h*i)*y,e[2]=(a*i-s*o)*y,e[3]=d*y,e[4]=(h*t-s*l)*y,e[5]=(s*r-a*t)*y,e[6]=f*y,e[7]=(i*l-c*t)*y,e[8]=(o*t-i*r)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return $r("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(kc.makeScale(e,t)),this}rotate(e){return $r("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(kc.makeRotation(-e)),this}translate(e,t){return $r("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(kc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};eu.prototype.isMatrix3=!0;ut=eu,kc=new ut,_d=new ut().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),xd=new ut().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Tt=y0();Ya=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{er===void 0&&(er=io("canvas")),er.width=e.width,er.height=e.height;let s=er.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=er}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=io("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Fi(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Fi(t[i]/255)*255):t[i]=Fi(t[i]);return{data:t,width:e.width,height:e.height}}else return it("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},v0=0,xr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:v0++}),this.uuid=Cr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Hc(s[o].image)):r.push(Hc(s[o]))}else r=Hc(s);i.url=r}return t||(e.images[this.uuid]=i),i}};M0=0,Gc=new F,Nn=class n extends xi{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=_i,s=_i,r=Ln,o=ki,a=mi,l=Fn,c=n.DEFAULT_ANISOTROPY,h=Gi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:M0++}),this.uuid=Cr(),this.name="",this.source=new xr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Ve(0,0),this.repeat=new Ve(1,1),this.center=new Ve(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ut,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Gc).x}get height(){return this.source.getSize(Gc).y}get depth(){return this.source.getSize(Gc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){it(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){it(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Nh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ns:e.x=e.x-Math.floor(e.x);break;case _i:e.x=e.x<0?0:1;break;case Wa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ns:e.y=e.y-Math.floor(e.y);break;case _i:e.y=e.y<0?0:1;break;case Wa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Nn.DEFAULT_IMAGE=null;Nn.DEFAULT_MAPPING=Nh;Nn.DEFAULT_ANISOTROPY=1;tu=class tu{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],y=l[2],m=l[6],g=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(c+1)/2,S=(f+1)/2,T=(g+1)/2,x=(h+d)/4,_=(u+y)/4,E=(p+m)/4;return M>S&&M>T?M<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(M),s=x/i,r=_/i):S>T?S<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(S),i=x/s,r=E/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=_/r,s=E/r),this.set(i,s,r,t),this}let v=Math.sqrt((m-p)*(m-p)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(v)<.001&&(v=1),this.x=(m-p)/v,this.y=(u-y)/v,this.z=(d-h)/v,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Et(this.x,e.x,t.x),this.y=Et(this.y,e.y,t.y),this.z=Et(this.z,e.z,t.z),this.w=Et(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Et(this.x,e,t),this.y=Et(this.y,e,t),this.z=Et(this.z,e,t),this.w=Et(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};tu.prototype.isVector4=!0;Xt=tu,Za=class extends xi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ln,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Xt(0,0,e,t),this.scissorTest=!1,this.viewport=new Xt(0,0,e,t),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Nn({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Ln,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new xr(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Hn=class extends Za{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},so=class extends Nn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=_n,this.minFilter=_n,this.wrapR=_i,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Ja=class extends Nn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=_n,this.minFilter=_n,this.wrapR=_i,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},wl=class wl{constructor(e,t,i,s,r,o,a,l,c,h,u,d,f,p,y,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c,h,u,d,f,p,y,m)}set(e,t,i,s,r,o,a,l,c,h,u,d,f,p,y,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=i,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=y,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new wl().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/tr.setFromMatrixColumn(e,0).length(),r=1/tr.setFromMatrixColumn(e,1).length(),o=1/tr.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=o*h,f=o*u,p=a*h,y=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+p*c,t[5]=d-y*c,t[9]=-a*l,t[2]=y-d*c,t[6]=p+f*c,t[10]=o*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,p=c*h,y=c*u;t[0]=d+y*a,t[4]=p*a-f,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=f*a-p,t[6]=y+d*a,t[10]=o*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,p=c*h,y=c*u;t[0]=d-y*a,t[4]=-o*u,t[8]=p+f*a,t[1]=f+p*a,t[5]=o*h,t[9]=y-d*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let d=o*h,f=o*u,p=a*h,y=a*u;t[0]=l*h,t[4]=p*c-f,t[8]=d*c+y,t[1]=l*u,t[5]=y*c+d,t[9]=f*c-p,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let d=o*l,f=o*c,p=a*l,y=a*c;t[0]=l*h,t[4]=y-d*u,t[8]=p*u+f,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=f*u+p,t[10]=d-y*u}else if(e.order==="XZY"){let d=o*l,f=o*c,p=a*l,y=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+y,t[5]=o*h,t[9]=f*u-p,t[2]=p*u-f,t[6]=a*h,t[10]=y*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(S0,e,b0)}lookAt(e,t,i){let s=this.elements;return Bn.subVectors(e,t),Bn.lengthSq()===0&&(Bn.z=1),Bn.normalize(),ns.crossVectors(i,Bn),ns.lengthSq()===0&&(Math.abs(i.z)===1?Bn.x+=1e-4:Bn.z+=1e-4,Bn.normalize(),ns.crossVectors(i,Bn)),ns.normalize(),ca.crossVectors(Bn,ns),s[0]=ns.x,s[4]=ca.x,s[8]=Bn.x,s[1]=ns.y,s[5]=ca.y,s[9]=Bn.y,s[2]=ns.z,s[6]=ca.z,s[10]=Bn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],f=i[13],p=i[2],y=i[6],m=i[10],g=i[14],v=i[3],M=i[7],S=i[11],T=i[15],x=s[0],_=s[4],E=s[8],C=s[12],I=s[1],R=s[5],P=s[9],B=s[13],L=s[2],G=s[6],X=s[10],V=s[14],ne=s[3],W=s[7],j=s[11],te=s[15];return r[0]=o*x+a*I+l*L+c*ne,r[4]=o*_+a*R+l*G+c*W,r[8]=o*E+a*P+l*X+c*j,r[12]=o*C+a*B+l*V+c*te,r[1]=h*x+u*I+d*L+f*ne,r[5]=h*_+u*R+d*G+f*W,r[9]=h*E+u*P+d*X+f*j,r[13]=h*C+u*B+d*V+f*te,r[2]=p*x+y*I+m*L+g*ne,r[6]=p*_+y*R+m*G+g*W,r[10]=p*E+y*P+m*X+g*j,r[14]=p*C+y*B+m*V+g*te,r[3]=v*x+M*I+S*L+T*ne,r[7]=v*_+M*R+S*G+T*W,r[11]=v*E+M*P+S*X+T*j,r[15]=v*C+M*B+S*V+T*te,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],p=e[3],y=e[7],m=e[11],g=e[15],v=l*f-c*d,M=a*f-c*u,S=a*d-l*u,T=o*f-c*h,x=o*d-l*h,_=o*u-a*h;return t*(y*v-m*M+g*S)-i*(p*v-m*T+g*x)+s*(p*M-y*T+g*_)-r*(p*S-y*x+m*_)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-i*(r*h-a*l)+s*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],p=e[12],y=e[13],m=e[14],g=e[15],v=t*a-i*o,M=t*l-s*o,S=t*c-r*o,T=i*l-s*a,x=i*c-r*a,_=s*c-r*l,E=h*y-u*p,C=h*m-d*p,I=h*g-f*p,R=u*m-d*y,P=u*g-f*y,B=d*g-f*m,L=v*B-M*P+S*R+T*I-x*C+_*E;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let G=1/L;return e[0]=(a*B-l*P+c*R)*G,e[1]=(s*P-i*B-r*R)*G,e[2]=(y*_-m*x+g*T)*G,e[3]=(d*x-u*_-f*T)*G,e[4]=(l*I-o*B-c*C)*G,e[5]=(t*B-s*I+r*C)*G,e[6]=(m*S-p*_-g*M)*G,e[7]=(h*_-d*S+f*M)*G,e[8]=(o*P-a*I+c*E)*G,e[9]=(i*I-t*P-r*E)*G,e[10]=(p*x-y*S+g*v)*G,e[11]=(u*S-h*x-f*v)*G,e[12]=(a*C-o*R-l*E)*G,e[13]=(t*R-i*C+s*E)*G,e[14]=(y*M-p*T-m*v)*G,e[15]=(h*T-u*M+d*v)*G,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+i,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,d=r*c,f=r*h,p=r*u,y=o*h,m=o*u,g=a*u,v=l*c,M=l*h,S=l*u,T=i.x,x=i.y,_=i.z;return s[0]=(1-(y+g))*T,s[1]=(f+S)*T,s[2]=(p-M)*T,s[3]=0,s[4]=(f-S)*x,s[5]=(1-(d+g))*x,s[6]=(m+v)*x,s[7]=0,s[8]=(p+M)*_,s[9]=(m-v)*_,s[10]=(1-(d+y))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let o=tr.set(s[0],s[1],s[2]).length(),a=tr.set(s[4],s[5],s[6]).length(),l=tr.set(s[8],s[9],s[10]).length();r<0&&(o=-o),oi.copy(this);let c=1/o,h=1/a,u=1/l;return oi.elements[0]*=c,oi.elements[1]*=c,oi.elements[2]*=c,oi.elements[4]*=h,oi.elements[5]*=h,oi.elements[6]*=h,oi.elements[8]*=u,oi.elements[9]*=u,oi.elements[10]*=u,t.setFromRotationMatrix(oi),i.x=o,i.y=a,i.z=l,this}makePerspective(e,t,i,s,r,o,a=Kn,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(i-s),d=(t+e)/(t-e),f=(i+s)/(i-s),p,y;if(l)p=r/(o-r),y=o*r/(o-r);else if(a===Kn)p=-(o+r)/(o-r),y=-2*o*r/(o-r);else if(a===gr)p=-o/(o-r),y=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=Kn,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-s),d=-(t+e)/(t-e),f=-(i+s)/(i-s),p,y;if(l)p=1/(o-r),y=o/(o-r);else if(a===Kn)p=-2/(o-r),y=-(o+r)/(o-r);else if(a===gr)p=-1/(o-r),y=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};wl.prototype.isMatrix4=!0;Lt=wl,tr=new F,oi=new Lt,S0=new F(0,0,0),b0=new F(1,1,1),ns=new F,ca=new F,Bn=new F,yd=new Lt,vd=new kn,hi=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Et(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Et(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Et(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Et(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Et(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Et(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:it("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return yd.makeRotationFromQuaternion(e),this.setFromRotationMatrix(yd,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return vd.setFromEuler(this),this.setFromQuaternion(vd,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};hi.DEFAULT_ORDER="XYZ";ro=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},w0=0,Md=new F,nr=new kn,Ii=new Lt,ha=new F,Xr=new F,E0=new F,T0=new kn,Sd=new F(1,0,0),bd=new F(0,1,0),wd=new F(0,0,1),Ed={type:"added"},A0={type:"removed"},ir={type:"childadded",child:null},Vc={type:"childremoved",child:null},an=class n extends xi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:w0++}),this.uuid=Cr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new F,t=new hi,i=new kn,s=new F(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Lt},normalMatrix:{value:new ut}}),this.matrix=new Lt,this.matrixWorld=new Lt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ro,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return nr.setFromAxisAngle(e,t),this.quaternion.multiply(nr),this}rotateOnWorldAxis(e,t){return nr.setFromAxisAngle(e,t),this.quaternion.premultiply(nr),this}rotateX(e){return this.rotateOnAxis(Sd,e)}rotateY(e){return this.rotateOnAxis(bd,e)}rotateZ(e){return this.rotateOnAxis(wd,e)}translateOnAxis(e,t){return Md.copy(e).applyQuaternion(this.quaternion),this.position.add(Md.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Sd,e)}translateY(e){return this.translateOnAxis(bd,e)}translateZ(e){return this.translateOnAxis(wd,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ii.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?ha.copy(e):ha.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Xr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ii.lookAt(Xr,ha,this.up):Ii.lookAt(ha,Xr,this.up),this.quaternion.setFromRotationMatrix(Ii),s&&(Ii.extractRotation(s.matrixWorld),nr.setFromRotationMatrix(Ii),this.quaternion.premultiply(nr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ct("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ed),ir.child=e,this.dispatchEvent(ir),ir.child=null):ct("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(A0),Vc.child=e,this.dispatchEvent(Vc),Vc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ii.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ii.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ii),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ed),ir.child=e,this.dispatchEvent(ir),ir.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xr,e,E0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xr,T0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),d=o(e.skeletons),f=o(e.animations),p=o(e.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=s,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};an.DEFAULT_UP=new F(0,1,0);an.DEFAULT_MATRIX_AUTO_UPDATE=!0;an.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;Bt=class extends an{constructor(){super(),this.isGroup=!0,this.type="Group"}},R0={type:"move"},yr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Bt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Bt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Bt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let y of e.hand.values()){let m=t.getJointPose(y,i),g=this._getHandJoint(c,y);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(R0)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Bt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},Of={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},is={h:0,s:0,l:0},ua={h:0,s:0,l:0};nt=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=An){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Tt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=Tt.workingColorSpace){return this.r=e,this.g=t,this.b=i,Tt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=Tt.workingColorSpace){if(e=g0(e,1),t=Et(t,0,1),i=Et(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=Wc(o,r,e+1/3),this.g=Wc(o,r,e),this.b=Wc(o,r,e-1/3)}return Tt.colorSpaceToWorking(this,s),this}setStyle(e,t=An){function i(r){r!==void 0&&parseFloat(r)<1&&it("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:it("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);it("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=An){let i=Of[e.toLowerCase()];return i!==void 0?this.setHex(i,t):it("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Fi(e.r),this.g=Fi(e.g),this.b=Fi(e.b),this}copyLinearToSRGB(e){return this.r=fr(e.r),this.g=fr(e.g),this.b=fr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=An){return Tt.workingToColorSpace(Tn.copy(this),e),Math.round(Et(Tn.r*255,0,255))*65536+Math.round(Et(Tn.g*255,0,255))*256+Math.round(Et(Tn.b*255,0,255))}getHexString(e=An){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Tt.workingColorSpace){Tt.workingToColorSpace(Tn.copy(this),t);let i=Tn.r,s=Tn.g,r=Tn.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Tt.workingColorSpace){return Tt.workingToColorSpace(Tn.copy(this),t),e.r=Tn.r,e.g=Tn.g,e.b=Tn.b,e}getStyle(e=An){Tt.workingToColorSpace(Tn.copy(this),e);let t=Tn.r,i=Tn.g,s=Tn.b;return e!==An?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(is),this.setHSL(is.h+e,is.s+t,is.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(is),e.getHSL(ua);let i=Bc(is.h,ua.h,t),s=Bc(is.s,ua.s,t),r=Bc(is.l,ua.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Tn=new nt;nt.NAMES=Of;oo=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new nt(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},ao=class extends an{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new hi,this.environmentIntensity=1,this.environmentRotation=new hi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ai=new F,Pi=new F,Xc=new F,Li=new F,sr=new F,rr=new F,Td=new F,qc=new F,Yc=new F,Zc=new F,Jc=new Xt,Kc=new Xt,$c=new Xt,as=class n{constructor(e=new F,t=new F,i=new F){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),ai.subVectors(e,t),s.cross(ai);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){ai.subVectors(s,t),Pi.subVectors(i,t),Xc.subVectors(e,t);let o=ai.dot(ai),a=ai.dot(Pi),l=ai.dot(Xc),c=Pi.dot(Pi),h=Pi.dot(Xc),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-a*h)*d,p=(o*h-a*l)*d;return r.set(1-f-p,p,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Li)===null?!1:Li.x>=0&&Li.y>=0&&Li.x+Li.y<=1}static getInterpolation(e,t,i,s,r,o,a,l){return this.getBarycoord(e,t,i,s,Li)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Li.x),l.addScaledVector(o,Li.y),l.addScaledVector(a,Li.z),l)}static getInterpolatedAttribute(e,t,i,s,r,o){return Jc.setScalar(0),Kc.setScalar(0),$c.setScalar(0),Jc.fromBufferAttribute(e,t),Kc.fromBufferAttribute(e,i),$c.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Jc,r.x),o.addScaledVector(Kc,r.y),o.addScaledVector($c,r.z),o}static isFrontFacing(e,t,i,s){return ai.subVectors(i,t),Pi.subVectors(e,t),ai.cross(Pi).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ai.subVectors(this.c,this.b),Pi.subVectors(this.a,this.b),ai.cross(Pi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,o,a;sr.subVectors(s,i),rr.subVectors(r,i),qc.subVectors(e,i);let l=sr.dot(qc),c=rr.dot(qc);if(l<=0&&c<=0)return t.copy(i);Yc.subVectors(e,s);let h=sr.dot(Yc),u=rr.dot(Yc);if(h>=0&&u<=h)return t.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),t.copy(i).addScaledVector(sr,o);Zc.subVectors(e,r);let f=sr.dot(Zc),p=rr.dot(Zc);if(p>=0&&f<=p)return t.copy(r);let y=f*c-l*p;if(y<=0&&c>=0&&p<=0)return a=c/(c-p),t.copy(i).addScaledVector(rr,a);let m=h*p-f*u;if(m<=0&&u-h>=0&&f-p>=0)return Td.subVectors(r,s),a=(u-h)/(u-h+(f-p)),t.copy(s).addScaledVector(Td,a);let g=1/(m+y+d);return o=y*g,a=d*g,t.copy(i).addScaledVector(sr,o).addScaledVector(rr,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},ls=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(li.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(li.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=li.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,li):li.fromBufferAttribute(r,o),li.applyMatrix4(e.matrixWorld),this.expandByPoint(li);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),da.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),da.copy(i.boundingBox)),da.applyMatrix4(e.matrixWorld),this.union(da)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,li),li.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(qr),fa.subVectors(this.max,qr),or.subVectors(e.a,qr),ar.subVectors(e.b,qr),lr.subVectors(e.c,qr),ss.subVectors(ar,or),rs.subVectors(lr,ar),Cs.subVectors(or,lr);let t=[0,-ss.z,ss.y,0,-rs.z,rs.y,0,-Cs.z,Cs.y,ss.z,0,-ss.x,rs.z,0,-rs.x,Cs.z,0,-Cs.x,-ss.y,ss.x,0,-rs.y,rs.x,0,-Cs.y,Cs.x,0];return!jc(t,or,ar,lr,fa)||(t=[1,0,0,0,1,0,0,0,1],!jc(t,or,ar,lr,fa))?!1:(pa.crossVectors(ss,rs),t=[pa.x,pa.y,pa.z],jc(t,or,ar,lr,fa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,li).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(li).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ni[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ni[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ni[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ni[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ni[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ni[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ni[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ni[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ni),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ni=[new F,new F,new F,new F,new F,new F,new F,new F],li=new F,da=new ls,or=new F,ar=new F,lr=new F,ss=new F,rs=new F,Cs=new F,qr=new F,fa=new F,pa=new F,Is=new F;on=new F,ma=new Ve,C0=0,dn=class extends xi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:C0++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=If,this.updateRanges=[],this.gpuType=fi,this.version=0,this._normalizationScale=e!==void 0?qh(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)ma.fromBufferAttribute(this,t),ma.applyMatrix3(e),this.setXY(t,ma.x,ma.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)on.fromBufferAttribute(this,t),on.applyMatrix3(e),this.setXYZ(t,on.x,on.y,on.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)on.fromBufferAttribute(this,t),on.applyMatrix4(e),this.setXYZ(t,on.x,on.y,on.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)on.fromBufferAttribute(this,t),on.applyNormalMatrix(e),this.setXYZ(t,on.x,on.y,on.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)on.fromBufferAttribute(this,t),on.transformDirection(e),this.setXYZ(t,on.x,on.y,on.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):_0(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):x0(e,this.array)}},lo=class extends dn{constructor(e,t,i){super(new Uint16Array(e),t,i)}},co=class extends dn{constructor(e,t,i){super(new Uint32Array(e),t,i)}},yt=class extends dn{constructor(e,t,i){super(new Float32Array(e),t,i)}},I0=new ls,Yr=new F,Qc=new F,cs=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):I0.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Yr.subVectors(e,this.center);let t=Yr.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Yr,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Qc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Yr.copy(e.center).add(Qc)),this.expandByPoint(Yr.copy(e.center).sub(Qc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},P0=0,Jn=new Lt,eh=new an,cr=new F,zn=new ls,Zr=new ls,gn=new F,kt=class n extends xi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:P0++}),this.uuid=Cr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(p0(e)?co:lo)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new ut().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Jn.makeRotationFromQuaternion(e),this.applyMatrix4(Jn),this}rotateX(e){return Jn.makeRotationX(e),this.applyMatrix4(Jn),this}rotateY(e){return Jn.makeRotationY(e),this.applyMatrix4(Jn),this}rotateZ(e){return Jn.makeRotationZ(e),this.applyMatrix4(Jn),this}translate(e,t,i){return Jn.makeTranslation(e,t,i),this.applyMatrix4(Jn),this}scale(e,t,i){return Jn.makeScale(e,t,i),this.applyMatrix4(Jn),this}lookAt(e){return eh.lookAt(e),eh.updateMatrix(),this.applyMatrix4(eh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(cr).negate(),this.translate(cr.x,cr.y,cr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new yt(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&it("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ls);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ct("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];zn.setFromBufferAttribute(r),this.morphTargetsRelative?(gn.addVectors(this.boundingBox.min,zn.min),this.boundingBox.expandByPoint(gn),gn.addVectors(this.boundingBox.max,zn.max),this.boundingBox.expandByPoint(gn)):(this.boundingBox.expandByPoint(zn.min),this.boundingBox.expandByPoint(zn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ct('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new cs);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ct("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){let i=this.boundingSphere.center;if(zn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Zr.setFromBufferAttribute(a),this.morphTargetsRelative?(gn.addVectors(zn.min,Zr.min),zn.expandByPoint(gn),gn.addVectors(zn.max,Zr.max),zn.expandByPoint(gn)):(zn.expandByPoint(Zr.min),zn.expandByPoint(Zr.max))}zn.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)gn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(gn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)gn.fromBufferAttribute(a,c),l&&(cr.fromBufferAttribute(e,c),gn.add(cr)),s=Math.max(s,i.distanceToSquared(gn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ct('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ct("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new dn(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let C=0;C<i.count;C++)a[C]=new F,l[C]=new F;let h=new F,u=new F,d=new F,f=new Ve,p=new Ve,y=new Ve,m=new F,g=new F;function v(C,I,R){c[C]=c[I]=c[R]=1,h.fromBufferAttribute(i,C),u.fromBufferAttribute(i,I),d.fromBufferAttribute(i,R),f.fromBufferAttribute(r,C),p.fromBufferAttribute(r,I),y.fromBufferAttribute(r,R),u.sub(h),d.sub(h),p.sub(f),y.sub(f);let P=1/(p.x*y.y-y.x*p.y);isFinite(P)&&(m.copy(u).multiplyScalar(y.y).addScaledVector(d,-p.y).multiplyScalar(P),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-y.x).multiplyScalar(P),a[C].add(m),a[I].add(m),a[R].add(m),l[C].add(g),l[I].add(g),l[R].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let C=0,I=M.length;C<I;++C){let R=M[C],P=R.start,B=R.count;for(let L=P,G=P+B;L<G;L+=3)v(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let S=new F,T=new F,x=new F,_=new F;function E(C){x.fromBufferAttribute(s,C),_.copy(x);let I=a[C];S.copy(I),S.sub(x.multiplyScalar(x.dot(I))).normalize(),T.crossVectors(_,I);let P=T.dot(l[C])<0?-1:1;o.setXYZW(C,S.x,S.y,S.z,P)}for(let C=0,I=i.count;C<I;++C)c[C]&&E(C);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new dn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);let s=new F,r=new F,o=new F,a=new F,l=new F,c=new F,h=new F,u=new F;if(e)for(let d=0,f=e.count;d<f;d+=3){let p=e.getX(d+0),y=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,y),o.fromBufferAttribute(t,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(i,p),l.fromBufferAttribute(i,y),c.fromBufferAttribute(i,m),a.add(h),l.add(h),c.add(h),i.setXYZ(p,a.x,a.y,a.z),i.setXYZ(y,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)gn.fromBufferAttribute(e,t),gn.normalize(),e.setXYZ(t,gn.x,gn.y,gn.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h),f=0,p=0;for(let y=0,m=l.length;y<m;y++){a.isInterleavedBufferAttribute?f=l[y]*a.data.stride+a.offset:f=l[y]*h;for(let g=0;g<h;g++)d[p++]=c[f++]}return new dn(d,h,u)}if(this.index===null)return it("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,i);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,i);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},th=new F,L0=new F,N0=new ut,ci=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=th.subVectors(i,t).cross(L0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(th),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||N0.getNormalMatrix(e),s=this.coplanarPoint(th).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},D0=0,yi=class extends xi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:D0++}),this.uuid=Cr(),this.name="",this.type="Material",this.blending=Tr,this.side=ms,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=wh,this.blendDst=Eh,this.blendEquation=Us,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new nt(0,0,0),this.blendAlpha=0,this.depthFunc=mr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=wf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Oa,this.stencilZFail=Oa,this.stencilZPass=Oa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){it(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){it(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new nt().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new ci().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Ve().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ve().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Di=new F,nh=new F,ga=new F,_a=new F,vr=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Di)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Di.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Di.copy(this.origin).addScaledVector(this.direction,t),Di.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){nh.copy(e).add(t).multiplyScalar(.5),ga.copy(t).sub(e).normalize(),_a.copy(this.origin).sub(nh);let r=e.distanceTo(t)*.5,o=-this.direction.dot(ga),a=_a.dot(this.direction),l=-_a.dot(ga),c=_a.lengthSq(),h=Math.abs(1-o*o),u,d,f,p;if(h>0)if(u=o*l-a,d=o*a-l,p=r*h,u>=0)if(d>=-p)if(d<=p){let y=1/h;u*=y,d*=y,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(nh).addScaledVector(ga,d),f}intersectSphere(e,t){if(e.radius<0)return null;Di.subVectors(e.center,this.origin);let i=Di.dot(this.direction),s=Di.dot(Di)-i*i,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(i=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,o=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,o=(e.min.y-d.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(a=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Di)!==null}intersectTriangle(e,t,i,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=e.x-o.x,d=e.y-o.y,f=e.z-o.z,p=t.x-o.x,y=t.y-o.y,m=t.z-o.z,g=i.x-o.x,v=i.y-o.y,M=i.z-o.z,S=Math.abs(l),T=Math.abs(c),x=Math.abs(h),_,E,C,I,R,P,B,L,G,X,V,ne;if(S>=T&&S>=x?(C=l,P=u,G=p,ne=g,l>=0?(_=c,E=h,I=d,R=f,B=y,L=m,X=v,V=M):(_=h,E=c,I=f,R=d,B=m,L=y,X=M,V=v)):T>=x?(C=c,P=d,G=y,ne=v,c>=0?(_=h,E=l,I=f,R=u,B=m,L=p,X=M,V=g):(_=l,E=h,I=u,R=f,B=p,L=m,X=g,V=M)):(C=h,P=f,G=m,ne=M,h>=0?(_=l,E=c,I=u,R=d,B=p,L=y,X=g,V=v):(_=c,E=l,I=d,R=u,B=y,L=p,X=v,V=g)),C===0)return null;let W=_/C,j=E/C,te=1/C,Ie=I-W*P,Ue=R-j*P,Q=B-W*G,Ee=L-j*G,ve=X-W*ne,U=V-j*ne,Y=ve*Ee-U*Q,ee=Ie*U-Ue*ve,Z=Q*Ue-Ee*Ie;if(s){if(Y<0||ee<0||Z<0)return null}else if((Y<0||ee<0||Z<0)&&(Y>0||ee>0||Z>0))return null;let K=Y+ee+Z;if(K===0)return null;let le=te*(Y*P+ee*G+Z*ne);return(K>0?le<0:le>0)?null:this.at(le/K,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Dn=class extends yi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new nt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hi,this.combine=Th,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Ad=new Lt,Ps=new vr,xa=new cs,Rd=new F,ya=new F,va=new F,Ma=new F,ih=new F,Sa=new F,Cd=new F,ba=new F,sn=class extends an{constructor(e=new kt,t=new Dn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Sa.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(ih.fromBufferAttribute(u,e),o?Sa.addScaledVector(ih,h):Sa.addScaledVector(ih.sub(t),h))}t.add(Sa)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),xa.copy(i.boundingSphere),xa.applyMatrix4(r),Ps.copy(e.ray).recast(e.near),!(xa.containsPoint(Ps.origin)===!1&&(Ps.intersectSphere(xa,Rd)===null||Ps.origin.distanceToSquared(Rd)>(e.far-e.near)**2))&&(Ad.copy(r).invert(),Ps.copy(e.ray).applyMatrix4(Ad),!(i.boundingBox!==null&&Ps.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Ps)))}_computeIntersections(e,t,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,y=d.length;p<y;p++){let m=d[p],g=o[m.materialIndex],v=Math.max(m.start,f.start),M=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let S=v,T=M;S<T;S+=3){let x=a.getX(S),_=a.getX(S+1),E=a.getX(S+2);s=wa(this,g,e,i,c,h,u,x,_,E),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),y=Math.min(a.count,f.start+f.count);for(let m=p,g=y;m<g;m+=3){let v=a.getX(m),M=a.getX(m+1),S=a.getX(m+2);s=wa(this,o,e,i,c,h,u,v,M,S),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,y=d.length;p<y;p++){let m=d[p],g=o[m.materialIndex],v=Math.max(m.start,f.start),M=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let S=v,T=M;S<T;S+=3){let x=S,_=S+1,E=S+2;s=wa(this,g,e,i,c,h,u,x,_,E),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let m=p,g=y;m<g;m+=3){let v=m,M=m+1,S=m+2;s=wa(this,o,e,i,c,h,u,v,M,S),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};Ka=class extends Nn{constructor(e=null,t=1,i=1,s,r,o,a,l,c=_n,h=_n,u,d){super(null,o,a,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ls=new cs,O0=new Ve(.5,.5),Ea=new F,hs=class{constructor(e=new ci,t=new ci,i=new ci,s=new ci,r=new ci,o=new ci){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Kn,i=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],y=r[9],m=r[10],g=r[11],v=r[12],M=r[13],S=r[14],T=r[15];if(s[0].setComponents(c-o,f-h,g-p,T-v).normalize(),s[1].setComponents(c+o,f+h,g+p,T+v).normalize(),s[2].setComponents(c+a,f+u,g+y,T+M).normalize(),s[3].setComponents(c-a,f-u,g-y,T-M).normalize(),i)s[4].setComponents(l,d,m,S).normalize(),s[5].setComponents(c-l,f-d,g-m,T-S).normalize();else if(s[4].setComponents(c-l,f-d,g-m,T-S).normalize(),t===Kn)s[5].setComponents(c+l,f+d,g+m,T+S).normalize();else if(t===gr)s[5].setComponents(l,d,m,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ls.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ls.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ls)}intersectsSprite(e){Ls.center.set(0,0,0);let t=O0.distanceTo(e.center);return Ls.radius=.7071067811865476+t,Ls.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ls)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(Ea.x=s.normal.x>0?e.max.x:e.min.x,Ea.y=s.normal.y>0?e.max.y:e.min.y,Ea.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ea)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Id=new Lt,$a=class n{constructor(){this.coordinateSystem=Kn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Id.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new hs),i[s].setFromProjectionMatrix(Id,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new hs),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new n().copy(this)}},Mr=class extends yi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new nt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},ja=new F,Qa=new F,Pd=new Lt,Jr=new vr,Ta=new cs,sh=new F,Ld=new F,el=class extends an{constructor(e=new kt,t=new Mr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)ja.fromBufferAttribute(t,s-1),Qa.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=ja.distanceTo(Qa);e.setAttribute("lineDistance",new yt(i,1))}else it("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Ta.copy(i.boundingSphere),Ta.applyMatrix4(s),Ta.radius+=r,e.ray.intersectsSphere(Ta)===!1)return;Pd.copy(s).invert(),Jr.copy(e.ray).applyMatrix4(Pd);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=i.index,d=i.attributes.position;if(h!==null){let f=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let y=f,m=p-1;y<m;y+=c){let g=h.getX(y),v=h.getX(y+1),M=Aa(this,e,Jr,l,g,v,y);M&&t.push(M)}if(this.isLineLoop){let y=h.getX(p-1),m=h.getX(f),g=Aa(this,e,Jr,l,y,m,p-1);g&&t.push(g)}}else{let f=Math.max(0,o.start),p=Math.min(d.count,o.start+o.count);for(let y=f,m=p-1;y<m;y+=c){let g=Aa(this,e,Jr,l,y,y+1,y);g&&t.push(g)}if(this.isLineLoop){let y=Aa(this,e,Jr,l,p-1,f,p-1);y&&t.push(y)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};Nd=new F,Dd=new F,ho=class extends el{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)Nd.fromBufferAttribute(t,s),Dd.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+Nd.distanceTo(Dd);e.setAttribute("lineDistance",new yt(i,1))}else it("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},tl=class extends yi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new nt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Fd=new Lt,fh=new vr,Ra=new cs,Ca=new F,uo=class extends an{constructor(e=new kt,t=new tl){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Ra.copy(i.boundingSphere),Ra.applyMatrix4(s),Ra.radius+=r,e.ray.intersectsSphere(Ra)===!1)return;Fd.copy(s).invert(),fh.copy(e.ray).applyMatrix4(Fd);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=i.index,u=i.attributes.position;if(c!==null){let d=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let p=d,y=f;p<y;p++){let m=c.getX(p);Ca.fromBufferAttribute(u,m),Od(Ca,m,l,s,e,t,this)}}else{let d=Math.max(0,o.start),f=Math.min(u.count,o.start+o.count);for(let p=d,y=f;p<y;p++)Ca.fromBufferAttribute(u,p),Od(Ca,p,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};fo=class extends Nn{constructor(e=[],t=Bs,i,s,r,o,a,l,c,h){super(e,t,i,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},po=class extends Nn{constructor(e,t,i,s,r,o,a,l,c){super(e,t,i,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Ui=class extends Nn{constructor(e,t,i=di,s,r,o,a=_n,l=_n,c,h=Oi,u=1){if(h!==Oi&&h!==Hi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,s,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new xr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},mo=class extends Ui{constructor(e,t=di,i=Bs,s,r,o=_n,a=_n,l,c=Oi){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,i,s,r,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},go=class extends Nn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ut=class n extends kt{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],d=0,f=0;p("z","y","x",-1,-1,i,t,e,o,r,0),p("z","y","x",1,-1,i,t,-e,o,r,1),p("x","z","y",1,1,e,i,t,s,o,2),p("x","z","y",1,-1,e,i,-t,s,o,3),p("x","y","z",1,-1,e,t,i,s,r,4),p("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new yt(c,3)),this.setAttribute("normal",new yt(h,3)),this.setAttribute("uv",new yt(u,2));function p(y,m,g,v,M,S,T,x,_,E,C){let I=S/_,R=T/E,P=S/2,B=T/2,L=x/2,G=_+1,X=E+1,V=0,ne=0,W=new F;for(let j=0;j<X;j++){let te=j*R-B;for(let Ie=0;Ie<G;Ie++){let Ue=Ie*I-P;W[y]=Ue*v,W[m]=te*M,W[g]=L,c.push(W.x,W.y,W.z),W[y]=0,W[m]=0,W[g]=x>0?1:-1,h.push(W.x,W.y,W.z),u.push(Ie/_),u.push(1-j/E),V+=1}}for(let j=0;j<E;j++)for(let te=0;te<_;te++){let Ie=d+te+G*j,Ue=d+te+G*(j+1),Q=d+(te+1)+G*(j+1),Ee=d+(te+1)+G*j;l.push(Ie,Ue,Ee),l.push(Ue,Q,Ee),ne+=6}a.addGroup(f,ne,C),f+=ne,d+=V}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},_o=class n extends kt{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],o=[],a=[],l=[],c=new F,h=new Ve;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){let f=i+u/t*s;c.x=e*Math.cos(f),c.y=e*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[d]/e+1)/2,h.y=(o[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new yt(o,3)),this.setAttribute("normal",new yt(a,3)),this.setAttribute("uv",new yt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},$n=class n extends kt{constructor(e=1,t=1,i=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],p=0,y=[],m=i/2,g=0;v(),o===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new yt(u,3)),this.setAttribute("normal",new yt(d,3)),this.setAttribute("uv",new yt(f,2));function v(){let S=new F,T=new F,x=0,_=(t-e)/i;for(let E=0;E<=r;E++){let C=[],I=E/r,R=I*(t-e)+e;for(let P=0;P<=s;P++){let B=P/s,L=B*l+a,G=Math.sin(L),X=Math.cos(L);T.x=R*G,T.y=-I*i+m,T.z=R*X,u.push(T.x,T.y,T.z),S.set(G,_,X).normalize(),d.push(S.x,S.y,S.z),f.push(B,1-I),C.push(p++)}y.push(C)}for(let E=0;E<s;E++)for(let C=0;C<r;C++){let I=y[C][E],R=y[C+1][E],P=y[C+1][E+1],B=y[C][E+1];(e>0||C!==0)&&(h.push(I,R,B),x+=3),(t>0||C!==r-1)&&(h.push(R,P,B),x+=3)}c.addGroup(g,x,0),g+=x}function M(S){let T=p,x=new Ve,_=new F,E=0,C=S===!0?e:t,I=S===!0?1:-1;for(let P=1;P<=s;P++)u.push(0,m*I,0),d.push(0,I,0),f.push(.5,.5),p++;let R=p;for(let P=0;P<=s;P++){let L=P/s*l+a,G=Math.cos(L),X=Math.sin(L);_.x=C*X,_.y=m*I,_.z=C*G,u.push(_.x,_.y,_.z),d.push(0,I,0),x.x=G*.5+.5,x.y=X*.5*I+.5,f.push(x.x,x.y),p++}for(let P=0;P<s;P++){let B=T+P,L=R+P;S===!0?h.push(L,L+1,B):h.push(L+1,L,B),E+=3}c.addGroup(g,E,S===!0?1:2),g+=E}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Bi=class n extends $n{constructor(e=1,t=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,i,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},nl=class n extends kt{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],o=[];a(s),c(i),h(),this.setAttribute("position",new yt(r,3)),this.setAttribute("normal",new yt(r.slice(),3)),this.setAttribute("uv",new yt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(v){let M=new F,S=new F,T=new F;for(let x=0;x<t.length;x+=3)f(t[x+0],M),f(t[x+1],S),f(t[x+2],T),l(M,S,T,v)}function l(v,M,S,T){let x=T+1,_=[];for(let E=0;E<=x;E++){_[E]=[];let C=v.clone().lerp(S,E/x),I=M.clone().lerp(S,E/x),R=x-E;for(let P=0;P<=R;P++)P===0&&E===x?_[E][P]=C:_[E][P]=C.clone().lerp(I,P/R)}for(let E=0;E<x;E++)for(let C=0;C<2*(x-E)-1;C++){let I=Math.floor(C/2);C%2===0?(d(_[E][I+1]),d(_[E+1][I]),d(_[E][I])):(d(_[E][I+1]),d(_[E+1][I+1]),d(_[E+1][I]))}}function c(v){let M=new F;for(let S=0;S<r.length;S+=3)M.x=r[S+0],M.y=r[S+1],M.z=r[S+2],M.normalize().multiplyScalar(v),r[S+0]=M.x,r[S+1]=M.y,r[S+2]=M.z}function h(){let v=new F;for(let M=0;M<r.length;M+=3){v.x=r[M+0],v.y=r[M+1],v.z=r[M+2];let S=m(v)/2/Math.PI+.5,T=g(v)/Math.PI+.5;o.push(S,1-T)}p(),u()}function u(){for(let v=0;v<o.length;v+=6){let M=o[v+0],S=o[v+2],T=o[v+4],x=Math.max(M,S,T),_=Math.min(M,S,T);x>.9&&_<.1&&(M<.2&&(o[v+0]+=1),S<.2&&(o[v+2]+=1),T<.2&&(o[v+4]+=1))}}function d(v){r.push(v.x,v.y,v.z)}function f(v,M){let S=v*3;M.x=e[S+0],M.y=e[S+1],M.z=e[S+2]}function p(){let v=new F,M=new F,S=new F,T=new F,x=new Ve,_=new Ve,E=new Ve;for(let C=0,I=0;C<r.length;C+=9,I+=6){v.set(r[C+0],r[C+1],r[C+2]),M.set(r[C+3],r[C+4],r[C+5]),S.set(r[C+6],r[C+7],r[C+8]),x.set(o[I+0],o[I+1]),_.set(o[I+2],o[I+3]),E.set(o[I+4],o[I+5]),T.copy(v).add(M).add(S).divideScalar(3);let R=m(T);y(x,I+0,v,R),y(_,I+2,M,R),y(E,I+4,S,R)}}function y(v,M,S,T){T<0&&v.x===1&&(o[M]=v.x-1),S.x===0&&S.z===0&&(o[M]=T/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function g(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.detail)}},ui=class n extends nl{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=1/i,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-i,0,-s,i,0,s,-i,0,s,i,-s,-i,0,-s,i,0,s,-i,0,s,i,0,-i,0,-s,i,0,-s,-i,0,s,i,0,s],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}},Gn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){it("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)i=this.getPoint(o/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,o;t?o=t:o=e*i[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=i[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===o)return s/(r-1);let h=i[s],d=i[s+1]-h,f=(o-h)/d;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=t||(o.isVector2?new Ve:new F);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new F,s=[],r=[],o=[],a=new F,l=new Lt;for(let f=0;f<=e;f++){let p=f/e;s[f]=this.getTangentAt(p,new F)}r[0]=new F,o[0]=new F;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(Et(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,p))}o[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(Et(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(f=-f);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],f*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Sr=class extends Gn{constructor(e=0,t=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new Ve){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},il=class extends Sr{constructor(e,t,i,s,r,o){super(e,t,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};Ud=new F,Bd=new F,rh=new Yh,oh=new Yh,ah=new Yh,sl=class extends Gn{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new F){let i=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(Bd.subVectors(s[0],s[1]).add(s[0]),c=Bd);let u=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Ud.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Ud),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),f),y=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);y<1e-4&&(y=1),p<1e-4&&(p=y),m<1e-4&&(m=y),rh.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,p,y,m),oh.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,p,y,m),ah.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,p,y,m)}else this.curveType==="catmullrom"&&(rh.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),oh.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),ah.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return i.set(rh.calc(l),oh.calc(l),ah.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new F().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};xo=class extends Gn{constructor(e=new Ve,t=new Ve,i=new Ve,s=new Ve){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new Ve){let i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(Qr(e,s.x,r.x,o.x,a.x),Qr(e,s.y,r.y,o.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},rl=class extends Gn{constructor(e=new F,t=new F,i=new F,s=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new F){let i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(Qr(e,s.x,r.x,o.x,a.x),Qr(e,s.y,r.y,o.y,a.y),Qr(e,s.z,r.z,o.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},yo=class extends Gn{constructor(e=new Ve,t=new Ve){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Ve){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Ve){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ol=class extends Gn{constructor(e=new F,t=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new F){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new F){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},vo=class extends Gn{constructor(e=new Ve,t=new Ve,i=new Ve){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new Ve){let i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(jr(e,s.x,r.x,o.x),jr(e,s.y,r.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},al=class extends Gn{constructor(e=new F,t=new F,i=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new F){let i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(jr(e,s.x,r.x,o.x),jr(e,s.y,r.y,o.y),jr(e,s.z,r.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Mo=class extends Gn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Ve){let i=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return i.set(zd(a,l.x,c.x,h.x,u.x),zd(a,l.y,c.y,h.y,u.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new Ve().fromArray(s))}return this}},kd=Object.freeze({__proto__:null,ArcCurve:il,CatmullRomCurve3:sl,CubicBezierCurve:xo,CubicBezierCurve3:rl,EllipseCurve:Sr,LineCurve:yo,LineCurve3:ol,QuadraticBezierCurve:vo,QuadraticBezierCurve3:al,SplineCurve:Mo}),ll=class extends Gn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new kd[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let o=s[r]-i,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,l=o.getPoints(a);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(t.push(h),i=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(new kd[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},So=class extends ll{constructor(e){super(),this.type="Path",this.currentPoint=new Ve,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new yo(this.currentPoint.clone(),new Ve(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){let r=new vo(this.currentPoint.clone(),new Ve(e,t),new Ve(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,o){let a=new xo(this.currentPoint.clone(),new Ve(e,t),new Ve(i,s),new Ve(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new Mo(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+a,t+l,i,s,r,o),this}absarc(e,t,i,s,r,o){return this.absellipse(e,t,i,i,s,r,o),this}ellipse(e,t,i,s,r,o,a,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,i,s,r,o,a,l),this}absellipse(e,t,i,s,r,o,a,l){let c=new Sr(e,t,i,s,r,o,a,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},zi=class extends So{constructor(e){super(e),this.uuid=Cr(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(new So().fromJSON(s))}return this}};gh=class{static triangulate(e,t,i=2){return W0(e,t,i)}},pr=class n{static area(e){let t=e.length,i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],s=[],r=[];Gd(e),Vd(i,e);let o=e.length;t.forEach(Gd);for(let l=0;l<t.length;l++)s.push(o),o+=t[l].length,Vd(i,t[l]);let a=gh.triangulate(i,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}};To=class n extends kt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(i),l=Math.floor(s),c=a+1,h=l+1,u=e/a,d=t/l,f=[],p=[],y=[],m=[];for(let g=0;g<h;g++){let v=g*d-o;for(let M=0;M<c;M++){let S=M*u-r;p.push(S,-v,0),y.push(0,0,1),m.push(M/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let v=0;v<a;v++){let M=v+c*g,S=v+c*(g+1),T=v+1+c*(g+1),x=v+1+c*g;f.push(M,S,x),f.push(S,T,x)}this.setIndex(f),this.setAttribute("position",new yt(p,3)),this.setAttribute("normal",new yt(y,3)),this.setAttribute("uv",new yt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},us=class n extends kt{constructor(e=new zi([new Ve(0,.5),new Ve(-.5,-.5),new Ve(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let i=[],s=[],r=[],o=[],a=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(a,l,h),a+=l,l=0;this.setIndex(i),this.setAttribute("position",new yt(s,3)),this.setAttribute("normal",new yt(r,3)),this.setAttribute("uv",new yt(o,2));function c(h){let u=s.length/3,d=h.extractPoints(t),f=d.shape,p=d.holes;pr.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,g=p.length;m<g;m++){let v=p[m];pr.isClockWise(v)===!0&&(p[m]=v.reverse())}let y=pr.triangulateShape(f,p);for(let m=0,g=p.length;m<g;m++){let v=p[m];f=f.concat(v)}for(let m=0,g=f.length;m<g;m++){let v=f[m];s.push(v.x,v.y,0),r.push(0,0,1),o.push(v.x,v.y)}for(let m=0,g=y.length;m<g;m++){let v=y[m],M=v[0]+u,S=v[1]+u,T=v[2]+u;i.push(M,S,T),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return ag(t,e)}static fromJSON(e,t){let i=[];for(let s=0,r=e.shapes.length;s<r;s++){let o=t[e.shapes[s]];i.push(o)}return new n(i,e.curveSegments)}};Ao=class n extends kt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new F,d=new F,f=[],p=[],y=[],m=[];for(let g=0;g<=i;g++){let v=[],M=g/i,S=o+M*a,T=e*Math.cos(S),x=Math.sqrt(e*e-T*T),_=0;g===0&&o===0?_=.5/t:g===i&&l===Math.PI&&(_=-.5/t);for(let E=0;E<=t;E++){let C=E/t,I=s+C*r;u.x=-x*Math.cos(I),u.y=T,u.z=x*Math.sin(I),p.push(u.x,u.y,u.z),d.copy(u).normalize(),y.push(d.x,d.y,d.z),m.push(C+_,1-M),v.push(c++)}h.push(v)}for(let g=0;g<i;g++)for(let v=0;v<t;v++){let M=h[g][v+1],S=h[g][v],T=h[g+1][v],x=h[g+1][v+1];(g!==0||o>0)&&f.push(M,S,x),(g!==i-1||l<Math.PI)&&f.push(S,T,x)}this.setIndex(f),this.setAttribute("position",new yt(p,3)),this.setAttribute("normal",new yt(y,3)),this.setAttribute("uv",new yt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};Hf={clone:ks,merge:Rn},cg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,hg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,jn=class extends yi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=cg,this.fragmentShader=hg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ks(e.uniforms),this.uniformsGroups=lg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new nt().setHex(s.value);break;case"v2":this.uniforms[i].value=new Ve().fromArray(s.value);break;case"v3":this.uniforms[i].value=new F().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Xt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new ut().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Lt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},cl=class extends jn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},vn=class extends yi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new nt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new nt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=hc,this.normalScale=new Ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},hl=class extends yi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Sf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ul=class extends yi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};ds=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=t[++i],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=i[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},dl=class extends ds{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:hh,endingEnd:hh}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case uh:r=e,a=2*t-i;break;case dh:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case uh:o=e,l=2*i-t;break;case dh:o=1,l=i+s[1]-s[0];break;default:o=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(i-t)/(s-t),y=p*p,m=y*p,g=-d*m+2*d*y-d*p,v=(1+d)*m+(-1.5-2*d)*y+(-.5+d)*p+1,M=(-1-f)*m+(1.5+f)*y+.5*p,S=f*m-f*y;for(let T=0;T!==a;++T)r[T]=g*o[h+T]+v*o[c+T]+M*o[l+T]+S*o[u+T];return r}},fl=class extends ds{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(i-t)/(s-t),u=1-h;for(let d=0;d!==a;++d)r[d]=o[c+d]*u+o[l+d]*h;return r}},pl=class extends ds{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},ml=class extends ds{interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(i-t)/(s-t),y=1-p;for(let m=0;m!==a;++m)r[m]=o[c+m]*y+o[l+m]*p;return r}let d=a*2,f=e-1;for(let p=0;p!==a;++p){let y=o[c+p],m=o[l+p],g=f*d+p*2,v=u[g],M=u[g+1],S=e*d+p*2,T=h[S],x=h[S+1],_=dg(i,t,v,T,s);r[p]=Gf(_,y,M,x,m)}return r}};Vn=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=hr(t,this.TimeBufferType),this.values=hr(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:hr(e.times,Array),values:hr(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),La(e.settings)&&(i.settings={inTangents:hr(e.settings.inTangents,Array),outTangents:hr(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new pl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new fl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new dl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new ml(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case eo:t=this.InterpolantFactoryMethodDiscrete;break;case Xa:t=this.InterpolantFactoryMethodLinear;break;case Fa:t=this.InterpolantFactoryMethodSmooth;break;case ch:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return it("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return eo;case this.InterpolantFactoryMethodLinear:return Xa;case this.InterpolantFactoryMethodSmooth:return Fa;case this.InterpolantFactoryMethodBezier:return ch}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e;La(this.settings)&&(Xd(this.settings.inTangents,e),Xd(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e;La(this.settings)&&(qd(this.settings.inTangents,e),qd(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<e;)++r;for(;o!==-1&&i[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ct("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(ct("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){ct("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){ct("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&m0(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){ct("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Fa,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let u=a*i,d=u-i,f=u+i;for(let p=0;p!==i;++p){let y=t[u+p];if(y!==t[d+p]||y!==t[f+p]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*i,d=o*i;for(let f=0;f!==i;++f)t[d+f]=t[u+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,La(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};Vn.prototype.ValueTypeName="";Vn.prototype.TimeBufferType=Float32Array;Vn.prototype.ValueBufferType=Float32Array;Vn.prototype.DefaultInterpolation=Xa;fs=class extends Vn{constructor(e,t,i){super(e,t,i)}};fs.prototype.ValueTypeName="bool";fs.prototype.ValueBufferType=Array;fs.prototype.DefaultInterpolation=eo;fs.prototype.InterpolantFactoryMethodLinear=void 0;fs.prototype.InterpolantFactoryMethodSmooth=void 0;gl=class extends Vn{constructor(e,t,i,s){super(e,t,i,s)}};gl.prototype.ValueTypeName="color";_l=class extends Vn{constructor(e,t,i,s){super(e,t,i,s)}};_l.prototype.ValueTypeName="number";xl=class extends ds{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)kn.slerpFlat(r,0,o,c-a,o,c,l);return r}},Ro=class extends Vn{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new xl(this.times,this.values,this.getValueSize(),e)}};Ro.prototype.ValueTypeName="quaternion";Ro.prototype.InterpolantFactoryMethodSmooth=void 0;ps=class extends Vn{constructor(e,t,i){super(e,t,i)}};ps.prototype.ValueTypeName="string";ps.prototype.ValueBufferType=Array;ps.prototype.DefaultInterpolation=eo;ps.prototype.InterpolantFactoryMethodLinear=void 0;ps.prototype.InterpolantFactoryMethodSmooth=void 0;yl=class extends Vn{constructor(e,t,i,s){super(e,t,i,s)}};yl.prototype.ValueTypeName="vector";vl=class{constructor(e,t,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],p=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Vf=new vl,Ml=class{constructor(e){this.manager=e!==void 0?e:Vf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Ml.DEFAULT_MATERIAL_NAME="__DEFAULT";Co=class extends an{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new nt(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Io=class extends Co{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(an.DEFAULT_UP),this.updateMatrix(),this.groundColor=new nt(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},lh=new Lt,Yd=new F,Zd=new F,Sl=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ve(512,512),this.mapType=Fn,this.map=null,this.mapPass=null,this.matrix=new Lt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new hs,this._frameExtents=new Ve(1,1),this._viewportCount=1,this._viewports=[new Xt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Yd.setFromMatrixPosition(e.matrixWorld),t.position.copy(Yd),Zd.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Zd),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){lh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(lh,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===gr||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(lh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Na=new F,Da=new kn,gi=new F,Po=class extends an{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Lt,this.projectionMatrix=new Lt,this.projectionMatrixInverse=new Lt,this.coordinateSystem=Kn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Na,Da,gi),gi.x===1&&gi.y===1&&gi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Na,Da,gi.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(Na,Da,gi),gi.x===1&&gi.y===1&&gi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Na,Da,gi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},os=new F,Jd=new Ve,Kd=new Ve,Pn=class extends Po{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=qa*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Uc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return qa*2*Math.atan(Math.tan(Uc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){os.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(os.x,os.y).multiplyScalar(-e/os.z),os.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(os.x,os.y).multiplyScalar(-e/os.z)}getViewSize(e,t){return this.getViewBounds(e,Jd,Kd),t.subVectors(Kd,Jd)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Uc*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Lo=class extends Po{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,o=i+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},_h=class extends Sl{constructor(){super(new Lo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},No=class extends Co{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(an.DEFAULT_UP),this.updateMatrix(),this.target=new an,this.shadow=new _h}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},ur=-90,dr=1,wr=class extends an{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Pn(ur,dr,e,t);s.layers=this.layers,this.add(s);let r=new Pn(ur,dr,e,t);r.layers=this.layers,this.add(r);let o=new Pn(ur,dr,e,t);o.layers=this.layers,this.add(o);let a=new Pn(ur,dr,e,t);a.layers=this.layers,this.add(a);let l=new Pn(ur,dr,e,t);l.layers=this.layers,this.add(l);let c=new Pn(ur,dr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Kn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===gr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let y=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=y,e.setRenderTarget(i,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},bl=class extends Pn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Jh="\\[\\]\\.:\\/",fg=new RegExp("["+Jh+"]","g"),Kh="[^"+Jh+"]",pg="[^"+Jh.replace("\\.","")+"]",mg=/((?:WC+[\/:])*)/.source.replace("WC",Kh),gg=/(WCOD+)?/.source.replace("WCOD",pg),_g=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Kh),xg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Kh),yg=new RegExp("^"+mg+gg+_g+xg+"$"),vg=["material","materials","bones","map"],xh=class{constructor(e,t,i){let s=i||Vt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Vt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(fg,"")}static parseTrackName(e){let t=yg.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);vg.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=i(a.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){it("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){ct("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ct("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ct("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ct("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ct("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){ct("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){ct("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;ct("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){ct("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ct("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Vt.Composite=xh;Vt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Vt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Vt.prototype.GetterByBindingType=[Vt.prototype._getValue_direct,Vt.prototype._getValue_array,Vt.prototype._getValue_arrayElement,Vt.prototype._getValue_toArray];Vt.prototype.SetterByBindingTypeAndVersioning=[[Vt.prototype._setValue_direct,Vt.prototype._setValue_direct_setNeedsUpdate,Vt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Vt.prototype._setValue_array,Vt.prototype._setValue_array_setNeedsUpdate,Vt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Vt.prototype._setValue_arrayElement,Vt.prototype._setValue_arrayElement_setNeedsUpdate,Vt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Vt.prototype._setValue_fromArray,Vt.prototype._setValue_fromArray_setNeedsUpdate,Vt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];Tb=new Float32Array(1),nu=class nu{constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};nu.prototype.isMatrix2=!0;yh=nu;typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?it("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187")});function up(){let n=null,e=!1,t=null,i=null;function s(r,o){i=n.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function bg(n){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,d=n.createBuffer();n.bindBuffer(l,d),n.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function i(a,l,c){let h=l.array,u=l.updateRanges;if(n.bindBuffer(c,a),u.length===0)n.bufferSubData(c,0,h);else{u.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<u.length;f++){let p=u[d],y=u[f];y.start<=p.start+p.count+1?p.count=Math.max(p.count,y.start+y.count-p.start):(++d,u[d]=y)}u.length=d+1;for(let f=0,p=u.length;f<p;f++){let y=u[f];n.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(n.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}function sy(n,e,t,i,s,r){let o=new nt(0),a=s===!0?0:1,l,c,h=null,u=0,d=null;function f(v){let M=v.isScene===!0?v.background:null;if(M&&M.isTexture){let S=v.backgroundBlurriness>0;M=e.get(M,S)}return M}function p(v){let M=!1,S=f(v);S===null?m(o,a):S&&S.isColor&&(m(S,1),M=!0);let T=n.xr.getEnvironmentBlendMode();T==="additive"?t.buffers.color.setClear(0,0,0,1,r):T==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||M)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function y(v,M){let S=f(M);S&&S.isCubeTexture?(c===void 0&&(c=new sn(new Ut(1,1,1),new jn({name:"BackgroundCubeMaterial",uniforms:ks(Si.backgroundCube.uniforms),vertexShader:Si.backgroundCube.vertexShader,fragmentShader:Si.backgroundCube.fragmentShader,side:Mn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(T,x,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=S,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(iy.makeRotationFromEuler(M.backgroundRotation)).transpose(),S.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(dp),c.material.toneMapped=Tt.getTransfer(S.colorSpace)!==Ot,(h!==S||u!==S.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,h=S,u=S.version,d=n.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null)):S&&S.isTexture&&(l===void 0&&(l=new sn(new To(2,2),new jn({name:"BackgroundMaterial",uniforms:ks(Si.background.uniforms),vertexShader:Si.background.vertexShader,fragmentShader:Si.background.fragmentShader,side:ms,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=S,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=Tt.getTransfer(S.colorSpace)!==Ot,S.matrixAutoUpdate===!0&&S.updateMatrix(),l.material.uniforms.uvTransform.value.copy(S.matrix),(h!==S||u!==S.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,h=S,u=S.version,d=n.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function m(v,M){v.getRGB(uc,Zh(n)),t.buffers.color.setClear(uc.r,uc.g,uc.b,M,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(v,M=1){o.set(v),a=M,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(v){a=v,m(o,a)},render:p,addToRenderList:y,dispose:g}}function ry(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=d(null),r=s,o=!1;function a(R,P,B,L,G){let X=!1,V=u(R,L,B,P);r!==V&&(r=V,c(r.object)),X=f(R,L,B,G),X&&p(R,L,B,G),G!==null&&e.update(G,n.ELEMENT_ARRAY_BUFFER),(X||o)&&(o=!1,S(R,P,B,L),G!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(G).buffer))}function l(){return n.createVertexArray()}function c(R){return n.bindVertexArray(R)}function h(R){return n.deleteVertexArray(R)}function u(R,P,B,L){let G=L.wireframe===!0,X=i[P.id];X===void 0&&(X={},i[P.id]=X);let V=R.isInstancedMesh===!0?R.id:0,ne=X[V];ne===void 0&&(ne={},X[V]=ne);let W=ne[B.id];W===void 0&&(W={},ne[B.id]=W);let j=W[G];return j===void 0&&(j=d(l()),W[G]=j),j}function d(R){let P=[],B=[],L=[];for(let G=0;G<t;G++)P[G]=0,B[G]=0,L[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:B,attributeDivisors:L,object:R,attributes:{},index:null}}function f(R,P,B,L){let G=r.attributes,X=P.attributes,V=0,ne=B.getAttributes();for(let W in ne)if(ne[W].location>=0){let te=G[W],Ie=X[W];if(Ie===void 0&&(W==="instanceMatrix"&&R.instanceMatrix&&(Ie=R.instanceMatrix),W==="instanceColor"&&R.instanceColor&&(Ie=R.instanceColor)),te===void 0||te.attribute!==Ie||Ie&&te.data!==Ie.data)return!0;V++}return r.attributesNum!==V||r.index!==L}function p(R,P,B,L){let G={},X=P.attributes,V=0,ne=B.getAttributes();for(let W in ne)if(ne[W].location>=0){let te=X[W];te===void 0&&(W==="instanceMatrix"&&R.instanceMatrix&&(te=R.instanceMatrix),W==="instanceColor"&&R.instanceColor&&(te=R.instanceColor));let Ie={};Ie.attribute=te,te&&te.data&&(Ie.data=te.data),G[W]=Ie,V++}r.attributes=G,r.attributesNum=V,r.index=L}function y(){let R=r.newAttributes;for(let P=0,B=R.length;P<B;P++)R[P]=0}function m(R){g(R,0)}function g(R,P){let B=r.newAttributes,L=r.enabledAttributes,G=r.attributeDivisors;B[R]=1,L[R]===0&&(n.enableVertexAttribArray(R),L[R]=1),G[R]!==P&&(n.vertexAttribDivisor(R,P),G[R]=P)}function v(){let R=r.newAttributes,P=r.enabledAttributes;for(let B=0,L=P.length;B<L;B++)P[B]!==R[B]&&(n.disableVertexAttribArray(B),P[B]=0)}function M(R,P,B,L,G,X,V){V===!0?n.vertexAttribIPointer(R,P,B,G,X):n.vertexAttribPointer(R,P,B,L,G,X)}function S(R,P,B,L){y();let G=L.attributes,X=B.getAttributes(),V=P.defaultAttributeValues;for(let ne in X){let W=X[ne];if(W.location>=0){let j=G[ne];if(j===void 0&&(ne==="instanceMatrix"&&R.instanceMatrix&&(j=R.instanceMatrix),ne==="instanceColor"&&R.instanceColor&&(j=R.instanceColor)),j!==void 0){let te=j.normalized,Ie=j.itemSize,Ue=e.get(j);if(Ue===void 0)continue;let Q=Ue.buffer,Ee=Ue.type,ve=Ue.bytesPerElement,U=Ee===n.INT||Ee===n.UNSIGNED_INT||j.gpuType===Rl;if(j.isInterleavedBufferAttribute){let Y=j.data,ee=Y.isInterleavedBuffer===!0?Y.stride:Y.itemSize,Z=j.offset;if(Y.isInstancedInterleavedBuffer||Y.isInstancedBufferAttribute){for(let K=0;K<W.locationSize;K++)g(W.location+K,Y.meshPerAttribute);R.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let K=0;K<W.locationSize;K++)m(W.location+K);n.bindBuffer(n.ARRAY_BUFFER,Q);for(let K=0;K<W.locationSize;K++)M(W.location+K,Ie/W.locationSize,Ee,te,ee*ve,(Z+Ie/W.locationSize*K)*ve,U)}else{if(j.isInstancedBufferAttribute){for(let Y=0;Y<W.locationSize;Y++)g(W.location+Y,j.meshPerAttribute);R.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let Y=0;Y<W.locationSize;Y++)m(W.location+Y);n.bindBuffer(n.ARRAY_BUFFER,Q);for(let Y=0;Y<W.locationSize;Y++)M(W.location+Y,Ie/W.locationSize,Ee,te,Ie*ve,Ie/W.locationSize*Y*ve,U)}}else if(V!==void 0){let te=V[ne];if(te!==void 0)switch(te.length){case 2:n.vertexAttrib2fv(W.location,te);break;case 3:n.vertexAttrib3fv(W.location,te);break;case 4:n.vertexAttrib4fv(W.location,te);break;default:n.vertexAttrib1fv(W.location,te)}}}}v()}function T(){C();for(let R in i){let P=i[R];for(let B in P){let L=P[B];for(let G in L){let X=L[G];for(let V in X)h(X[V].object),delete X[V];delete L[G]}}delete i[R]}}function x(R){if(i[R.id]===void 0)return;let P=i[R.id];for(let B in P){let L=P[B];for(let G in L){let X=L[G];for(let V in X)h(X[V].object),delete X[V];delete L[G]}}delete i[R.id]}function _(R){for(let P in i){let B=i[P];for(let L in B){let G=B[L];if(G[R.id]===void 0)continue;let X=G[R.id];for(let V in X)h(X[V].object),delete X[V];delete G[R.id]}}}function E(R){for(let P in i){let B=i[P],L=R.isInstancedMesh===!0?R.id:0,G=B[L];if(G!==void 0){for(let X in G){let V=G[X];for(let ne in V)h(V[ne].object),delete V[ne];delete G[X]}delete B[L],Object.keys(B).length===0&&delete i[P]}}}function C(){I(),o=!0,r!==s&&(r=s,c(r.object))}function I(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:I,dispose:T,releaseStatesOfGeometry:x,releaseStatesOfObject:E,releaseStatesOfProgram:_,initAttributes:y,enableAttribute:m,disableUnusedAttributes:v}}function oy(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function o(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];t.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function ay(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let _=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(_){return!(_!==mi&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(_){let E=_===pi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==Fn&&_!==fi&&!E&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(it("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&it("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&it("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),M=n.getParameter(n.MAX_VARYING_VECTORS),S=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=n.getParameter(n.MAX_SAMPLES),x=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:y,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:v,maxVaryings:M,maxFragmentUniforms:S,maxSamples:T,samples:x}}function ly(n){let e=this,t=null,i=0,s=!1,r=!1,o=new ci,a=new ut,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||i!==0||s;return s=d,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let p=u.clippingPlanes,y=u.clipIntersection,m=u.clipShadows,g=n.get(u);if(!s||p===null||p.length===0||r&&!m)r?h(null):c();else{let v=r?0:i,M=v*4,S=g.clippingState||null;l.value=S,S=h(p,d,M,f);for(let T=0;T!==M;++T)S[T]=t[T];g.clippingState=S,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,d,f,p){let y=u!==null?u.length:0,m=null;if(y!==0){if(m=l.value,p!==!0||m===null){let g=f+y*4,v=d.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<g)&&(m=new Float32Array(g));for(let M=0,S=f;M!==y;++M,S+=4)o.copy(u[M]).applyMatrix4(v,a),o.normal.toArray(m,S),m[S+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,m}}function Xf(n,e,t){return new Wo(n,{minFilter:ki,generateMipmaps:e,type:pi,colorSpace:to,depthBuffer:t})}function Xo(n,e,t){return new jn({name:n,uniforms:e,vertexShader:Mt.cube_vert,fragmentShader:t,side:Mn,blending:Os,depthTest:!1,depthWrite:!1})}function py(){return Xo("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${fp}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function my(){return Xo("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:pp}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function gy(){return Xo("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${hy}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function qf(){return Xo("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Yf(){return Xo("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function _y(n){let e=new WeakMap,t=new WeakMap,i=null;function s(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===El||f===Tl)if(e.has(d)){let p=e.get(d).texture;return a(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let y=new Wo(p.height);return y.fromEquirectangularTexture(n,d),e.set(d,y),d.addEventListener("dispose",c),a(y.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,p=f===El||f===Tl,y=f===Bs||f===Ar;if(p||y){let m=t.get(d),g=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return i===null&&(i=new fc(n)),m=p?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),m.texture;if(m!==void 0)return m.texture;{let v=d.image;return p&&v&&v.height>0||y&&v&&l(v)?(i===null&&(i=new fc(n)),m=p?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),d.addEventListener("dispose",h),m.texture):null}}}return d}function a(d,f){return f===El?d.mapping=Bs:f===Tl&&(d.mapping=Ar),d}function l(d){let f=0,p=6;for(let y=0;y<p;y++)d[y]!==void 0&&f++;return f===p}function c(d){let f=d.target;f.removeEventListener("dispose",c);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function xy(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&$r("WebGLRenderer: "+i+" extension not supported."),s}}}function yy(n,e,t,i){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let m in p.attributes)e.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let y=r.get(p);y&&(e.remove(y),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,y){return s[y.id]!==void 0||(y.addEventListener("dispose",a),s[y.id]=new WeakRef(y),o.register(y,y.id,y),t.memory.geometries++),y}function h(p){let y=p.attributes;for(let m in y)e.update(y[m],n.ARRAY_BUFFER)}function u(p){let y=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let v=y!==null?y.array.length:m.array.length/3-1,M=m.count>=65535?co:lo,S=new M(Math.ceil(v/3)*6,1),T=S.array;if(y!==null){let _=y.array;g=y.version;for(let E=0,C=0;E<v;E+=3){let I=_[E+0],R=_[E+1],P=_[E+2];T[C++]=I,T[C++]=R,T[C++]=R,T[C++]=P,T[C++]=P,T[C++]=I}}else{g=m.version;for(let _=0,E=0;_<v;_+=3){let C=_+0,I=_+1,R=_+2;T[E++]=C,T[E++]=I,T[E++]=I,T[E++]=R,T[E++]=R,T[E++]=C}}S.version=g;let x=r.get(p);x&&e.remove(x),r.set(p,S)}function d(p){let y=r.get(p);if(y){let m=p.index;m!==null&&y.version<m.version&&u(p)}else u(p);return r.get(p)}function f(){for(let p in s){let y=s[p].deref();y!==void 0&&l(y)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function vy(n,e,t){let i;function s(u){i=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,d){n.drawElements(i,d,r,u*o),t.update(d,i,1)}function c(u,d,f){f!==0&&(n.drawElementsInstanced(i,d,r,u*o,f),t.update(d,i,f))}function h(u,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,f);let y=0;for(let m=0;m<f;m++)y+=d[m];t.update(y,i,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function My(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:ct("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function Sy(n,e,t){let i=new WeakMap,s=new Xt;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(a);if(d===void 0||d.count!==u){let C=function(){_.dispose(),i.delete(a),a.removeEventListener("dispose",C)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,y=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],M=0;f===!0&&(M=1),p===!0&&(M=2),y===!0&&(M=3);let S=a.attributes.position.count*M,T=1;S>e.maxTextureSize&&(T=Math.ceil(S/e.maxTextureSize),S=e.maxTextureSize);let x=new Float32Array(S*T*4*u),_=new so(x,S,T,u);_.type=fi,_.needsUpdate=!0;let E=M*4;for(let I=0;I<u;I++){let R=m[I],P=g[I],B=v[I],L=S*T*4*I;for(let G=0;G<R.count;G++){let X=G*E;f===!0&&(s.fromBufferAttribute(R,G),x[L+X+0]=s.x,x[L+X+1]=s.y,x[L+X+2]=s.z,x[L+X+3]=0),p===!0&&(s.fromBufferAttribute(P,G),x[L+X+4]=s.x,x[L+X+5]=s.y,x[L+X+6]=s.z,x[L+X+7]=0),y===!0&&(s.fromBufferAttribute(B,G),x[L+X+8]=s.x,x[L+X+9]=s.y,x[L+X+10]=s.z,x[L+X+11]=B.itemSize===4?s.w:1)}}d={count:u,texture:_,size:new Ve(S,T)},i.set(a,d),a.addEventListener("dispose",C)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let p=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",p),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:r}}function by(n,e,t,i,s){let r=new WeakMap;function o(c){let h=s.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}function Ey(n,e,t,i,s,r){let o=new Hn(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new kt;h.setAttribute("position",new yt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new yt([0,2,0,0,2,0],2));let u=new cl({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new sn(h,u),f=new Lo(-1,1,1,-1,0,1),p=null,y=null,m=!1,g,v=null,M=[],S=!1;this.setSize=function(T,x){o.setSize(T,x),a!==null&&a.setSize(T,x),l!==null&&l.setSize(T,x);for(let _=0;_<M.length;_++){let E=M[_];E.setSize&&E.setSize(T,x)}},this.setEffects=function(T){M=T,S=M.length>0&&M[0].isRenderPass===!0;let x=o.width,_=o.height;M.length>0&&a===null&&(a=new Hn(x,_,{type:pi,depthBuffer:!1,stencilBuffer:!1}),l=new Hn(x,_,{type:pi,depthBuffer:!1,stencilBuffer:!1}));let E=s===!0&&M.some(C=>C.needsDepthTexture===!0);E!==(o.depthTexture!==null)&&(E===!0&&c===null&&(c=new Ui(x,_),r===!0&&(c.format=Hi,c.type=zs)),o.dispose(),o.depthTexture=E?c:null,o.resolveDepthBuffer=E,o.storeMultisampledDepthBuffer=E);for(let C=0;C<M.length;C++){let I=M[C];I.setSize&&I.setSize(x,_),E&&I.needsDepthTexture===!0&&I.setDepthTexture&&I.setDepthTexture(c)}},this.begin=function(T,x){if(m||T.toneMapping===vi&&M.length===0)return!1;if(v=x,x!==null){let _=x.width,E=x.height;(o.width!==_||o.height!==E)&&this.setSize(_,E)}return S===!1&&T.setRenderTarget(o),g=T.toneMapping,T.toneMapping=vi,!0},this.hasRenderPass=function(){return S},this.end=function(T,x){T.toneMapping=g,m=!0;let _=o,E=a;for(let C=0;C<M.length;C++){let I=M[C];I.enabled!==!1&&(I.render(T,E,_,x),I.needsSwap!==!1&&(_=E,E=E===a?l:a))}if(p!==T.outputColorSpace||y!==T.toneMapping){p=T.outputColorSpace,y=T.toneMapping,u.defines={},Tt.getTransfer(p)===Ot&&(u.defines.SRGB_TRANSFER="");let C=wy[y];C&&(u.defines[C]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=_.texture,T.setRenderTarget(v),T.render(d,f),v=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}function Pr(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=Zf[s];if(r===void 0&&(r=new Float32Array(s),Zf[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function fn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function pn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function mc(n,e){let t=Jf[e];t===void 0&&(t=new Int32Array(e),Jf[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Ty(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Ay(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(fn(t,e))return;n.uniform2fv(this.addr,e),pn(t,e)}}function Ry(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(fn(t,e))return;n.uniform3fv(this.addr,e),pn(t,e)}}function Cy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(fn(t,e))return;n.uniform4fv(this.addr,e),pn(t,e)}}function Iy(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(fn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),pn(t,e)}else{if(fn(t,i))return;jf.set(i),n.uniformMatrix2fv(this.addr,!1,jf),pn(t,i)}}function Py(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(fn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),pn(t,e)}else{if(fn(t,i))return;$f.set(i),n.uniformMatrix3fv(this.addr,!1,$f),pn(t,i)}}function Ly(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(fn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),pn(t,e)}else{if(fn(t,i))return;Kf.set(i),n.uniformMatrix4fv(this.addr,!1,Kf),pn(t,i)}}function Ny(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Dy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(fn(t,e))return;n.uniform2iv(this.addr,e),pn(t,e)}}function Fy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(fn(t,e))return;n.uniform3iv(this.addr,e),pn(t,e)}}function Oy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(fn(t,e))return;n.uniform4iv(this.addr,e),pn(t,e)}}function Uy(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function By(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(fn(t,e))return;n.uniform2uiv(this.addr,e),pn(t,e)}}function zy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(fn(t,e))return;n.uniform3uiv(this.addr,e),pn(t,e)}}function ky(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(fn(t,e))return;n.uniform4uiv(this.addr,e),pn(t,e)}}function gc(n){return n.version===0&&(n.compareFunction=Vh,n.needsUpdate=!0),n}function Hy(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=gc(gp):r=mp,t.setTexture2D(e||r,s)}function Gy(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||yp,s)}function Vy(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=gc(_p):r=vp,t.setTextureCube(e||r,s)}function Wy(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||xp,s)}function Xy(n){switch(n){case 5126:return Ty;case 35664:return Ay;case 35665:return Ry;case 35666:return Cy;case 35674:return Iy;case 35675:return Py;case 35676:return Ly;case 5124:case 35670:return Ny;case 35667:case 35671:return Dy;case 35668:case 35672:return Fy;case 35669:case 35673:return Oy;case 5125:return Uy;case 36294:return By;case 36295:return zy;case 36296:return ky;case 35678:case 36198:case 36298:case 36306:case 35682:return Hy;case 35679:case 36299:case 36307:return Gy;case 35680:case 36300:case 36308:case 36293:return Vy;case 36289:case 36303:case 36311:case 36292:return Wy}}function qy(n,e){n.uniform1fv(this.addr,e)}function Yy(n,e){let t=Pr(e,this.size,2);n.uniform2fv(this.addr,t)}function Zy(n,e){let t=Pr(e,this.size,3);n.uniform3fv(this.addr,t)}function Jy(n,e){let t=Pr(e,this.size,4);n.uniform4fv(this.addr,t)}function Ky(n,e){let t=Pr(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function $y(n,e){let t=Pr(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function jy(n,e){let t=Pr(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Qy(n,e){n.uniform1iv(this.addr,e)}function ev(n,e){n.uniform2iv(this.addr,e)}function tv(n,e){n.uniform3iv(this.addr,e)}function nv(n,e){n.uniform4iv(this.addr,e)}function iv(n,e){n.uniform1uiv(this.addr,e)}function sv(n,e){n.uniform2uiv(this.addr,e)}function rv(n,e){n.uniform3uiv(this.addr,e)}function ov(n,e){n.uniform4uiv(this.addr,e)}function av(n,e,t){let i=this.cache,s=e.length,r=mc(t,s);fn(i,r)||(n.uniform1iv(this.addr,r),pn(i,r));let o;this.type===n.SAMPLER_2D_SHADOW?o=gc(gp):o=mp;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function lv(n,e,t){let i=this.cache,s=e.length,r=mc(t,s);fn(i,r)||(n.uniform1iv(this.addr,r),pn(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||yp,r[o])}function cv(n,e,t){let i=this.cache,s=e.length,r=mc(t,s);fn(i,r)||(n.uniform1iv(this.addr,r),pn(i,r));let o;this.type===n.SAMPLER_CUBE_SHADOW?o=gc(_p):o=vp;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function hv(n,e,t){let i=this.cache,s=e.length,r=mc(t,s);fn(i,r)||(n.uniform1iv(this.addr,r),pn(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||xp,r[o])}function uv(n){switch(n){case 5126:return qy;case 35664:return Yy;case 35665:return Zy;case 35666:return Jy;case 35674:return Ky;case 35675:return $y;case 35676:return jy;case 5124:case 35670:return Qy;case 35667:case 35671:return ev;case 35668:case 35672:return tv;case 35669:case 35673:return nv;case 5125:return iv;case 36294:return sv;case 36295:return rv;case 36296:return ov;case 35678:case 36198:case 36298:case 36306:case 35682:return av;case 35679:case 36299:case 36307:return lv;case 35680:case 36300:case 36308:case 36293:return cv;case 36289:case 36303:case 36311:case 36292:return hv}}function Qf(n,e){n.seq.push(e),n.map[e.id]=e}function dv(n,e,t){let i=n.name,s=i.length;for(su.lastIndex=0;;){let r=su.exec(i),o=su.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Qf(t,c===void 0?new ou(a,n,e):new au(a,n,e));break}else{let u=t.map[a];u===void 0&&(u=new lu(a),Qf(t,u)),t=u}}}function ep(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}function mv(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}function gv(n){Tt._getMatrix(tp,Tt.workingColorSpace,n);let e=`mat3( ${tp.elements.map(t=>t.toFixed(4))} )`;switch(Tt.getTransfer(n)){case no:return[e,"LinearTransferOETF"];case Ot:return[e,"sRGBTransferOETF"];default:return it("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function np(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+mv(n.getShaderSource(e),a)}else return r}function _v(n,e){let t=gv(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}function yv(n,e){let t=xv[e];return t===void 0?(it("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function vv(){Tt.getLuminanceCoefficients(dc);let n=dc.x.toFixed(4),e=dc.y.toFixed(4),t=dc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Mv(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Vo).join(`
`)}function Sv(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function bv(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function Vo(n){return n!==""}function ip(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function sp(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}function cu(n){return n.replace(wv,Ev)}function Ev(n,e){let t=Mt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return cu(t)}function rp(n){return n.replace(Tv,Av)}function Av(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function op(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Cv(n){return Rv[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}function Pv(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":Iv[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}function Nv(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":Lv[n.combine]||"ENVMAP_BLENDING_NONE"}function Dv(n,e,t,i){let s=n.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=Cv(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Pv(t),u=Nv(t),d=Mv(t),f=Sv(r),p=s.createProgram(),y,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Vo).join(`
`),y.length>0&&(y+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Vo).join(`
`),m.length>0&&(m+=`
`)):(y=[op(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Vo).join(`
`),m=[op(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==vi?"#define TONE_MAPPING":"",t.toneMapping!==vi?Mt.tonemapping_pars_fragment:"",t.toneMapping!==vi?yv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Mt.colorspace_pars_fragment,_v("linearToOutputTexel",t.outputColorSpace),vv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Vo).join(`
`)),o=cu(o),o=ip(o,t),o=sp(o,t),a=cu(a),a=ip(a,t),a=sp(a,t),o=rp(o),a=rp(a),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,y=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,m=["#define varying in",t.glslVersion===Wh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Wh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=g+y+o,M=g+m+a,S=ep(s,s.VERTEX_SHADER,v),T=ep(s,s.FRAGMENT_SHADER,M);s.attachShader(p,S),s.attachShader(p,T),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function x(I){if(n.debug.checkShaderErrors){let R=s.getProgramInfoLog(p)||"",P=s.getShaderInfoLog(S)||"",B=s.getShaderInfoLog(T)||"",L=R.trim(),G=P.trim(),X=B.trim(),V=!0,ne=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(V=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,p,S,T);else{let W=np(s,S,"vertex"),j=np(s,T,"fragment");ct("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+L+`
`+W+`
`+j)}else L!==""?it("WebGLProgram: Program Info Log:",L):(G===""||X==="")&&(ne=!1);ne&&(I.diagnostics={runnable:V,programLog:L,vertexShader:{log:G,prefix:y},fragmentShader:{log:X,prefix:m}})}s.deleteShader(S),s.deleteShader(T),_=new Ir(s,p),E=bv(s,p)}let _;this.getUniforms=function(){return _===void 0&&x(this),_};let E;this.getAttributes=function(){return E===void 0&&x(this),E};let C=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=s.getProgramParameter(p,fv)),C},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=pv++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=S,this.fragmentShader=T,this}function Ov(n){return n===gs||n===ko||n===Ho}function Uv(n,e,t,i,s,r){let o=new ro,a=new hu,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return l.add(_),_===0?"uv":`uv${_}`}function p(_,E,C,I,R,P){let B=I.fog,L=R.geometry,G=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?I.environment:null,X=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,V=e.get(_.envMap||G,X),ne=d[_.type],W=i.precision;_.precision!==null&&(W=i.getMaxPrecision(_.precision),W!==_.precision&&it("WebGLProgram.getParameters:",_.precision,"not supported, using",W,"instead."));let j=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,te=j!==void 0?j.length:0,Ie=0;L.morphAttributes.position!==void 0&&(Ie=1),L.morphAttributes.normal!==void 0&&(Ie=2),L.morphAttributes.color!==void 0&&(Ie=3);let Ue,Q,Ee,ve;if(ne){let Ne=Si[ne];Ue=Ne.vertexShader,Q=Ne.fragmentShader}else{Ue=_.vertexShader,Q=_.fragmentShader;let Ne=a.getVertexShaderStage(_),St=a.getFragmentShaderStage(_);a.update(_,Ne,St),Ee=Ne.id,ve=St.id}let U=n.getRenderTarget(),Y=n.state.buffers.depth.getReversed(),ee=R.isInstancedMesh===!0,Z=R.isBatchedMesh===!0,K=!!_.map,le=!!_.matcap,xe=!!V,ge=xe&&V.isPMREMTexture===!0,Le=!!_.aoMap,we=!!_.lightMap,We=!!_.bumpMap&&_.wireframe===!1,Se=!!_.normalMap,_e=!!_.displacementMap,Ye=!!_.emissiveMap,Ke=!!_.metalnessMap,st=!!_.roughnessMap,ft=_.anisotropy>0,D=_.clearcoat>0,pt=_.diffuseRoughness>0,tt=_.dispersion>0,rt=_.retroreflectivity>0,fe=_.iridescence>0,bt=_.sheen>0,k=_.transmission>0,qe=ft&&!!_.anisotropyMap,A=D&&!!_.clearcoatMap,b=D&&!!_.clearcoatNormalMap,z=D&&!!_.clearcoatRoughnessMap,ce=pt&&!!_.diffuseRoughnessMap,oe=fe&&!!_.iridescenceMap,Te=fe&&!!_.iridescenceThicknessMap,ue=bt&&!!_.sheenColorMap,se=bt&&!!_.sheenRoughnessMap,re=!!_.specularMap,Me=!!_.specularColorMap,N=!!_.specularIntensityMap,ae=k&&!!_.transmissionMap,J=k&&!!_.thicknessMap,de=!!_.gradientMap,pe=!!_.alphaMap,Ae=_.alphaTest>0,ke=!!_.alphaHash,Qe=!!_.extensions,he=vi;_.toneMapped&&(U===null||U.isXRRenderTarget===!0)&&(he=n.toneMapping);let $e=ge?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,ht={shaderID:ne,shaderType:_.type,shaderName:_.name,vertexShader:Ue,fragmentShader:Q,defines:_.defines,customVertexShaderID:Ee,customFragmentShaderID:ve,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:W,batching:Z,batchingColor:Z&&R._colorsTexture!==null,instancing:ee,instancingColor:ee&&R.instanceColor!==null,instancingMorph:ee&&R.morphTexture!==null,outputColorSpace:U===null?n.outputColorSpace:U.isXRRenderTarget===!0?U.texture.colorSpace:Tt.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:K,matcap:le,envMap:xe,envMapMode:xe&&V.mapping,envMapPMREM:ge,envMapMaxLod:ge?$e.length-1:null,envMapSize:ge?$e[0].width:null,aoMap:Le,lightMap:we,bumpMap:We,normalMap:Se,displacementMap:_e,emissiveMap:Ye,normalMapObjectSpace:Se&&_.normalMapType===bf,normalMapTangentSpace:Se&&_.normalMapType===hc,packedNormalMap:Se&&_.normalMapType===hc&&Ov(_.normalMap.format),metalnessMap:Ke,roughnessMap:st,anisotropy:ft,anisotropyMap:qe,clearcoat:D,clearcoatMap:A,clearcoatNormalMap:b,clearcoatRoughnessMap:z,diffuseRoughness:pt,diffuseRoughnessMap:ce,dispersion:tt,retroreflection:rt,iridescence:fe,iridescenceMap:oe,iridescenceThicknessMap:Te,sheen:bt,sheenColorMap:ue,sheenRoughnessMap:se,specularMap:re,specularColorMap:Me,specularIntensityMap:N,transmission:k,transmissionMap:ae,thicknessMap:J,gradientMap:de,opaque:_.transparent===!1&&_.blending===Tr&&_.alphaToCoverage===!1,alphaMap:pe,alphaTest:Ae,alphaHash:ke,combine:_.combine,mapUv:K&&f(_.map.channel),aoMapUv:Le&&f(_.aoMap.channel),lightMapUv:we&&f(_.lightMap.channel),bumpMapUv:We&&f(_.bumpMap.channel),normalMapUv:Se&&f(_.normalMap.channel),displacementMapUv:_e&&f(_.displacementMap.channel),emissiveMapUv:Ye&&f(_.emissiveMap.channel),metalnessMapUv:Ke&&f(_.metalnessMap.channel),roughnessMapUv:st&&f(_.roughnessMap.channel),anisotropyMapUv:qe&&f(_.anisotropyMap.channel),clearcoatMapUv:A&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:b&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ce&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:oe&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:ue&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:se&&f(_.sheenRoughnessMap.channel),specularMapUv:re&&f(_.specularMap.channel),specularColorMapUv:Me&&f(_.specularColorMap.channel),specularIntensityMapUv:N&&f(_.specularIntensityMap.channel),transmissionMapUv:ae&&f(_.transmissionMap.channel),thicknessMapUv:J&&f(_.thicknessMap.channel),alphaMapUv:pe&&f(_.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(Se||ft),vertexNormals:!!L.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!L.attributes.uv&&(K||pe),fog:!!B,useFog:_.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||L.attributes.normal===void 0&&Se===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Y,skinning:R.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:te,morphTextureStride:Ie,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numLightProbeGrids:P.filter(Ne=>Ne.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:he,decodeVideoTexture:K&&_.map.isVideoTexture===!0&&Tt.getTransfer(_.map.colorSpace)===Ot,decodeVideoTextureEmissive:Ye&&_.emissiveMap.isVideoTexture===!0&&Tt.getTransfer(_.emissiveMap.colorSpace)===Ot,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Kt,flipSided:_.side===Mn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Qe&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Qe&&_.extensions.multiDraw===!0||Z)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return ht.vertexUv1s=l.has(1),ht.vertexUv2s=l.has(2),ht.vertexUv3s=l.has(3),l.clear(),ht}function y(_){let E=[];if(_.shaderID?E.push(_.shaderID):(E.push(_.customVertexShaderID),E.push(_.customFragmentShaderID)),_.defines!==void 0)for(let C in _.defines)E.push(C),E.push(_.defines[C]);return _.isRawShaderMaterial===!1&&(m(E,_),g(E,_),E.push(n.outputColorSpace)),E.push(_.customProgramCacheKey),E.join()}function m(_,E){_.push(E.precision),_.push(E.outputColorSpace),_.push(E.envMapMode),_.push(E.envMapPMREM),_.push(E.envMapMaxLod),_.push(E.envMapSize),_.push(E.mapUv),_.push(E.alphaMapUv),_.push(E.lightMapUv),_.push(E.aoMapUv),_.push(E.bumpMapUv),_.push(E.normalMapUv),_.push(E.displacementMapUv),_.push(E.emissiveMapUv),_.push(E.metalnessMapUv),_.push(E.roughnessMapUv),_.push(E.anisotropyMapUv),_.push(E.clearcoatMapUv),_.push(E.clearcoatNormalMapUv),_.push(E.clearcoatRoughnessMapUv),_.push(E.diffuseRoughnessMapUv),_.push(E.iridescenceMapUv),_.push(E.iridescenceThicknessMapUv),_.push(E.sheenColorMapUv),_.push(E.sheenRoughnessMapUv),_.push(E.specularMapUv),_.push(E.specularColorMapUv),_.push(E.specularIntensityMapUv),_.push(E.transmissionMapUv),_.push(E.thicknessMapUv),_.push(E.combine),_.push(E.fogExp2),_.push(E.sizeAttenuation),_.push(E.morphTargetsCount),_.push(E.numSunLights),_.push(E.numDirLights),_.push(E.numPointLights),_.push(E.numSpotLights),_.push(E.numSpotLightMaps),_.push(E.numHemiLights),_.push(E.numRectAreaLights),_.push(E.numSunLightShadows),_.push(E.numDirLightShadows),_.push(E.numPointLightShadows),_.push(E.numSpotLightShadows),_.push(E.numSpotLightShadowsWithMaps),_.push(E.numLightProbes),_.push(E.numLightProbeGrids),_.push(E.shadowMapType),_.push(E.toneMapping),_.push(E.numClippingPlanes),_.push(E.numClipIntersection),_.push(E.depthPacking)}function g(_,E){o.disableAll(),E.instancing&&o.enable(0),E.instancingColor&&o.enable(1),E.instancingMorph&&o.enable(2),E.matcap&&o.enable(3),E.envMap&&o.enable(4),E.normalMapObjectSpace&&o.enable(5),E.normalMapTangentSpace&&o.enable(6),E.clearcoat&&o.enable(7),E.iridescence&&o.enable(8),E.alphaTest&&o.enable(9),E.vertexColors&&o.enable(10),E.vertexAlphas&&o.enable(11),E.vertexUv1s&&o.enable(12),E.vertexUv2s&&o.enable(13),E.vertexUv3s&&o.enable(14),E.vertexTangents&&o.enable(15),E.anisotropy&&o.enable(16),E.alphaHash&&o.enable(17),E.batching&&o.enable(18),E.dispersion&&o.enable(19),E.retroreflection&&o.enable(24),E.diffuseRoughness&&o.enable(25),E.batchingColor&&o.enable(20),E.gradientMap&&o.enable(21),E.packedNormalMap&&o.enable(22),E.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),E.fog&&o.enable(0),E.useFog&&o.enable(1),E.flatShading&&o.enable(2),E.logarithmicDepthBuffer&&o.enable(3),E.reversedDepthBuffer&&o.enable(4),E.skinning&&o.enable(5),E.morphTargets&&o.enable(6),E.morphNormals&&o.enable(7),E.morphColors&&o.enable(8),E.premultipliedAlpha&&o.enable(9),E.shadowMapEnabled&&o.enable(10),E.doubleSided&&o.enable(11),E.flipSided&&o.enable(12),E.useDepthPacking&&o.enable(13),E.dithering&&o.enable(14),E.transmission&&o.enable(15),E.sheen&&o.enable(16),E.opaque&&o.enable(17),E.pointsUvs&&o.enable(18),E.decodeVideoTexture&&o.enable(19),E.decodeVideoTextureEmissive&&o.enable(20),E.alphaToCoverage&&o.enable(21),E.numLightProbeGrids>0&&o.enable(22),E.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function v(_){let E=d[_.type],C;if(E){let I=Si[E];C=Hf.clone(I.uniforms)}else C=_.uniforms;return C}function M(_,E){let C=h.get(E);return C!==void 0?++C.usedTimes:(C=new Dv(n,E,_,s),c.push(C),h.set(E,C)),C}function S(_){if(--_.usedTimes===0){let E=c.indexOf(_);c[E]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function T(_){a.remove(_)}function x(){a.dispose()}return{getParameters:p,getProgramCacheKey:y,getUniforms:v,acquireProgram:M,releaseProgram:S,releaseShaderCache:T,programs:c,dispose:x}}function Bv(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function zv(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function ap(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function lp(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,p,y,m,g){let v=n[e];return v===void 0?(v={id:d.id,object:d,geometry:f,material:p,materialVariant:o(d),groupOrder:y,renderOrder:d.renderOrder,z:m,group:g},n[e]=v):(v.id=d.id,v.object=d,v.geometry=f,v.material=p,v.materialVariant=o(d),v.groupOrder=y,v.renderOrder=d.renderOrder,v.z=m,v.group=g),e++,v}function l(d,f,p,y,m,g,v){v.reversedDepth===!0&&(m=-m);let M=a(d,f,p,y,m,g);p.transmission>0?i.push(M):p.transparent===!0?s.push(M):t.push(M)}function c(d,f,p,y,m,g){let v=a(d,f,p,y,m,g);p.transmission>0?i.unshift(v):p.transparent===!0?s.unshift(v):t.unshift(v)}function h(d,f){t.length>1&&t.sort(d||zv),i.length>1&&i.sort(f||ap),s.length>1&&s.sort(f||ap)}function u(){for(let d=e,f=n.length;d<f;d++){let p=n[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function kv(){let n=new WeakMap;function e(i,s){let r=n.get(i),o;return r===void 0?(o=new lp,n.set(i,[o])):s>=r.length?(o=new lp,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function Hv(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new F,color:new nt};break;case"SpotLight":t={position:new F,direction:new F,color:new nt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new nt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new nt,groundColor:new nt};break;case"RectAreaLight":t={color:new nt,position:new F,halfWidth:new F,halfHeight:new F};break}return n[e.id]=t,t}}}function Gv(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}function Wv(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Xv(n){let e=new Hv,t=Gv(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new F);let s=new F,r=new Lt,o=new Lt;function a(c){let h=0,u=0,d=0;for(let P=0;P<9;P++)i.probe[P].set(0,0,0);let f=0,p=0,y=0,m=0,g=0,v=0,M=0,S=0,T=0,x=0,_=0,E=0,C=0,I=0;c.sort(Wv);for(let P=0,B=c.length;P<B;P++){let L=c[P],G=L.color,X=L.intensity,V=L.distance,ne=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===gs?ne=L.shadow.map.texture:ne=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=G.r*X,u+=G.g*X,d+=G.b*X;else if(L.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(L.sh.coefficients[W],X);I++}else if(L.isSunLight){let W=e.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let j=L.shadow,te=t.get(L);te.shadowIntensity=j.intensity,te.shadowBias=j.bias,te.shadowNormalBias=j.normalBias,te.shadowRadius=j.radius,te.shadowMapSize.copy(j.mapSize).multiply(j.getFrameExtents()),i.sunShadow[p]=te,i.sunShadowMap[p]=ne;let Ie=j.getViewportCount();for(let Ue=0;Ue<Ie;Ue++)i.sunShadowMatrix[y+Ue]=j.getMatrix(Ue),i.sunShadowCascade[y+Ue]=j._cascadeData[Ue];y+=Ie,p++}i.sun[f]=W,f++}else if(L.isDirectionalLight){let W=e.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let j=L.shadow,te=t.get(L);te.shadowIntensity=j.intensity,te.shadowBias=j.bias,te.shadowNormalBias=j.normalBias,te.shadowRadius=j.radius,te.shadowMapSize=j.mapSize,i.directionalShadow[m]=te,i.directionalShadowMap[m]=ne,i.directionalShadowMatrix[m]=L.shadow.matrix,T++}i.directional[m]=W,m++}else if(L.isSpotLight){let W=e.get(L);W.position.setFromMatrixPosition(L.matrixWorld),W.color.copy(G).multiplyScalar(X),W.distance=V,W.coneCos=Math.cos(L.angle),W.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),W.decay=L.decay,i.spot[v]=W;let j=L.shadow;if(L.map&&(i.spotLightMap[E]=L.map,E++,j.updateMatrices(L),L.castShadow&&C++),i.spotLightMatrix[v]=j.matrix,L.castShadow){let te=t.get(L);te.shadowIntensity=j.intensity,te.shadowBias=j.bias,te.shadowNormalBias=j.normalBias,te.shadowRadius=j.radius,te.shadowMapSize=j.mapSize,i.spotShadow[v]=te,i.spotShadowMap[v]=ne,_++}v++}else if(L.isRectAreaLight){let W=e.get(L);W.color.copy(G).multiplyScalar(X),W.halfWidth.set(L.width*.5,0,0),W.halfHeight.set(0,L.height*.5,0),i.rectArea[M]=W,M++}else if(L.isPointLight){let W=e.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),W.distance=L.distance,W.decay=L.decay,L.castShadow){let j=L.shadow,te=t.get(L);te.shadowIntensity=j.intensity,te.shadowBias=j.bias,te.shadowNormalBias=j.normalBias,te.shadowRadius=j.radius,te.shadowMapSize=j.mapSize,te.shadowCameraNear=j.camera.near,te.shadowCameraFar=j.camera.far,i.pointShadow[g]=te,i.pointShadowMap[g]=ne,i.pointShadowMatrix[g]=L.shadow.matrix,x++}i.point[g]=W,g++}else if(L.isHemisphereLight){let W=e.get(L);W.skyColor.copy(L.color).multiplyScalar(X),W.groundColor.copy(L.groundColor).multiplyScalar(X),i.hemi[S]=W,S++}}M>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Be.LTC_FLOAT_1,i.rectAreaLTC2=Be.LTC_FLOAT_2):(i.rectAreaLTC1=Be.LTC_HALF_1,i.rectAreaLTC2=Be.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let R=i.hash;(R.sunLength!==f||R.directionalLength!==m||R.pointLength!==g||R.spotLength!==v||R.rectAreaLength!==M||R.hemiLength!==S||R.numSunShadows!==p||R.numDirectionalShadows!==T||R.numPointShadows!==x||R.numSpotShadows!==_||R.numSpotMaps!==E||R.numLightProbes!==I)&&(i.sun.length=f,i.directional.length=m,i.spot.length=v,i.rectArea.length=M,i.point.length=g,i.hemi.length=S,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=y,i.sunShadowCascade.length=y,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=x,i.pointShadowMap.length=x,i.pointShadowMatrix.length=x,i.spotShadow.length=_,i.spotShadowMap.length=_,i.spotLightMatrix.length=_+E-C,i.spotLightMap.length=E,i.numSpotLightShadowsWithMaps=C,i.numLightProbes=I,R.sunLength=f,R.directionalLength=m,R.pointLength=g,R.spotLength=v,R.rectAreaLength=M,R.hemiLength=S,R.numSunShadows=p,R.numDirectionalShadows=T,R.numPointShadows=x,R.numSpotShadows=_,R.numSpotMaps=E,R.numLightProbes=I,i.version=Vv++)}function l(c,h){let u=0,d=0,f=0,p=0,y=0,m=0,g=h.matrixWorldInverse;for(let v=0,M=c.length;v<M;v++){let S=c[v];if(S.isSunLight){let T=i.sun[u];T.direction.setFromMatrixPosition(S.matrixWorld),T.direction.transformDirection(g),u++}else if(S.isDirectionalLight){let T=i.directional[d];T.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(g),d++}else if(S.isSpotLight){let T=i.spot[p];T.position.setFromMatrixPosition(S.matrixWorld),T.position.applyMatrix4(g),T.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(g),p++}else if(S.isRectAreaLight){let T=i.rectArea[y];T.position.setFromMatrixPosition(S.matrixWorld),T.position.applyMatrix4(g),o.identity(),r.copy(S.matrixWorld),r.premultiply(g),o.extractRotation(r),T.halfWidth.set(S.width*.5,0,0),T.halfHeight.set(0,S.height*.5,0),T.halfWidth.applyMatrix4(o),T.halfHeight.applyMatrix4(o),y++}else if(S.isPointLight){let T=i.point[f];T.position.setFromMatrixPosition(S.matrixWorld),T.position.applyMatrix4(g),f++}else if(S.isHemisphereLight){let T=i.hemi[m];T.direction.setFromMatrixPosition(S.matrixWorld),T.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:i}}function cp(n){let e=new Xv(n),t=[],i=[],s=[];function r(u){h.camera=u,t.length=0,i.length=0,s.length=0}function o(u){u.isLightProbeGrid?s.push(u):t.push(u)}function a(u){i.push(u)}function l(){e.setup(t),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function qv(n){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new cp(n),e.set(s,[a])):r>=o.length?(a=new cp(n),o.push(a)):a=o[r],a}function i(){e=new WeakMap}return{get:t,dispose:i}}function $v(n,e,t){let i=new hs,s=new Ve,r=new Ve,o=new Xt,a=new hl,l=new ul,c={},h=t.maxTextureSize,u={[ms]:Mn,[Mn]:ms,[Kt]:Kt},d=new jn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ve},radius:{value:4}},vertexShader:Yv,fragmentShader:Zv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new kt;p.setAttribute("position",new dn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new sn(p,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Fs;let g=this.type;this.render=function(x,_,E){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||x.length===0)return;this.type===Qd&&(it("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Fs);let C=n.getRenderTarget(),I=n.getActiveCubeFace(),R=n.getActiveMipmapLevel(),P=n.state;P.setBlending(Os),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let B=g!==this.type;B&&_.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(G=>G.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,G=x.length;L<G;L++){let X=x[L],V=X.shadow;if(V===void 0){it("WebGLShadowMap:",X,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let ne=V.getFrameExtents();s.multiply(ne),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ne.x),s.x=r.x*ne.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ne.y),s.y=r.y*ne.y,V.mapSize.y=r.y));let W=n.state.buffers.depth.getReversed();if(V.camera._reversedDepth=W,V.map===null||B===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Er){if(X.isPointLight){it("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Hn(s.x,s.y,{format:gs,type:pi,minFilter:Ln,magFilter:Ln,generateMipmaps:!1}),V.map.texture.name=X.name+".shadowMap",V.map.depthTexture=new Ui(s.x,s.y,fi),V.map.depthTexture.name=X.name+".shadowMapDepth",V.map.depthTexture.format=Oi,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=_n,V.map.depthTexture.magFilter=_n}else X.isPointLight?(V.map=new Wo(s.x),V.map.depthTexture=new mo(s.x,di)):(V.map=new Hn(s.x,s.y),V.map.depthTexture=new Ui(s.x,s.y,di)),V.map.depthTexture.name=X.name+".shadowMap",V.map.depthTexture.format=Oi,this.type===Fs?(V.map.depthTexture.compareFunction=W?Gh:Hh,V.map.depthTexture.minFilter=Ln,V.map.depthTexture.magFilter=Ln):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=_n,V.map.depthTexture.magFilter=_n);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let j=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();X.isPointLight!==!0&&V.updateMatrices(X,E);let te=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:E.layers;for(let Ie=0;Ie<j;Ie++){let Ue=V.getCamera(Ie);if(X.isPointLight){let Q=V.camera,Ee=V.matrix,ve=X.distance||Q.far;ve!==Q.far&&(Q.far=ve,Q.updateProjectionMatrix()),Go.setFromMatrixPosition(X.matrixWorld),Q.position.copy(Go),ru.copy(Q.position),ru.add(Jv[Ie]),Q.up.copy(Kv[Ie]),Q.lookAt(ru),Q.updateMatrixWorld(),Ee.makeTranslation(-Go.x,-Go.y,-Go.z),hp.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),V._frustum.setFromProjectionMatrix(hp,Q.coordinateSystem,Q.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)n.setRenderTarget(V.map,Ie),n.clear();else{Ie===0&&(n.setRenderTarget(V.map),n.clear());let Q=V.getViewport(Ie);o.set(r.x*Q.x,r.y*Q.y,r.x*Q.z,r.y*Q.w),P.viewport(o)}i=V.getFrustum(Ie),S(_,E,Ue,X,te,this.type)}V.isPointLightShadow!==!0&&this.type===Er&&v(V,E),V.needsUpdate=!1}g=this.type,m.needsUpdate=!1,n.setRenderTarget(C,I,R)};function v(x,_){let E=e.update(y);d.defines.VSM_SAMPLES!==x.blurSamples&&(d.defines.VSM_SAMPLES=x.blurSamples,f.defines.VSM_SAMPLES=x.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),x.mapPass===null?x.mapPass=new Hn(s.x,s.y,{format:gs,type:pi}):(x.mapPass.width!==x.map.width||x.mapPass.height!==x.map.height)&&x.mapPass.setSize(x.map.width,x.map.height),d.uniforms.shadow_pass.value=x.map.depthTexture,d.uniforms.resolution.value.set(x.map.width,x.map.height),d.uniforms.radius.value=x.radius,n.setRenderTarget(x.mapPass),n.clear(),n.renderBufferDirect(_,null,E,d,y,null),f.uniforms.shadow_pass.value=x.mapPass.texture,f.uniforms.resolution.value.set(x.map.width,x.map.height),f.uniforms.radius.value=x.radius,n.setRenderTarget(x.map),n.clear(),n.renderBufferDirect(_,null,E,f,y,null)}function M(x,_,E,C){let I=null,R=E.isPointLight===!0?x.customDistanceMaterial:x.customDepthMaterial;if(R!==void 0)I=R;else if(I=E.isPointLight===!0?l:a,n.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let P=I.uuid,B=_.uuid,L=c[P];L===void 0&&(L={},c[P]=L);let G=L[B];G===void 0&&(G=I.clone(),L[B]=G,_.addEventListener("dispose",T)),I=G}if(I.visible=_.visible,I.wireframe=_.wireframe,C===Er?I.side=_.shadowSide!==null?_.shadowSide:_.side:I.side=_.shadowSide!==null?_.shadowSide:u[_.side],I.alphaMap=_.alphaMap,I.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,I.map=_.map,I.clipShadows=_.clipShadows,I.clippingPlanes=_.clippingPlanes,I.clipIntersection=_.clipIntersection,I.displacementMap=_.displacementMap,I.displacementScale=_.displacementScale,I.displacementBias=_.displacementBias,I.wireframeLinewidth=_.wireframeLinewidth,I.linewidth=_.linewidth,E.isPointLight===!0&&I.isMeshDistanceMaterial===!0){let P=n.properties.get(I);P.light=E}return I}function S(x,_,E,C,I,R){if(x.visible===!1)return;if(x.layers.test(I)&&(x.isMesh||x.isLine||x.isPoints)&&(x.castShadow||x.receiveShadow&&R===Er)&&(!x.frustumCulled||x.intersectsFrustum(i))){x.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,x.matrixWorld);let L=e.update(x),G=x.material;if(Array.isArray(G)){let X=L.groups;for(let V=0,ne=X.length;V<ne;V++){let W=X[V],j=G[W.materialIndex];if(j&&j.visible){let te=M(x,j,C,R);x.onBeforeShadow(n,x,_,E,L,te,W),n.renderBufferDirect(E,null,L,te,x,W),x.onAfterShadow(n,x,_,E,L,te,W)}}}else if(G.visible){let X=M(x,G,C,R);x.onBeforeShadow(n,x,_,E,L,X,null),n.renderBufferDirect(E,null,L,X,x,null),x.onAfterShadow(n,x,_,E,L,X,null)}}let B=x.children;for(let L=0,G=B.length;L<G;L++)S(B[L],_,E,C,I,R)}function T(x){x.target.removeEventListener("dispose",T);for(let E in c){let C=c[E],I=x.target.uuid;I in C&&(C[I].dispose(),delete C[I])}}}function jv(n,e){function t(){let N=!1,ae=new Xt,J=null,de=new Xt(0,0,0,0);return{setMask:function(pe){J!==pe&&!N&&(n.colorMask(pe,pe,pe,pe),J=pe)},setLocked:function(pe){N=pe},setClear:function(pe,Ae,ke,Qe,he){he===!0&&(pe*=Qe,Ae*=Qe,ke*=Qe),ae.set(pe,Ae,ke,Qe),de.equals(ae)===!1&&(n.clearColor(pe,Ae,ke,Qe),de.copy(ae))},reset:function(){N=!1,J=null,de.set(-1,0,0,0)}}}function i(){let N=!1,ae=!1,J=null,de=null,pe=null;return{setReversed:function(Ae){if(ae!==Ae){let ke=e.get("EXT_clip_control");Ae?ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.ZERO_TO_ONE_EXT):ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.NEGATIVE_ONE_TO_ONE_EXT),ae=Ae;let Qe=pe;pe=null,this.setClear(Qe)}},getReversed:function(){return ae},setTest:function(Ae){Ae?Y(n.DEPTH_TEST):ee(n.DEPTH_TEST)},setMask:function(Ae){J!==Ae&&!N&&(n.depthMask(Ae),J=Ae)},setFunc:function(Ae){if(ae&&(Ae=Df[Ae]),de!==Ae){switch(Ae){case Ua:n.depthFunc(n.NEVER);break;case Ba:n.depthFunc(n.ALWAYS);break;case za:n.depthFunc(n.LESS);break;case mr:n.depthFunc(n.LEQUAL);break;case ka:n.depthFunc(n.EQUAL);break;case Ha:n.depthFunc(n.GEQUAL);break;case Ga:n.depthFunc(n.GREATER);break;case Va:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}de=Ae}},setLocked:function(Ae){N=Ae},setClear:function(Ae){pe!==Ae&&(pe=Ae,ae&&(Ae=1-Ae),n.clearDepth(Ae))},reset:function(){N=!1,J=null,de=null,pe=null,ae=!1}}}function s(){let N=!1,ae=null,J=null,de=null,pe=null,Ae=null,ke=null,Qe=null,he=null;return{setTest:function($e){N||($e?Y(n.STENCIL_TEST):ee(n.STENCIL_TEST))},setMask:function($e){ae!==$e&&!N&&(n.stencilMask($e),ae=$e)},setFunc:function($e,ht,Ne){(J!==$e||de!==ht||pe!==Ne)&&(n.stencilFunc($e,ht,Ne),J=$e,de=ht,pe=Ne)},setOp:function($e,ht,Ne){(Ae!==$e||ke!==ht||Qe!==Ne)&&(n.stencilOp($e,ht,Ne),Ae=$e,ke=ht,Qe=Ne)},setLocked:function($e){N=$e},setClear:function($e){he!==$e&&(n.clearStencil($e),he=$e)},reset:function(){N=!1,ae=null,J=null,de=null,pe=null,Ae=null,ke=null,Qe=null,he=null}}}let r=new t,o=new i,a=new s,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,p=[],y=null,m=!1,g=null,v=null,M=null,S=null,T=null,x=null,_=null,E=new nt(0,0,0),C=0,I=!1,R=null,P=null,B=null,L=null,G=null,X=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,ne=0,W=n.getParameter(n.VERSION);W.indexOf("WebGL")!==-1?(ne=parseFloat(/^WebGL (\d)/.exec(W)[1]),V=ne>=1):W.indexOf("OpenGL ES")!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),V=ne>=2);let j=null,te={},Ie=n.getParameter(n.SCISSOR_BOX),Ue=n.getParameter(n.VIEWPORT),Q=new Xt().fromArray(Ie),Ee=new Xt().fromArray(Ue);function ve(N,ae,J,de){let pe=new Uint8Array(4),Ae=n.createTexture();n.bindTexture(N,Ae),n.texParameteri(N,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(N,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let ke=0;ke<J;ke++)N===n.TEXTURE_3D||N===n.TEXTURE_2D_ARRAY?n.texImage3D(ae,0,n.RGBA,1,1,de,0,n.RGBA,n.UNSIGNED_BYTE,pe):n.texImage2D(ae+ke,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,pe);return Ae}let U={};U[n.TEXTURE_2D]=ve(n.TEXTURE_2D,n.TEXTURE_2D,1),U[n.TEXTURE_CUBE_MAP]=ve(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),U[n.TEXTURE_2D_ARRAY]=ve(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),U[n.TEXTURE_3D]=ve(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Y(n.DEPTH_TEST),o.setFunc(mr),We(!1),Se(vh),Y(n.CULL_FACE),Le(Os);function Y(N){h[N]!==!0&&(n.enable(N),h[N]=!0)}function ee(N){h[N]!==!1&&(n.disable(N),h[N]=!1)}function Z(N,ae){return d[N]!==ae?(n.bindFramebuffer(N,ae),d[N]=ae,N===n.DRAW_FRAMEBUFFER&&(d[n.FRAMEBUFFER]=ae),N===n.FRAMEBUFFER&&(d[n.DRAW_FRAMEBUFFER]=ae),!0):!1}function K(N,ae){let J=p,de=!1;if(N){J=f.get(ae),J===void 0&&(J=[],f.set(ae,J));let pe=N.textures;if(J.length!==pe.length||J[0]!==n.COLOR_ATTACHMENT0){for(let Ae=0,ke=pe.length;Ae<ke;Ae++)J[Ae]=n.COLOR_ATTACHMENT0+Ae;J.length=pe.length,de=!0}}else J[0]!==n.BACK&&(J[0]=n.BACK,de=!0);de&&n.drawBuffers(J)}function le(N){return y!==N?(n.useProgram(N),y=N,!0):!1}let xe={[Us]:n.FUNC_ADD,[tf]:n.FUNC_SUBTRACT,[nf]:n.FUNC_REVERSE_SUBTRACT};xe[sf]=n.MIN,xe[rf]=n.MAX;let ge={[of]:n.ZERO,[af]:n.ONE,[lf]:n.SRC_COLOR,[wh]:n.SRC_ALPHA,[pf]:n.SRC_ALPHA_SATURATE,[df]:n.DST_COLOR,[hf]:n.DST_ALPHA,[cf]:n.ONE_MINUS_SRC_COLOR,[Eh]:n.ONE_MINUS_SRC_ALPHA,[ff]:n.ONE_MINUS_DST_COLOR,[uf]:n.ONE_MINUS_DST_ALPHA,[mf]:n.CONSTANT_COLOR,[gf]:n.ONE_MINUS_CONSTANT_COLOR,[_f]:n.CONSTANT_ALPHA,[xf]:n.ONE_MINUS_CONSTANT_ALPHA};function Le(N,ae,J,de,pe,Ae,ke,Qe,he,$e){if(N===Os){m===!0&&(ee(n.BLEND),m=!1);return}if(m===!1&&(Y(n.BLEND),m=!0),N!==ef){if(N!==g||$e!==I){if((v!==Us||T!==Us)&&(n.blendEquation(n.FUNC_ADD),v=Us,T=Us),$e)switch(N){case Tr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Mh:n.blendFunc(n.ONE,n.ONE);break;case Sh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case bh:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:ct("WebGLState: Invalid blending: ",N);break}else switch(N){case Tr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Mh:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Sh:ct("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case bh:ct("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ct("WebGLState: Invalid blending: ",N);break}M=null,S=null,x=null,_=null,E.set(0,0,0),C=0,g=N,I=$e}return}pe=pe||ae,Ae=Ae||J,ke=ke||de,(ae!==v||pe!==T)&&(n.blendEquationSeparate(xe[ae],xe[pe]),v=ae,T=pe),(J!==M||de!==S||Ae!==x||ke!==_)&&(n.blendFuncSeparate(ge[J],ge[de],ge[Ae],ge[ke]),M=J,S=de,x=Ae,_=ke),(Qe.equals(E)===!1||he!==C)&&(n.blendColor(Qe.r,Qe.g,Qe.b,he),E.copy(Qe),C=he),g=N,I=!1}function we(N,ae){N.side===Kt?ee(n.CULL_FACE):Y(n.CULL_FACE);let J=N.side===Mn;ae&&(J=!J),We(J),N.blending===Tr&&N.transparent===!1?Le(Os):Le(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),o.setFunc(N.depthFunc),o.setTest(N.depthTest),o.setMask(N.depthWrite),r.setMask(N.colorWrite);let de=N.stencilWrite;a.setTest(de),de&&(a.setMask(N.stencilWriteMask),a.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),a.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Ye(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?Y(n.SAMPLE_ALPHA_TO_COVERAGE):ee(n.SAMPLE_ALPHA_TO_COVERAGE)}function We(N){R!==N&&(N?n.frontFace(n.CW):n.frontFace(n.CCW),R=N)}function Se(N){N!==$d?(Y(n.CULL_FACE),N!==P&&(N===vh?n.cullFace(n.BACK):N===jd?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ee(n.CULL_FACE),P=N}function _e(N){N!==B&&(V&&n.lineWidth(N),B=N)}function Ye(N,ae,J){N?(Y(n.POLYGON_OFFSET_FILL),(L!==ae||G!==J)&&(L=ae,G=J,o.getReversed()&&(ae=-ae,J=-J),n.polygonOffset(ae,J))):ee(n.POLYGON_OFFSET_FILL)}function Ke(N){N?Y(n.SCISSOR_TEST):ee(n.SCISSOR_TEST)}function st(N){N===void 0&&(N=n.TEXTURE0+X-1),j!==N&&(n.activeTexture(N),j=N)}function ft(N,ae,J){J===void 0&&(j===null?J=n.TEXTURE0+X-1:J=j);let de=te[J];de===void 0&&(de={type:void 0,texture:void 0},te[J]=de),(de.type!==N||de.texture!==ae)&&(j!==J&&(n.activeTexture(J),j=J),n.bindTexture(N,ae||U[N]),de.type=N,de.texture=ae)}function D(){let N=te[j];N!==void 0&&N.type!==void 0&&(n.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function pt(){try{n.compressedTexImage2D(...arguments)}catch(N){ct("WebGLState:",N)}}function tt(){try{n.compressedTexImage3D(...arguments)}catch(N){ct("WebGLState:",N)}}function rt(){try{n.texSubImage2D(...arguments)}catch(N){ct("WebGLState:",N)}}function fe(){try{n.texSubImage3D(...arguments)}catch(N){ct("WebGLState:",N)}}function bt(){try{n.compressedTexSubImage2D(...arguments)}catch(N){ct("WebGLState:",N)}}function k(){try{n.compressedTexSubImage3D(...arguments)}catch(N){ct("WebGLState:",N)}}function qe(){try{n.texStorage2D(...arguments)}catch(N){ct("WebGLState:",N)}}function A(){try{n.texStorage3D(...arguments)}catch(N){ct("WebGLState:",N)}}function b(){try{n.texImage2D(...arguments)}catch(N){ct("WebGLState:",N)}}function z(){try{n.texImage3D(...arguments)}catch(N){ct("WebGLState:",N)}}function ce(N){return u[N]!==void 0?u[N]:n.getParameter(N)}function oe(N,ae){u[N]!==ae&&(n.pixelStorei(N,ae),u[N]=ae)}function Te(N){Q.equals(N)===!1&&(n.scissor(N.x,N.y,N.z,N.w),Q.copy(N))}function ue(N){Ee.equals(N)===!1&&(n.viewport(N.x,N.y,N.z,N.w),Ee.copy(N))}function se(N,ae){let J=c.get(ae);J===void 0&&(J=new WeakMap,c.set(ae,J));let de=J.get(N);de===void 0&&(de=n.getUniformBlockIndex(ae,N.name),n.uniformBlockBinding(ae,de,de),J.set(N,de))}function re(N,ae,J){let pe=c.get(ae).get(N);l[pe]!==J&&(n.bindBufferBase(n.UNIFORM_BUFFER,pe,J),l[pe]=J)}function Me(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},u={},j=null,te={},d={},l={},f=new WeakMap,p=[],y=null,m=!1,g=null,v=null,M=null,S=null,T=null,x=null,_=null,E=new nt(0,0,0),C=0,I=!1,R=null,P=null,B=null,L=null,G=null,Q.set(0,0,n.canvas.width,n.canvas.height),Ee.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:Y,disable:ee,bindFramebuffer:Z,drawBuffers:K,useProgram:le,setBlending:Le,setMaterial:we,setFlipSided:We,setCullFace:Se,setLineWidth:_e,setPolygonOffset:Ye,setScissorTest:Ke,activeTexture:st,bindTexture:ft,unbindTexture:D,compressedTexImage2D:pt,compressedTexImage3D:tt,texImage2D:b,texImage3D:z,pixelStorei:oe,getParameter:ce,updateUBOMapping:se,uniformBlockBinding:re,texStorage2D:qe,texStorage3D:A,texSubImage2D:rt,texSubImage3D:fe,compressedTexSubImage2D:bt,compressedTexSubImage3D:k,scissor:Te,viewport:ue,reset:Me}}function Qv(n,e,t,i,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ve,h=new WeakMap,u=new Set,d,f=new WeakMap,p=new Set,y=new FinalizationRegistry(A=>p.delete(A)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,b){return m?new OffscreenCanvas(A,b):io("canvas")}function v(A,b,z){let ce=1,oe=qe(A);if((oe.width>z||oe.height>z)&&(ce=z/Math.max(oe.width,oe.height)),ce<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let Te=Math.floor(ce*oe.width),ue=Math.floor(ce*oe.height);d===void 0&&(d=g(Te,ue));let se=b?g(Te,ue):d;return se.width=Te,se.height=ue,se.getContext("2d").drawImage(A,0,0,Te,ue),it("WebGLRenderer: Texture has been resized from ("+oe.width+"x"+oe.height+") to ("+Te+"x"+ue+")."),se}else return"data"in A&&it("WebGLRenderer: Image in DataTexture is too big ("+oe.width+"x"+oe.height+")."),A;return A}function M(A){return A.generateMipmaps}function S(A){n.generateMipmap(A)}function T(A){return A.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?n.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function x(A,b,z,ce,oe,Te=!1){if(A!==null){if(n[A]!==void 0)return n[A];it("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let ue;ce&&(ue=e.get("EXT_texture_norm16"),ue||it("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let se=b;if(b===n.RED&&(z===n.FLOAT&&(se=n.R32F),z===n.HALF_FLOAT&&(se=n.R16F),z===n.UNSIGNED_BYTE&&(se=n.R8),z===n.UNSIGNED_SHORT&&ue&&(se=ue.R16_EXT),z===n.SHORT&&ue&&(se=ue.R16_SNORM_EXT)),b===n.RED_INTEGER&&(z===n.UNSIGNED_BYTE&&(se=n.R8UI),z===n.UNSIGNED_SHORT&&(se=n.R16UI),z===n.UNSIGNED_INT&&(se=n.R32UI),z===n.BYTE&&(se=n.R8I),z===n.SHORT&&(se=n.R16I),z===n.INT&&(se=n.R32I)),b===n.RG&&(z===n.FLOAT&&(se=n.RG32F),z===n.HALF_FLOAT&&(se=n.RG16F),z===n.UNSIGNED_BYTE&&(se=n.RG8),z===n.UNSIGNED_SHORT&&ue&&(se=ue.RG16_EXT),z===n.SHORT&&ue&&(se=ue.RG16_SNORM_EXT)),b===n.RG_INTEGER&&(z===n.UNSIGNED_BYTE&&(se=n.RG8UI),z===n.UNSIGNED_SHORT&&(se=n.RG16UI),z===n.UNSIGNED_INT&&(se=n.RG32UI),z===n.BYTE&&(se=n.RG8I),z===n.SHORT&&(se=n.RG16I),z===n.INT&&(se=n.RG32I)),b===n.RGB_INTEGER&&(z===n.UNSIGNED_BYTE&&(se=n.RGB8UI),z===n.UNSIGNED_SHORT&&(se=n.RGB16UI),z===n.UNSIGNED_INT&&(se=n.RGB32UI),z===n.BYTE&&(se=n.RGB8I),z===n.SHORT&&(se=n.RGB16I),z===n.INT&&(se=n.RGB32I)),b===n.RGBA_INTEGER&&(z===n.UNSIGNED_BYTE&&(se=n.RGBA8UI),z===n.UNSIGNED_SHORT&&(se=n.RGBA16UI),z===n.UNSIGNED_INT&&(se=n.RGBA32UI),z===n.BYTE&&(se=n.RGBA8I),z===n.SHORT&&(se=n.RGBA16I),z===n.INT&&(se=n.RGBA32I)),b===n.RGB&&(z===n.UNSIGNED_SHORT&&ue&&(se=ue.RGB16_EXT),z===n.SHORT&&ue&&(se=ue.RGB16_SNORM_EXT),z===n.UNSIGNED_INT_5_9_9_9_REV&&(se=n.RGB9_E5),z===n.UNSIGNED_INT_10F_11F_11F_REV&&(se=n.R11F_G11F_B10F)),b===n.RGBA){let re=Te?no:Tt.getTransfer(oe);z===n.FLOAT&&(se=n.RGBA32F),z===n.HALF_FLOAT&&(se=n.RGBA16F),z===n.UNSIGNED_BYTE&&(se=re===Ot?n.SRGB8_ALPHA8:n.RGBA8),z===n.UNSIGNED_SHORT&&ue&&(se=ue.RGBA16_EXT),z===n.SHORT&&ue&&(se=ue.RGBA16_SNORM_EXT),z===n.UNSIGNED_SHORT_4_4_4_4&&(se=n.RGBA4),z===n.UNSIGNED_SHORT_5_5_5_1&&(se=n.RGB5_A1)}return(se===n.R16F||se===n.R32F||se===n.RG16F||se===n.RG32F||se===n.RGBA16F||se===n.RGBA32F)&&e.get("EXT_color_buffer_float"),se}function _(A,b){let z;return A?b===null||b===di||b===zs?z=n.DEPTH24_STENCIL8:b===fi?z=n.DEPTH32F_STENCIL8:b===Rr&&(z=n.DEPTH24_STENCIL8,it("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===di||b===zs?z=n.DEPTH_COMPONENT24:b===fi?z=n.DEPTH_COMPONENT32F:b===Rr&&(z=n.DEPTH_COMPONENT16),z}function E(A,b){return M(A)===!0||A.isFramebufferTexture&&A.minFilter!==_n&&A.minFilter!==Ln?Math.log2(Math.max(b.width,b.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?b.mipmaps.length:1}function C(A){let b=new WeakRef(A);i.get(A).__ref=b,p.add(b),y.register(A,b,b)}function I(A){let b=i.get(A).__ref;b!==void 0&&(p.delete(b),y.unregister(b))}function R(A){B(A.target)}function P(A){L(A.target)}function B(A){A.removeEventListener("dispose",R),I(A),X(A),A.isVideoTexture&&h.delete(A),A.isHTMLTexture&&u.delete(A)}function L(A){A.removeEventListener("dispose",P),I(A),ne(A)}function G(){for(let A of p){let b=A.deref();b!==void 0&&(b.isRenderTarget===!0?L(b):B(b))}p.clear(),u.clear()}function X(A){let b=i.get(A);if(b.__webglInit===void 0)return;let z=A.source,ce=f.get(z);if(ce){let oe=ce[b.__cacheKey];oe.usedTimes--,oe.usedTimes===0&&V(A),Object.keys(ce).length===0&&f.delete(z)}i.remove(A)}function V(A){let b=i.get(A);n.deleteTexture(b.__webglTexture);let z=A.source,ce=f.get(z);delete ce[b.__cacheKey],o.memory.textures--}function ne(A){let b=i.get(A);b.__depthDisposeCallback&&b.__depthDisposeCallback();let z=A.depthTexture;if(z&&z.renderTarget===A&&B(z),A.isWebGLCubeRenderTarget)for(let oe=0;oe<6;oe++){if(Array.isArray(b.__webglFramebuffer[oe]))for(let Te=0;Te<b.__webglFramebuffer[oe].length;Te++)n.deleteFramebuffer(b.__webglFramebuffer[oe][Te]);else n.deleteFramebuffer(b.__webglFramebuffer[oe]);b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer[oe])}else{if(Array.isArray(b.__webglFramebuffer))for(let oe=0;oe<b.__webglFramebuffer.length;oe++)n.deleteFramebuffer(b.__webglFramebuffer[oe]);else n.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&n.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let oe=0;oe<b.__webglColorRenderbuffer.length;oe++)b.__webglColorRenderbuffer[oe]&&n.deleteRenderbuffer(b.__webglColorRenderbuffer[oe]);b.__webglDepthRenderbuffer&&n.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let ce=A.textures;for(let oe=0,Te=ce.length;oe<Te;oe++){let ue=i.get(ce[oe]);ue.__webglTexture&&(n.deleteTexture(ue.__webglTexture),o.memory.textures--),i.remove(ce[oe])}i.remove(A)}let W=0;function j(){W=0}function te(){return W}function Ie(A){W=A}function Ue(){let A=W;return A>=s.maxTextures&&it("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,A}function Q(A){let b=[];return b.push(A.wrapS),b.push(A.wrapT),b.push(A.wrapR||0),b.push(A.magFilter),b.push(A.minFilter),b.push(A.anisotropy),b.push(A.internalFormat),b.push(A.format),b.push(A.type),b.push(A.generateMipmaps),b.push(A.mipmapsAutoUpdate),b.push(A.premultiplyAlpha),b.push(A.flipY),b.push(A.unpackAlignment),b.push(A.colorSpace),b.join()}function Ee(A,b){let z=i.get(A);if(A.isVideoTexture&&bt(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&z.__version!==A.version){let ce=A.image;if(ce===null)it("WebGLRenderer: Texture marked for update but no image data found.");else if(ce.complete===!1)it("WebGLRenderer: Texture marked for update but image is incomplete");else{we(z,A,b);return}}else A.isExternalTexture&&(z.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,z.__webglTexture,n.TEXTURE0+b)}function ve(A,b){let z=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&z.__version!==A.version){we(z,A,b);return}else A.isExternalTexture&&(z.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,z.__webglTexture,n.TEXTURE0+b)}function U(A,b){let z=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&z.__version!==A.version){we(z,A,b);return}t.bindTexture(n.TEXTURE_3D,z.__webglTexture,n.TEXTURE0+b)}function Y(A,b){let z=i.get(A);if(A.version>0&&z.__version!==A.version){We(z,A,b);return}t.bindTexture(n.TEXTURE_CUBE_MAP,z.__webglTexture,n.TEXTURE0+b)}let ee={[Ns]:n.REPEAT,[_i]:n.CLAMP_TO_EDGE,[Wa]:n.MIRRORED_REPEAT},Z={[_n]:n.NEAREST,[Mf]:n.NEAREST_MIPMAP_NEAREST,[Fo]:n.NEAREST_MIPMAP_LINEAR,[Ln]:n.LINEAR,[Al]:n.LINEAR_MIPMAP_NEAREST,[ki]:n.LINEAR_MIPMAP_LINEAR},K={[Ef]:n.NEVER,[Vh]:n.ALWAYS,[Tf]:n.LESS,[Hh]:n.LEQUAL,[Af]:n.EQUAL,[Gh]:n.GEQUAL,[Rf]:n.GREATER,[Cf]:n.NOTEQUAL};function le(A,b){if(b.type===fi&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===Ln||b.magFilter===Al||b.magFilter===Fo||b.magFilter===ki||b.minFilter===Ln||b.minFilter===Al||b.minFilter===Fo||b.minFilter===ki)&&it("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(A,n.TEXTURE_WRAP_S,ee[b.wrapS]),n.texParameteri(A,n.TEXTURE_WRAP_T,ee[b.wrapT]),(A===n.TEXTURE_3D||A===n.TEXTURE_2D_ARRAY)&&n.texParameteri(A,n.TEXTURE_WRAP_R,ee[b.wrapR]),n.texParameteri(A,n.TEXTURE_MAG_FILTER,Z[b.magFilter]),n.texParameteri(A,n.TEXTURE_MIN_FILTER,Z[b.minFilter]),b.compareFunction&&(n.texParameteri(A,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(A,n.TEXTURE_COMPARE_FUNC,K[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===_n||b.minFilter!==Fo&&b.minFilter!==ki||b.type===fi&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){let z=e.get("EXT_texture_filter_anisotropic");n.texParameterf(A,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function xe(A,b){let z=!1;A.__webglInit===void 0&&(A.__webglInit=!0,b.addEventListener("dispose",R),C(b));let ce=b.source,oe=f.get(ce);oe===void 0&&(oe={},f.set(ce,oe));let Te=Q(b);if(Te!==A.__cacheKey){oe[Te]===void 0&&(oe[Te]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,z=!0),oe[Te].usedTimes++;let ue=oe[A.__cacheKey];ue!==void 0&&(oe[A.__cacheKey].usedTimes--,ue.usedTimes===0&&V(b)),A.__cacheKey=Te,A.__webglTexture=oe[Te].texture}return z}function ge(A,b,z){return Math.floor(Math.floor(A/z)/b)}function Le(A,b,z,ce){let Te=A.updateRanges;if(Te.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,b.width,b.height,z,ce,b.data);else{Te.sort((N,ae)=>N.start-ae.start);let ue=0;for(let N=1;N<Te.length;N++){let ae=Te[ue],J=Te[N],de=ae.start+ae.count,pe=ge(J.start,b.width,4),Ae=ge(ae.start,b.width,4);J.start<=de+1&&pe===Ae&&ge(J.start+J.count-1,b.width,4)===pe?ae.count=Math.max(ae.count,J.start+J.count-ae.start):(++ue,Te[ue]=J)}Te.length=ue+1;let se=t.getParameter(n.UNPACK_ROW_LENGTH),re=t.getParameter(n.UNPACK_SKIP_PIXELS),Me=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,b.width);for(let N=0,ae=Te.length;N<ae;N++){let J=Te[N],de=Math.floor(J.start/4),pe=Math.ceil(J.count/4),Ae=de%b.width,ke=Math.floor(de/b.width),Qe=pe,he=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,Ae),t.pixelStorei(n.UNPACK_SKIP_ROWS,ke),t.texSubImage2D(n.TEXTURE_2D,0,Ae,ke,Qe,he,z,ce,b.data)}A.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,se),t.pixelStorei(n.UNPACK_SKIP_PIXELS,re),t.pixelStorei(n.UNPACK_SKIP_ROWS,Me)}}function we(A,b,z){let ce=n.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(ce=n.TEXTURE_2D_ARRAY),b.isData3DTexture&&(ce=n.TEXTURE_3D);let oe=xe(A,b),Te=b.source;t.bindTexture(ce,A.__webglTexture,n.TEXTURE0+z);let ue=i.get(Te);if(Te.version!==ue.__version||oe===!0){if(t.activeTexture(n.TEXTURE0+z),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){let he=Tt.getPrimaries(Tt.workingColorSpace),$e=b.colorSpace===Gi?null:Tt.getPrimaries(b.colorSpace),ht=b.colorSpace===Gi||he===$e?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ht)}t.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment);let re=v(b.image,!1,s.maxTextureSize);re=k(b,re);let Me=r.convert(b.format,b.colorSpace),N=r.convert(b.type),ae=x(b.internalFormat,Me,N,b.normalized,b.colorSpace,b.isVideoTexture);le(ce,b);let J,de=b.mipmaps,pe=b.isVideoTexture!==!0,Ae=ue.__version===void 0||oe===!0,ke=Te.dataReady,Qe=E(b,re);if(b.isDepthTexture)ae=_(b.format===Hi,b.type),Ae&&(pe?t.texStorage2D(n.TEXTURE_2D,1,ae,re.width,re.height):t.texImage2D(n.TEXTURE_2D,0,ae,re.width,re.height,0,Me,N,null));else if(b.isDataTexture)if(de.length>0){pe&&Ae&&t.texStorage2D(n.TEXTURE_2D,Qe,ae,de[0].width,de[0].height);for(let he=0,$e=de.length;he<$e;he++)J=de[he],pe?ke&&t.texSubImage2D(n.TEXTURE_2D,he,0,0,J.width,J.height,Me,N,J.data):t.texImage2D(n.TEXTURE_2D,he,ae,J.width,J.height,0,Me,N,J.data);b.generateMipmaps=!1}else pe?(Ae&&t.texStorage2D(n.TEXTURE_2D,Qe,ae,re.width,re.height),ke&&Le(b,re,Me,N)):t.texImage2D(n.TEXTURE_2D,0,ae,re.width,re.height,0,Me,N,re.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){pe&&Ae&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Qe,ae,de[0].width,de[0].height,re.depth);for(let he=0,$e=de.length;he<$e;he++)if(J=de[he],b.format!==mi)if(Me!==null)if(pe){if(ke)if(b.layerUpdates.size>0){let ht=$h(J.width,J.height,b.format,b.type);for(let Ne of b.layerUpdates){let St=J.data.subarray(Ne*ht/J.data.BYTES_PER_ELEMENT,(Ne+1)*ht/J.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,he,0,0,Ne,J.width,J.height,1,Me,St)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,he,0,0,0,J.width,J.height,re.depth,Me,J.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,he,ae,J.width,J.height,re.depth,0,J.data,0,0);else it("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else pe?ke&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,he,0,0,0,J.width,J.height,re.depth,Me,N,J.data):t.texImage3D(n.TEXTURE_2D_ARRAY,he,ae,J.width,J.height,re.depth,0,Me,N,J.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{pe&&Ae&&t.texStorage2D(n.TEXTURE_2D,Qe,ae,de[0].width,de[0].height);for(let he=0,$e=de.length;he<$e;he++)J=de[he],b.format!==mi?Me!==null?pe?ke&&t.compressedTexSubImage2D(n.TEXTURE_2D,he,0,0,J.width,J.height,Me,J.data):t.compressedTexImage2D(n.TEXTURE_2D,he,ae,J.width,J.height,0,J.data):it("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):pe?ke&&t.texSubImage2D(n.TEXTURE_2D,he,0,0,J.width,J.height,Me,N,J.data):t.texImage2D(n.TEXTURE_2D,he,ae,J.width,J.height,0,Me,N,J.data)}else if(b.isDataArrayTexture)if(pe){if(Ae&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Qe,ae,re.width,re.height,re.depth),ke)if(b.layerUpdates.size>0){let he=$h(re.width,re.height,b.format,b.type);for(let $e of b.layerUpdates){let ht=re.data.subarray($e*he/re.data.BYTES_PER_ELEMENT,($e+1)*he/re.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,$e,re.width,re.height,1,Me,N,ht)}b.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,re.width,re.height,re.depth,Me,N,re.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ae,re.width,re.height,re.depth,0,Me,N,re.data);else if(b.isData3DTexture)pe?(Ae&&t.texStorage3D(n.TEXTURE_3D,Qe,ae,re.width,re.height,re.depth),ke&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,re.width,re.height,re.depth,Me,N,re.data)):t.texImage3D(n.TEXTURE_3D,0,ae,re.width,re.height,re.depth,0,Me,N,re.data);else if(b.isFramebufferTexture){if(Ae)if(pe)t.texStorage2D(n.TEXTURE_2D,Qe,ae,re.width,re.height);else{let he=re.width,$e=re.height;for(let ht=0;ht<Qe;ht++)t.texImage2D(n.TEXTURE_2D,ht,ae,he,$e,0,Me,N,null),he>>=1,$e>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in n){let he=n.canvas;if(he.hasAttribute("layoutsubtree")||he.setAttribute("layoutsubtree","true"),re.parentNode!==he){he.appendChild(re),u.add(b),he.onpaint=$e=>{let ht=$e.changedElements;for(let Ne of u)ht.includes(Ne.image)&&(Ne.needsUpdate=!0)},he.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,re);else{let ht=n.RGBA,Ne=n.RGBA,St=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,ht,Ne,St,re)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(de.length>0){if(pe&&Ae){let he=qe(de[0]);t.texStorage2D(n.TEXTURE_2D,Qe,ae,he.width,he.height)}for(let he=0,$e=de.length;he<$e;he++)J=de[he],pe?ke&&t.texSubImage2D(n.TEXTURE_2D,he,0,0,Me,N,J):t.texImage2D(n.TEXTURE_2D,he,ae,Me,N,J);b.generateMipmaps=!1}else if(pe){if(Ae){let he=qe(re);t.texStorage2D(n.TEXTURE_2D,Qe,ae,he.width,he.height)}ke&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,Me,N,re)}else t.texImage2D(n.TEXTURE_2D,0,ae,Me,N,re);M(b)&&b.mipmapsAutoUpdate===!0&&S(ce),ue.__version=Te.version,b.onUpdate&&b.onUpdate(b)}A.__version=b.version}function We(A,b,z){if(b.image.length!==6)return;let ce=xe(A,b),oe=b.source;t.bindTexture(n.TEXTURE_CUBE_MAP,A.__webglTexture,n.TEXTURE0+z);let Te=i.get(oe);if(oe.version!==Te.__version||ce===!0){t.activeTexture(n.TEXTURE0+z);let ue=Tt.getPrimaries(Tt.workingColorSpace),se=b.colorSpace===Gi?null:Tt.getPrimaries(b.colorSpace),re=b.colorSpace===Gi||ue===se?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,re);let Me=b.isCompressedTexture||b.image[0].isCompressedTexture,N=b.image[0]&&b.image[0].isDataTexture,ae=[];for(let Ne=0;Ne<6;Ne++)!Me&&!N?ae[Ne]=v(b.image[Ne],!0,s.maxCubemapSize):ae[Ne]=N?b.image[Ne].image:b.image[Ne],ae[Ne]=k(b,ae[Ne]);let J=ae[0],de=r.convert(b.format,b.colorSpace),pe=r.convert(b.type),Ae=x(b.internalFormat,de,pe,b.normalized,b.colorSpace),ke=b.isVideoTexture!==!0,Qe=Te.__version===void 0||ce===!0,he=oe.dataReady,$e=E(b,J);le(n.TEXTURE_CUBE_MAP,b);let ht;if(b.isDepthTexture){if(Ae=_(b.format===Hi,b.type),Qe)if(ke)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,Ae,J.width,J.height);else for(let Ne=0;Ne<6;Ne++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,0,Ae,J.width,J.height,0,de,pe,null)}else if(Me){ke&&Qe&&t.texStorage2D(n.TEXTURE_CUBE_MAP,$e,Ae,J.width,J.height);for(let Ne=0;Ne<6;Ne++){ht=ae[Ne].mipmaps;for(let St=0;St<ht.length;St++){let zt=ht[St];b.format!==mi?de!==null?ke?he&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,St,0,0,zt.width,zt.height,de,zt.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,St,Ae,zt.width,zt.height,0,zt.data):it("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ke?he&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,St,0,0,zt.width,zt.height,de,pe,zt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,St,Ae,zt.width,zt.height,0,de,pe,zt.data)}}}else{if(ht=b.mipmaps,ke&&Qe){ht.length>0&&$e++;let Ne=qe(ae[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,$e,Ae,Ne.width,Ne.height)}for(let Ne=0;Ne<6;Ne++)if(N){ke?he&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,0,0,0,ae[Ne].width,ae[Ne].height,de,pe,ae[Ne].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,0,Ae,ae[Ne].width,ae[Ne].height,0,de,pe,ae[Ne].data);for(let St=0;St<ht.length;St++){let Sn=ht[St].image[Ne].image;ke?he&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,St+1,0,0,Sn.width,Sn.height,de,pe,Sn.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,St+1,Ae,Sn.width,Sn.height,0,de,pe,Sn.data)}}else{ke?he&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,0,0,0,de,pe,ae[Ne]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,0,Ae,de,pe,ae[Ne]);for(let St=0;St<ht.length;St++){let zt=ht[St];ke?he&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,St+1,0,0,de,pe,zt.image[Ne]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,St+1,Ae,de,pe,zt.image[Ne])}}}M(b)&&b.mipmapsAutoUpdate===!0&&S(n.TEXTURE_CUBE_MAP),Te.__version=oe.version,b.onUpdate&&b.onUpdate(b)}A.__version=b.version}function Se(A,b,z,ce,oe,Te){let ue=r.convert(z.format,z.colorSpace),se=r.convert(z.type),re=x(z.internalFormat,ue,se,z.normalized,z.colorSpace),Me=i.get(b),N=i.get(z);if(N.__renderTarget=b,!Me.__hasExternalTextures){let ae=Math.max(1,b.width>>Te),J=Math.max(1,b.height>>Te);oe===n.TEXTURE_3D||oe===n.TEXTURE_2D_ARRAY?t.texImage3D(oe,Te,re,ae,J,b.depth,0,ue,se,null):t.texImage2D(oe,Te,re,ae,J,0,ue,se,null)}t.bindFramebuffer(n.FRAMEBUFFER,A),fe(b)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ce,oe,N.__webglTexture,0,rt(b)):(oe===n.TEXTURE_2D||oe>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&oe<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ce,oe,N.__webglTexture,Te),t.bindFramebuffer(n.FRAMEBUFFER,null)}function _e(A,b,z){if(n.bindRenderbuffer(n.RENDERBUFFER,A),b.depthBuffer){let ce=b.depthTexture,oe=ce&&ce.isDepthTexture?ce.type:null,Te=_(b.stencilBuffer,oe),ue=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;fe(b)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,rt(b),Te,b.width,b.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,rt(b),Te,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,Te,b.width,b.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,ue,n.RENDERBUFFER,A)}else{let ce=b.textures;for(let oe=0;oe<ce.length;oe++){let Te=ce[oe],ue=r.convert(Te.format,Te.colorSpace),se=r.convert(Te.type),re=x(Te.internalFormat,ue,se,Te.normalized,Te.colorSpace);fe(b)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,rt(b),re,b.width,b.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,rt(b),re,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,re,b.width,b.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Ye(A,b,z){let ce=b.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,A),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let oe=i.get(b.depthTexture);oe.__renderTarget=b;let Te=ce?b.depthTexture.image[0]:b.depthTexture.image;(!oe.__webglTexture||Te.width!==b.width||Te.height!==b.height)&&(Te.width=b.width,Te.height=b.height,b.depthTexture.needsUpdate=!0),ce?Y(b.depthTexture,0):Ee(b.depthTexture,0);let ue=oe.__webglTexture,se=rt(b),re=ce?n.TEXTURE_CUBE_MAP_POSITIVE_X+z:n.TEXTURE_2D,Me=b.depthTexture.format===Hi?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(b.depthTexture.format===Oi)fe(b)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Me,re,ue,0,se):n.framebufferTexture2D(n.FRAMEBUFFER,Me,re,ue,0);else if(b.depthTexture.format===Hi)fe(b)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Me,re,ue,0,se):n.framebufferTexture2D(n.FRAMEBUFFER,Me,re,ue,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ke(A){let b=i.get(A),z=A.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==A.depthTexture){let ce=A.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),ce){let oe=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,ce.removeEventListener("dispose",oe)};ce.addEventListener("dispose",oe),b.__depthDisposeCallback=oe}b.__boundDepthTexture=ce}if(A.depthTexture&&!b.__autoAllocateDepthBuffer)if(z)for(let ce=0;ce<6;ce++)Ye(b.__webglFramebuffer[ce],A,ce);else A.texture.mipmaps.length>0?Ye(b.__webglFramebuffer[0],A,0):Ye(b.__webglFramebuffer,A,0);else if(z){b.__webglDepthbuffer=[];for(let ce=0;ce<6;ce++)if(t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[ce]),b.__webglDepthbuffer[ce]===void 0)b.__webglDepthbuffer[ce]=n.createRenderbuffer(),_e(b.__webglDepthbuffer[ce],A,!1);else{let oe=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Te=b.__webglDepthbuffer[ce];n.bindRenderbuffer(n.RENDERBUFFER,Te),n.framebufferRenderbuffer(n.FRAMEBUFFER,oe,n.RENDERBUFFER,Te)}}else if(A.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=n.createRenderbuffer(),_e(b.__webglDepthbuffer,A,!1);else{let oe=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Te=b.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,Te),n.framebufferRenderbuffer(n.FRAMEBUFFER,oe,n.RENDERBUFFER,Te)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function st(A,b,z){let ce=i.get(A);b!==void 0&&Se(ce.__webglFramebuffer,A,A.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),z!==void 0&&Ke(A)}function ft(A){let b=A.texture,z=i.get(A),ce=i.get(b);A.addEventListener("dispose",P),C(A);let oe=A.textures,Te=A.isWebGLCubeRenderTarget===!0,ue=oe.length>1;if(ue||(ce.__webglTexture===void 0&&(ce.__webglTexture=n.createTexture()),ce.__version=b.version,o.memory.textures++),Te){z.__webglFramebuffer=[];for(let se=0;se<6;se++)if(b.mipmaps.length>0){z.__webglFramebuffer[se]=[];for(let re=0;re<b.mipmaps.length;re++)z.__webglFramebuffer[se][re]=n.createFramebuffer()}else z.__webglFramebuffer[se]=n.createFramebuffer()}else{if(b.mipmaps.length>0){z.__webglFramebuffer=[];for(let se=0;se<b.mipmaps.length;se++)z.__webglFramebuffer[se]=n.createFramebuffer()}else z.__webglFramebuffer=n.createFramebuffer();if(ue)for(let se=0,re=oe.length;se<re;se++){let Me=i.get(oe[se]);Me.__webglTexture===void 0&&(Me.__webglTexture=n.createTexture(),o.memory.textures++)}if(A.samples>0&&fe(A)===!1){z.__webglMultisampledFramebuffer=n.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let se=0;se<oe.length;se++){let re=oe[se];z.__webglColorRenderbuffer[se]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,z.__webglColorRenderbuffer[se]);let Me=r.convert(re.format,re.colorSpace),N=r.convert(re.type),ae=x(re.internalFormat,Me,N,re.normalized,re.colorSpace,A.isXRRenderTarget===!0),J=rt(A);n.renderbufferStorageMultisample(n.RENDERBUFFER,J,ae,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+se,n.RENDERBUFFER,z.__webglColorRenderbuffer[se])}n.bindRenderbuffer(n.RENDERBUFFER,null),A.depthBuffer&&(z.__webglDepthRenderbuffer=n.createRenderbuffer(),_e(z.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Te){t.bindTexture(n.TEXTURE_CUBE_MAP,ce.__webglTexture),le(n.TEXTURE_CUBE_MAP,b);for(let se=0;se<6;se++)if(b.mipmaps.length>0)for(let re=0;re<b.mipmaps.length;re++)Se(z.__webglFramebuffer[se][re],A,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+se,re);else Se(z.__webglFramebuffer[se],A,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0);M(b)?S(n.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}else if(ue){for(let se=0,re=oe.length;se<re;se++){let Me=oe[se],N=i.get(Me),ae=n.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(ae=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ae,N.__webglTexture),le(ae,Me),Se(z.__webglFramebuffer,A,Me,n.COLOR_ATTACHMENT0+se,ae,0),M(Me)&&S(ae)}t.unbindTexture()}else{let se=n.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(se=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(se,ce.__webglTexture),le(se,b),b.mipmaps.length>0)for(let re=0;re<b.mipmaps.length;re++)Se(z.__webglFramebuffer[re],A,b,n.COLOR_ATTACHMENT0,se,re);else Se(z.__webglFramebuffer,A,b,n.COLOR_ATTACHMENT0,se,0);M(b)?S(se):b.mipmaps.length>0&&n.texParameteri(se,n.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}A.depthBuffer&&Ke(A)}function D(A){let b=A.textures;for(let z=0,ce=b.length;z<ce;z++){let oe=b[z];if(M(oe)&&oe.mipmapsAutoUpdate===!0){let Te=T(A),ue=i.get(oe).__webglTexture;t.bindTexture(Te,ue),S(Te),t.unbindTexture()}}}let pt=[];function tt(A){if(A.samples>0){if(fe(A)===!1){let b=A.textures,z=A.width,ce=A.height,oe=n.COLOR_BUFFER_BIT,Te=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ue=i.get(A),se=b.length>1;if(se)for(let Me=0;Me<b.length;Me++)t.bindFramebuffer(n.FRAMEBUFFER,ue.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Me,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,ue.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Me,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,ue.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ue.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ue.__webglFramebuffer);for(let Me=0;Me<b.length;Me++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(oe|=n.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(oe|=n.STENCIL_BUFFER_BIT)),se){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,ue.__webglColorRenderbuffer[Me]);let N=i.get(b[Me]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,N,0)}n.blitFramebuffer(0,0,z,ce,0,0,z,ce,oe,n.NEAREST),l===!0&&(pt.length=0,pt.push(n.COLOR_ATTACHMENT0+Me),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&pt.push(Te),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,pt))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),se)for(let Me=0;Me<b.length;Me++){t.bindFramebuffer(n.FRAMEBUFFER,ue.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Me,n.RENDERBUFFER,ue.__webglColorRenderbuffer[Me]);let N=i.get(b[Me]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,ue.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Me,n.TEXTURE_2D,N,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ue.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&l){let b=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[b])}}}function rt(A){return Math.min(s.maxSamples,A.samples)}function fe(A){let b=i.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function bt(A){let b=o.render.frame;h.get(A)!==b&&(h.set(A,b),A.update())}function k(A,b){let z=A.colorSpace,ce=A.format,oe=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||z!==to&&z!==Gi&&(Tt.getTransfer(z)===Ot?(ce!==mi||oe!==Fn)&&it("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ct("WebGLTextures: Unsupported texture color space:",z)),b}function qe(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=Ue,this.resetTextureUnits=j,this.getTextureUnits=te,this.setTextureUnits=Ie,this.setTexture2D=Ee,this.setTexture2DArray=ve,this.setTexture3D=U,this.setTextureCube=Y,this.rebindTextures=st,this.setupRenderTarget=ft,this.updateRenderTargetMipmap=D,this.updateMultisampleRenderTarget=tt,this.setupDepthRenderbuffer=Ke,this.setupFrameBufferTexture=Se,this.useMultisampledRTT=fe,this.dispose=G}function eM(n,e){function t(i,s=Gi){let r,o=Tt.getTransfer(s);if(i===Fn)return n.UNSIGNED_BYTE;if(i===Cl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Il)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Oh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Uh)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Dh)return n.BYTE;if(i===Fh)return n.SHORT;if(i===Rr)return n.UNSIGNED_SHORT;if(i===Rl)return n.INT;if(i===di)return n.UNSIGNED_INT;if(i===fi)return n.FLOAT;if(i===pi)return n.HALF_FLOAT;if(i===Bh)return n.ALPHA;if(i===zh)return n.RGB;if(i===mi)return n.RGBA;if(i===Oi)return n.DEPTH_COMPONENT;if(i===Hi)return n.DEPTH_STENCIL;if(i===kh)return n.RED;if(i===Pl)return n.RED_INTEGER;if(i===gs)return n.RG;if(i===Ll)return n.RG_INTEGER;if(i===Nl)return n.RGBA_INTEGER;if(i===Oo||i===Uo||i===Bo||i===zo)if(o===Ot)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Oo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Uo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Bo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===zo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Oo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Uo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Bo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===zo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Dl||i===Fl||i===Ol||i===Ul)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Dl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Fl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ol)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ul)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Bl||i===zl||i===kl||i===Hl||i===Gl||i===ko||i===Vl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Bl||i===zl)return o===Ot?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===kl)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Hl)return r.COMPRESSED_R11_EAC;if(i===Gl)return r.COMPRESSED_SIGNED_R11_EAC;if(i===ko)return r.COMPRESSED_RG11_EAC;if(i===Vl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Wl||i===Xl||i===ql||i===Yl||i===Zl||i===Jl||i===Kl||i===$l||i===jl||i===Ql||i===ec||i===tc||i===nc||i===ic)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Wl)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Xl)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===ql)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Yl)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Zl)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Jl)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Kl)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===$l)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===jl)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ql)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===ec)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===tc)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===nc)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ic)return o===Ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===sc||i===rc||i===oc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===sc)return o===Ot?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===rc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===oc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===ac||i===lc||i===Ho||i===cc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===ac)return r.COMPRESSED_RED_RGTC1_EXT;if(i===lc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Ho)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===cc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===zs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}function sM(n,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,Zh(n)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,v,M,S){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),d(m,g),g.isMeshPhysicalMaterial&&f(m,g,S)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),y(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,v,M):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Mn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Mn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let v=e.get(g),M=v.envMap,S=v.envMapRotation;M&&(m.envMap.value=M,m.envMapRotation.value.setFromMatrix4(iM.makeRotationFromEuler(S)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Mp),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,v,M){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*v,m.scale.value=M*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function d(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,v){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Mn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function y(m,g){let v=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function rM(n,e,t,i){let s={},r={};function o(v,M){let S=M.program;i.uniformBlockBinding(v,S,s[v.id])}function a(v,M){let S=s[v.id];S===void 0&&(p(v),S=l(v),s[v.id]=S,v.addEventListener("dispose",m));let T=M.program;i.updateUBOMapping(v,T);let x=e.render.frame;r[v.id]!==x&&(c(v),r[v.id]=x)}function l(v){let M=n.createBuffer(),S=v.__size,T=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,M),n.bufferData(n.UNIFORM_BUFFER,S,T),n.bindBuffer(n.UNIFORM_BUFFER,null),M}function c(v){let M=s[v.id],S=v.uniforms,T=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,M);for(let x=0,_=S.length;x<_;x++){let E=S[x];if(Array.isArray(E))for(let C=0,I=E.length;C<I;C++)h(E[C],x,C,T);else h(E,x,0,T)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(v,M,S,T){if(d(v,M,S,T)===!0){let x=v.__offset,_=v.value;if(Array.isArray(_)){let E=0;for(let C=0;C<_.length;C++){let I=_[C],R=y(I,!0);u(I,v.__data,E),E+=R.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,v.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,x,v.__data)}}function u(v,M,S){typeof v=="number"||typeof v=="boolean"?M[S]=v:v.isMatrix3?(M[S]=v.elements[0],M[S+1]=v.elements[1],M[S+2]=v.elements[2],M[S+3]=0,M[S+4]=v.elements[3],M[S+5]=v.elements[4],M[S+6]=v.elements[5],M[S+7]=0,M[S+8]=v.elements[6],M[S+9]=v.elements[7],M[S+10]=v.elements[8],M[S+11]=0):ArrayBuffer.isView(v)?M.set(v.subarray(0,M.length-S),S):v.toArray(M,S)}function d(v,M,S,T){let x=v.value,_=M+"_"+S;if(Array.isArray(x)){T[_]===void 0&&(T[_]=[]);let E=T[_],C=!1;for(let I=0;I<x.length;I++)f(x[I],E,I)===!0&&(C=!0);return C}return f(x,T,_)}function f(v,M,S){if(M[S]===void 0)return typeof v=="number"||typeof v=="boolean"?M[S]=v:ArrayBuffer.isView(v)?M[S]=v.slice():M[S]=v.clone(),!0;{let T=M[S];if(typeof v=="number"||typeof v=="boolean"){if(T!==v)return M[S]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(T.equals(v)===!1)return T.copy(v),!0}}return!1}function p(v){let M=v.uniforms,S=0,T=16;for(let _=0,E=M.length;_<E;_++){let C=Array.isArray(M[_])?M[_]:[M[_]];for(let I=0,R=C.length;I<R;I++){let P=C[I],B=Array.isArray(P.value)?P.value:[P.value],L=Array.isArray(M[_])||Array.isArray(P.value),G=S;for(let V=0,ne=B.length;V<ne;V++){let W=B[V],j=y(W,L),te=S%T,Ie=te%j.boundary,Ue=te+Ie;S+=Ie,Ue!==0&&T-Ue<j.storage&&(S+=T-Ue),V===0&&(G=S),S+=j.storage}let X=P.type==="int"?Int32Array:P.type==="uint"?Uint32Array:Float32Array;P.__data=new X((S-G)/Float32Array.BYTES_PER_ELEMENT),P.__offset=G}}let x=S%T;return x>0&&(S+=T-x),v.__size=S,v.__cache={},this}function y(v,M){let S={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(S.boundary=4,S.storage=4):v.isVector2?(S.boundary=8,S.storage=8):v.isVector3||v.isColor?(S.boundary=16,S.storage=12):v.isVector4?(S.boundary=16,S.storage=16):v.isMatrix3?(S.boundary=16,S.storage=48):v.isMatrix4?(S.boundary=16,S.storage=64):v.isTexture?it("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(S.boundary=16,S.storage=v.byteLength):it("WebGLRenderer: Unsupported uniform value type.",v),M===!0&&(S.boundary=16,S.storage=Math.ceil(S.storage/16)*16),S}function m(v){let M=v.target;M.removeEventListener("dispose",m),n.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function g(){for(let v in s)n.deleteBuffer(s[v]);s={},r={}}return{bind:o,update:a,dispose:g}}function aM(){return Mi===null&&(Mi=new Ka(oM,16,16,gs,pi),Mi.name="DFG_LUT",Mi.minFilter=Ln,Mi.magFilter=Ln,Mi.wrapS=_i,Mi.wrapT=_i,Mi.generateMipmaps=!1,Mi.needsUpdate=!0),Mi}var wg,Eg,Tg,Ag,Rg,Cg,Ig,Pg,Lg,Ng,Dg,Fg,Og,Ug,Bg,zg,kg,Hg,Gg,Vg,Wg,Xg,qg,Yg,Zg,Jg,Kg,$g,jg,Qg,e_,t_,n_,i_,s_,r_,o_,a_,l_,c_,h_,u_,d_,f_,p_,m_,g_,__,x_,y_,v_,M_,S_,b_,w_,E_,T_,A_,R_,C_,I_,P_,L_,N_,D_,F_,O_,U_,B_,z_,k_,H_,G_,V_,W_,X_,q_,Y_,Z_,J_,K_,$_,j_,Q_,ex,tx,nx,ix,sx,rx,ox,ax,lx,cx,hx,ux,dx,fx,px,mx,gx,_x,xx,yx,vx,Mx,Sx,bx,wx,Ex,Tx,Ax,Rx,Cx,Ix,Px,Lx,Nx,Dx,Fx,Ox,Ux,Bx,zx,kx,Hx,Gx,Vx,Wx,Xx,qx,Yx,Zx,Jx,Kx,$x,jx,Qx,ey,ty,ny,Mt,Be,Si,uc,iy,dp,Wo,Wf,cy,hy,fp,pp,uy,dy,fy,fc,wy,mp,gp,_p,xp,yp,vp,Zf,Jf,Kf,$f,jf,ou,au,lu,su,Ir,fv,pv,tp,xv,dc,wv,Tv,Rv,Iv,Lv,Fv,hu,uu,Vv,Yv,Zv,Jv,Kv,hp,Go,ru,tM,nM,du,fu,iM,Mp,oM,Mi,pc,pu=Un(()=>{iu();iu();wg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Eg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Tg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ag=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Rg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Cg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ig=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Pg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Lg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Ng=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Dg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Fg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Og=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Ug=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Bg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,zg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,kg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Hg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Gg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Vg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Wg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Xg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,qg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Yg=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Zg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Jg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Kg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,$g=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,jg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Qg="gl_FragColor = linearToOutputTexel( gl_FragColor );",e_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,t_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,n_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,i_=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,s_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,r_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,o_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,a_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,l_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,c_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,h_=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,u_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,d_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,f_=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,p_=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,m_=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,g_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,__=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,x_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,y_=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,v_=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,M_=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,S_=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,b_=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,w_=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,E_=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,T_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,A_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,R_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,C_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,I_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,P_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,L_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,N_=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,D_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,F_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,O_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,U_=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,B_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,z_=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,k_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,H_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,G_=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,V_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,W_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,X_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,q_=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Y_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Z_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,J_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,K_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,$_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,j_=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Q_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ex=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,tx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,nx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ix=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,sx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,rx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,ox=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,ax=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,lx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,cx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,hx=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,ux=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,dx=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,fx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,px=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,mx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,gx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,_x=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,xx=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,yx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,vx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Mx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Sx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,bx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,wx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ex=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tx=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ax=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Rx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Ix=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Px=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Lx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Nx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Dx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fx=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ox=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ux=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Bx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,kx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hx=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Gx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Wx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Xx=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,qx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Yx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Zx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jx=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$x=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,jx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Qx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ey=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ty=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ny=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Mt={alphahash_fragment:wg,alphahash_pars_fragment:Eg,alphamap_fragment:Tg,alphamap_pars_fragment:Ag,alphatest_fragment:Rg,alphatest_pars_fragment:Cg,aomap_fragment:Ig,aomap_pars_fragment:Pg,batching_pars_vertex:Lg,batching_vertex:Ng,begin_vertex:Dg,beginnormal_vertex:Fg,bsdfs:Og,iridescence_fragment:Ug,bumpmap_pars_fragment:Bg,clipping_planes_fragment:zg,clipping_planes_pars_fragment:kg,clipping_planes_pars_vertex:Hg,clipping_planes_vertex:Gg,color_fragment:Vg,color_pars_fragment:Wg,color_pars_vertex:Xg,color_vertex:qg,common:Yg,defaultnormal_vertex:Zg,displacementmap_pars_vertex:Jg,displacementmap_vertex:Kg,emissivemap_fragment:$g,emissivemap_pars_fragment:jg,colorspace_fragment:Qg,colorspace_pars_fragment:e_,envmap_fragment:t_,envmap_common_pars_fragment:n_,envmap_pars_fragment:i_,envmap_pars_vertex:s_,envmap_physical_pars_fragment:m_,envmap_vertex:r_,fog_vertex:o_,fog_pars_vertex:a_,fog_fragment:l_,fog_pars_fragment:c_,gradientmap_pars_fragment:h_,lightmap_pars_fragment:u_,lights_lambert_fragment:d_,lights_lambert_pars_fragment:f_,lights_pars_begin:p_,lights_toon_fragment:g_,lights_toon_pars_fragment:__,lights_phong_fragment:x_,lights_phong_pars_fragment:y_,lights_physical_fragment:v_,lights_physical_pars_fragment:M_,lights_fragment_begin:S_,lights_fragment_maps:b_,lights_fragment_end:w_,lightprobes_pars_fragment:E_,logdepthbuf_fragment:T_,logdepthbuf_pars_fragment:A_,logdepthbuf_pars_vertex:R_,logdepthbuf_vertex:C_,map_fragment:I_,map_pars_fragment:P_,map_particle_fragment:L_,map_particle_pars_fragment:N_,metalnessmap_fragment:D_,metalnessmap_pars_fragment:F_,morphinstance_vertex:O_,morphcolor_vertex:U_,morphnormal_vertex:B_,morphtarget_pars_vertex:z_,morphtarget_vertex:k_,normal_fragment_begin:H_,normal_fragment_maps:G_,normal_pars_fragment:V_,normal_pars_vertex:W_,normal_vertex:X_,normalmap_pars_fragment:q_,clearcoat_normal_fragment_begin:Y_,clearcoat_normal_fragment_maps:Z_,clearcoat_pars_fragment:J_,iridescence_pars_fragment:K_,opaque_fragment:$_,packing:j_,premultiplied_alpha_fragment:Q_,project_vertex:ex,dithering_fragment:tx,dithering_pars_fragment:nx,roughnessmap_fragment:ix,roughnessmap_pars_fragment:sx,shadowmap_pars_fragment:rx,shadowmap_pars_vertex:ox,shadowmap_vertex:ax,shadowmask_pars_fragment:lx,skinbase_vertex:cx,skinning_pars_vertex:hx,skinning_vertex:ux,skinnormal_vertex:dx,specularmap_fragment:fx,specularmap_pars_fragment:px,tonemapping_fragment:mx,tonemapping_pars_fragment:gx,transmission_fragment:_x,transmission_pars_fragment:xx,uv_pars_fragment:yx,uv_pars_vertex:vx,uv_vertex:Mx,worldpos_vertex:Sx,background_vert:bx,background_frag:wx,backgroundCube_vert:Ex,backgroundCube_frag:Tx,cube_vert:Ax,cube_frag:Rx,depth_vert:Cx,depth_frag:Ix,distance_vert:Px,distance_frag:Lx,equirect_vert:Nx,equirect_frag:Dx,linedashed_vert:Fx,linedashed_frag:Ox,meshbasic_vert:Ux,meshbasic_frag:Bx,meshlambert_vert:zx,meshlambert_frag:kx,meshmatcap_vert:Hx,meshmatcap_frag:Gx,meshnormal_vert:Vx,meshnormal_frag:Wx,meshphong_vert:Xx,meshphong_frag:qx,meshphysical_vert:Yx,meshphysical_frag:Zx,meshtoon_vert:Jx,meshtoon_frag:Kx,points_vert:$x,points_frag:jx,shadow_vert:Qx,shadow_frag:ey,sprite_vert:ty,sprite_frag:ny},Be={common:{diffuse:{value:new nt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ut},alphaMap:{value:null},alphaMapTransform:{value:new ut},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ut}},envmap:{envMap:{value:null},envMapRotation:{value:new ut},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ut}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ut}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ut},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ut},normalScale:{value:new Ve(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ut},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ut}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ut}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ut}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new nt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new nt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ut},alphaTest:{value:0},uvTransform:{value:new ut}},sprite:{diffuse:{value:new nt(16777215)},opacity:{value:1},center:{value:new Ve(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ut},alphaMap:{value:null},alphaMapTransform:{value:new ut},alphaTest:{value:0}}},Si={basic:{uniforms:Rn([Be.common,Be.specularmap,Be.envmap,Be.aomap,Be.lightmap,Be.fog]),vertexShader:Mt.meshbasic_vert,fragmentShader:Mt.meshbasic_frag},lambert:{uniforms:Rn([Be.common,Be.specularmap,Be.envmap,Be.aomap,Be.lightmap,Be.emissivemap,Be.bumpmap,Be.normalmap,Be.displacementmap,Be.fog,Be.lights,{emissive:{value:new nt(0)},envMapIntensity:{value:1}}]),vertexShader:Mt.meshlambert_vert,fragmentShader:Mt.meshlambert_frag},phong:{uniforms:Rn([Be.common,Be.specularmap,Be.envmap,Be.aomap,Be.lightmap,Be.emissivemap,Be.bumpmap,Be.normalmap,Be.displacementmap,Be.fog,Be.lights,{emissive:{value:new nt(0)},specular:{value:new nt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Mt.meshphong_vert,fragmentShader:Mt.meshphong_frag},standard:{uniforms:Rn([Be.common,Be.envmap,Be.aomap,Be.lightmap,Be.emissivemap,Be.bumpmap,Be.normalmap,Be.displacementmap,Be.roughnessmap,Be.metalnessmap,Be.fog,Be.lights,{emissive:{value:new nt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Mt.meshphysical_vert,fragmentShader:Mt.meshphysical_frag},toon:{uniforms:Rn([Be.common,Be.aomap,Be.lightmap,Be.emissivemap,Be.bumpmap,Be.normalmap,Be.displacementmap,Be.gradientmap,Be.fog,Be.lights,{emissive:{value:new nt(0)}}]),vertexShader:Mt.meshtoon_vert,fragmentShader:Mt.meshtoon_frag},matcap:{uniforms:Rn([Be.common,Be.bumpmap,Be.normalmap,Be.displacementmap,Be.fog,{matcap:{value:null}}]),vertexShader:Mt.meshmatcap_vert,fragmentShader:Mt.meshmatcap_frag},points:{uniforms:Rn([Be.points,Be.fog]),vertexShader:Mt.points_vert,fragmentShader:Mt.points_frag},dashed:{uniforms:Rn([Be.common,Be.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Mt.linedashed_vert,fragmentShader:Mt.linedashed_frag},depth:{uniforms:Rn([Be.common,Be.displacementmap]),vertexShader:Mt.depth_vert,fragmentShader:Mt.depth_frag},normal:{uniforms:Rn([Be.common,Be.bumpmap,Be.normalmap,Be.displacementmap,{opacity:{value:1}}]),vertexShader:Mt.meshnormal_vert,fragmentShader:Mt.meshnormal_frag},sprite:{uniforms:Rn([Be.sprite,Be.fog]),vertexShader:Mt.sprite_vert,fragmentShader:Mt.sprite_frag},background:{uniforms:{uvTransform:{value:new ut},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Mt.background_vert,fragmentShader:Mt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ut}},vertexShader:Mt.backgroundCube_vert,fragmentShader:Mt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Mt.cube_vert,fragmentShader:Mt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Mt.equirect_vert,fragmentShader:Mt.equirect_frag},distance:{uniforms:Rn([Be.common,Be.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Mt.distance_vert,fragmentShader:Mt.distance_frag},shadow:{uniforms:Rn([Be.lights,Be.fog,{color:{value:new nt(0)},opacity:{value:1}}]),vertexShader:Mt.shadow_vert,fragmentShader:Mt.shadow_frag}};Si.physical={uniforms:Rn([Si.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ut},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ut},clearcoatNormalScale:{value:new Ve(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ut},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ut},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ut},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ut},sheen:{value:0},sheenColor:{value:new nt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ut},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ut},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ut},transmissionSamplerSize:{value:new Ve},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ut},attenuationDistance:{value:0},attenuationColor:{value:new nt(0)},specularColor:{value:new nt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ut},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ut},anisotropyVector:{value:new Ve},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ut}}]),vertexShader:Mt.meshphysical_vert,fragmentShader:Mt.meshphysical_frag};uc={r:0,b:0,g:0},iy=new Lt,dp=new ut;dp.set(-1,0,0,0,1,0,0,0,1);Wo=class extends Hn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new fo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Ut(5,5,5),r=new jn({name:"CubemapFromEquirect",uniforms:ks(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Mn,blending:Os});r.uniforms.tEquirect.value=t;let o=new sn(s,r),a=t.minFilter;return t.minFilter===ki&&(t.minFilter=Ln),new wr(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}},Wf=256,cy=3,hy=20,fp=256,pp=16,uy=3,dy=new F,fy=new nt,fc=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new wr(1,10,null),this._boxMesh=new sn(new Ut(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:o=256,position:a=dy}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,y=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,y===null&&(e.background=l.getClearColor(fy));let m=new wr(i,s,h);return m.position.copy(a),m.update(l,e),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,e.background=y,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Yf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=qf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Wf,Ff(e))}_fromTexture(e,t){e.mapping===Bs||e.mapping===Ar?this._setSize(e.image.length===0?Wf:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=Xf(e,!1,!1),i=Math.log2(e)-cy;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Xf(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Bs||e.mapping===Ar?(this._cubemapMaterial===null&&(this._cubemapMaterial=Yf()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=qf()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=py(),this._integrationMaterial=my());let t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/pp);for(let o=0;o<=i;o++){let a=n.lodToRoughness(o,i);if(o>i-uy)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(fp*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=gy());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,i),s.envMap.value=e.texture,this._renderCube(r,0,i)}};wy={[Ah]:"LINEAR_TONE_MAPPING",[Rh]:"REINHARD_TONE_MAPPING",[Ch]:"CINEON_TONE_MAPPING",[Do]:"ACES_FILMIC_TONE_MAPPING",[Ph]:"AGX_TONE_MAPPING",[Lh]:"NEUTRAL_TONE_MAPPING",[Ih]:"CUSTOM_TONE_MAPPING"};mp=new Nn,gp=new Ui(1,1),_p=new mo(1),xp=new so,yp=new Ja,vp=new fo,Zf=[],Jf=[],Kf=new Float32Array(16),$f=new Float32Array(9),jf=new Float32Array(4);ou=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Xy(t.type)}},au=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=uv(t.type)}},lu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],i)}}},su=/(\w+)(\])?(\[|\.)?/g;Ir=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);dv(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&i.push(o)}return i}};fv=37297,pv=0;tp=new ut;xv={[Ah]:"Linear",[Rh]:"Reinhard",[Ch]:"Cineon",[Do]:"ACESFilmic",[Ph]:"AgX",[Lh]:"Neutral",[Ih]:"Custom"};dc=new F;wv=/^[ \t]*#include +<([\w\d./]+)>/gm;Tv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;Rv={[Fs]:"SHADOWMAP_TYPE_PCF",[Er]:"SHADOWMAP_TYPE_VSM"};Iv={[Ar]:"ENVMAP_MODE_REFRACTION"};Lv={[Th]:"ENVMAP_BLENDING_MULTIPLY",[yf]:"ENVMAP_BLENDING_MIX",[vf]:"ENVMAP_BLENDING_ADD"};Fv=0,hu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new uu(e),t.set(e,i)),i}},uu=class{constructor(e){this.id=Fv++,this.code=e,this.usedTimes=0}};Vv=0;Yv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Zv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Jv=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],Kv=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],hp=new Lt,Go=new F,ru=new F;tM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,nM=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,du=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new go(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new jn({vertexShader:tM,fragmentShader:nM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new sn(new To(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},fu=class extends xi{constructor(e,t){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null,y=typeof XRWebGLBinding<"u",m=new du,g={},v=t.getContextAttributes(),M=null,S=null,T=[],x=[],_=new Ve,E=null,C=null,I=new Pn;I.viewport=new Xt;let R=new Pn;R.viewport=new Xt;let P=[I,R],B=new bl,L=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let Ee=T[Q];return Ee===void 0&&(Ee=new yr,T[Q]=Ee),Ee.getTargetRaySpace()},this.getControllerGrip=function(Q){let Ee=T[Q];return Ee===void 0&&(Ee=new yr,T[Q]=Ee),Ee.getGripSpace()},this.getHand=function(Q){let Ee=T[Q];return Ee===void 0&&(Ee=new yr,T[Q]=Ee),Ee.getHandSpace()};function X(Q){let Ee=x.indexOf(Q.inputSource);if(Ee===-1)return;let ve=T[Ee];ve!==void 0&&(ve.update(Q.inputSource,Q.frame,c||o),ve.dispatchEvent({type:Q.type,data:Q.inputSource}))}function V(){s.removeEventListener("select",X),s.removeEventListener("selectstart",X),s.removeEventListener("selectend",X),s.removeEventListener("squeeze",X),s.removeEventListener("squeezestart",X),s.removeEventListener("squeezeend",X),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",ne);for(let Q=0;Q<T.length;Q++){let Ee=x[Q];Ee!==null&&(x[Q]=null,T[Q].disconnect(Ee))}L=null,G=null,m.reset();for(let Q in g)delete g[Q];if(e.setRenderTarget(M),f=null,d=null,u=null,s=null,S=null,Ue.stop(),i.isPresenting=!1,e.setPixelRatio(E),e.setSize(_.width,_.height,!1),C!==null){let Q=C.camera;Q.fov=C.fov,Q.zoom=C.zoom,Q.updateProjectionMatrix(),C=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){r=Q,i.isPresenting===!0&&it("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){a=Q,i.isPresenting===!0&&it("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Q){c=Q},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Q){if(s=Q,s!==null){if(M=e.getRenderTarget(),s.addEventListener("select",X),s.addEventListener("selectstart",X),s.addEventListener("selectend",X),s.addEventListener("squeeze",X),s.addEventListener("squeezestart",X),s.addEventListener("squeezeend",X),s.addEventListener("end",V),s.addEventListener("inputsourceschange",ne),v.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(_),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let ve=null,U=null,Y=null;v.depth&&(Y=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ve=v.stencil?Hi:Oi,U=v.stencil?zs:di);let ee={colorFormat:t.RGBA8,depthFormat:Y,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(ee),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),S=new Hn(d.textureWidth,d.textureHeight,{format:mi,type:Fn,depthTexture:new Ui(d.textureWidth,d.textureHeight,U,void 0,void 0,void 0,void 0,void 0,void 0,ve),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let ve={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,ve),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),S=new Hn(f.framebufferWidth,f.framebufferHeight,{format:mi,type:Fn,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Ue.setContext(s),Ue.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function ne(Q){for(let Ee=0;Ee<Q.removed.length;Ee++){let ve=Q.removed[Ee],U=x.indexOf(ve);U>=0&&(x[U]=null,T[U].disconnect(ve))}for(let Ee=0;Ee<Q.added.length;Ee++){let ve=Q.added[Ee],U=x.indexOf(ve);if(U===-1){for(let ee=0;ee<T.length;ee++)if(ee>=x.length){x.push(ve),U=ee;break}else if(x[ee]===null){x[ee]=ve,U=ee;break}if(U===-1)break}let Y=T[U];Y&&Y.connect(ve)}}function W(Q,Ee){Ee===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(Ee.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(s===null)return;let Ee=Q.near,ve=Q.far;m.texture!==null&&(m.depthNear>0&&(Ee=m.depthNear),m.depthFar>0&&(ve=m.depthFar)),B.near=R.near=I.near=Ee,B.far=R.far=I.far=ve,(L!==B.near||G!==B.far)&&(s.updateRenderState({depthNear:B.near,depthFar:B.far}),L=B.near,G=B.far),B.layers.mask=Q.layers.mask|6,I.layers.mask=B.layers.mask&-5,R.layers.mask=B.layers.mask&-3;let U=Q.parent,Y=B.cameras;W(B,U);for(let ee=0;ee<Y.length;ee++)W(Y[ee],U);B.projectionMatrix.copy(I.projectionMatrix),B.projectionMatrixInverse.copy(I.projectionMatrixInverse),C===null&&Q.isPerspectiveCamera&&(C={camera:Q,fov:Q.fov,zoom:Q.zoom}),j(Q,B,U)};function j(Q,Ee,ve){ve===null?Q.matrix.copy(Ee.matrixWorld):(Q.matrix.copy(ve.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(Ee.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(Ee.projectionMatrix),Q.projectionMatrixInverse.copy(Ee.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=qa*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return B},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Q){l=Q,d!==null&&(d.fixedFoveation=Q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(B)},this.getCameraTexture=function(Q){return g[Q]};let te=null;function Ie(Q,Ee){if(h=Ee.getViewerPose(c||o),p=Ee,h!==null){let ve=h.views;f!==null&&(e.setRenderTargetFramebuffer(S,f.framebuffer),e.setRenderTarget(S));let U=!1;ve.length!==B.cameras.length&&(B.cameras.length=0,U=!0);for(let K=0;K<ve.length;K++){let le=ve[K],xe=null;if(f!==null)xe=f.getViewport(le);else{let Le=u.getViewSubImage(d,le);xe=Le.viewport,K===0&&(e.setRenderTargetTextures(S,Le.colorTexture,Le.depthStencilTexture),e.setRenderTarget(S))}let ge=P[K];ge===void 0&&(ge=new Pn,ge.layers.enable(K),ge.viewport=new Xt,P[K]=ge),ge.matrix.fromArray(le.transform.matrix),ge.matrix.decompose(ge.position,ge.quaternion,ge.scale),ge.projectionMatrix.fromArray(le.projectionMatrix),ge.projectionMatrixInverse.copy(ge.projectionMatrix).invert(),ge.viewport.set(xe.x,xe.y,xe.width,xe.height),K===0&&(B.matrix.copy(ge.matrix),B.matrix.decompose(B.position,B.quaternion,B.scale)),U===!0&&B.cameras.push(ge)}let Y=s.enabledFeatures;if(Y&&Y.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){u=i.getBinding();let K=u.getDepthInformation(ve[0]);K&&K.isValid&&K.texture&&m.init(K,s.renderState)}if(Y&&Y.includes("camera-access")&&y){e.state.unbindTexture(),u=i.getBinding();for(let K=0;K<ve.length;K++){let le=ve[K].camera;if(le){let xe=g[le];xe||(xe=new go,g[le]=xe);let ge=u.getCameraImage(le);xe.sourceTexture=ge}}}}for(let ve=0;ve<T.length;ve++){let U=x[ve],Y=T[ve];U!==null&&Y!==void 0&&Y.update(U,Ee,c||o)}te&&te(Q,Ee),Ee.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:Ee}),p=null}let Ue=new up;Ue.setAnimationLoop(Ie),this.setAnimationLoop=function(Q){te=Q},this.dispose=function(){}}},iM=new Lt,Mp=new ut;Mp.set(-1,0,0,0,1,0,0,0,1);oM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Mi=null;pc=class{constructor(e={}){let{canvas:t=Pf(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Fn}=e;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;let y=f,m=new Set([Nl,Ll,Pl]),g=new Set([Fn,di,Rr,zs,Cl,Il]),v=new Uint32Array(4),M=new Int32Array(4),S={textures:[],min:[],max:[],resolution:[]},T=null,x=null,_=[],E=[],C=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=vi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let I=this,R=!1,P=null,B=null,L=null,G=null;this._outputColorSpace=An;let X=0,V=0,ne=null,W=-1,j=null,te=new Xt,Ie=new Xt,Ue=null,Q=new nt(0),Ee=0,ve=t.width,U=t.height,Y=1,ee=null,Z=null,K=new Xt(0,0,ve,U),le=new Xt(0,0,ve,U),xe=!1,ge=new hs,Le=new $a,we=!1,We=!1,Se=new Lt,_e=new F,Ye=new Xt,Ke={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},st=!1;function ft(){return ne===null?Y:1}let D=i;function pt(w,O){return t.getContext(w,O)}let tt,rt,fe,bt,k,qe,A,b,z,ce,oe,Te,ue,se,re,Me,N,ae,J,de,pe,Ae,ke;try{let w={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",$e,!1),t.addEventListener("webglcontextrestored",ht,!1),t.addEventListener("webglcontextcreationerror",Ne,!1),D===null){let O="webgl2";if(D=pt(O,w),D===null)throw pt(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Qe()}catch(w){throw t.removeEventListener("webglcontextlost",$e,!1),t.removeEventListener("webglcontextrestored",ht,!1),t.removeEventListener("webglcontextcreationerror",Ne,!1),ct("WebGLRenderer: "+w.message),w}function Qe(){tt=new xy(D),tt.init(),pe=new eM(D,tt),rt=new ay(D,tt,e,pe),fe=new jv(D,tt),rt.reversedDepthBuffer&&d&&fe.buffers.depth.setReversed(!0),B=D.createFramebuffer(),L=D.createFramebuffer(),G=D.createFramebuffer(),bt=new My(D),k=new Bv,qe=new Qv(D,tt,fe,k,rt,pe,bt),A=new _y(I),b=new bg(D),Ae=new ry(D,b),z=new yy(D,b,bt,Ae),ce=new by(D,z,b,Ae,bt),ae=new Sy(D,rt,qe),re=new ly(k),oe=new Uv(I,A,tt,rt,Ae,re),Te=new sM(I,k),ue=new kv,se=new qv(tt),N=new sy(I,A,fe,ce,p,l),Me=new $v(I,ce,rt),ke=new rM(D,bt,rt,fe),J=new oy(D,tt,bt),de=new vy(D,tt,bt),bt.programs=oe.programs,I.capabilities=rt,I.extensions=tt,I.properties=k,I.renderLists=ue,I.shadowMap=Me,I.state=fe,I.info=bt}y!==Fn&&(C=new Ey(y,t.width,t.height,a,s,r));let he=new fu(I,D);this.xr=he,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let w=tt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=tt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(w){w!==void 0&&(Y=w,this.setSize(ve,U,!1))},this.getSize=function(w){return w.set(ve,U)},this.setSize=function(w,O,$=!0){if(he.isPresenting){it("WebGLRenderer: Can't change size while VR device is presenting.");return}ve=w,U=O,t.width=Math.floor(w*Y),t.height=Math.floor(O*Y),$===!0&&(t.style.width=w+"px",t.style.height=O+"px"),C!==null&&C.setSize(t.width,t.height),this.setViewport(0,0,w,O)},this.getDrawingBufferSize=function(w){return w.set(ve*Y,U*Y).floor()},this.setDrawingBufferSize=function(w,O,$){ve=w,U=O,Y=$,t.width=Math.floor(w*$),t.height=Math.floor(O*$),this.setViewport(0,0,w,O)},this.setEffects=function(w){if(y===Fn){ct("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let O=0;O<w.length;O++)if(w[O].isOutputPass===!0){it("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(te)},this.getViewport=function(w){return w.copy(K)},this.setViewport=function(w,O,$,H){w.isVector4?K.set(w.x,w.y,w.z,w.w):K.set(w,O,$,H),fe.viewport(te.copy(K).multiplyScalar(ft()).round())},this.getScissor=function(w){return w.copy(le)},this.setScissor=function(w,O,$,H){w.isVector4?le.set(w.x,w.y,w.z,w.w):le.set(w,O,$,H),fe.scissor(Ie.copy(le).multiplyScalar(ft()).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(w){fe.setScissorTest(xe=w)},this.setOpaqueSort=function(w){ee=w},this.setTransparentSort=function(w){Z=w},this.getClearColor=function(w){return w.copy(N.getClearColor())},this.setClearColor=function(){N.setClearColor(...arguments)},this.getClearAlpha=function(){return N.getClearAlpha()},this.setClearAlpha=function(){N.setClearAlpha(...arguments)},this.clear=function(w=!0,O=!0,$=!0){let H=0;if(w){let q=!1;if(ne!==null){let Ce=ne.texture.format;q=m.has(Ce)}if(q){let Ce=ne.texture.type,ze=g.has(Ce),Re=N.getClearColor(),De=N.getClearAlpha(),Xe=Re.r,ot=Re.g,_t=Re.b;ze?(v[0]=Xe,v[1]=ot,v[2]=_t,v[3]=De,D.clearBufferuiv(D.COLOR,0,v)):(M[0]=Xe,M[1]=ot,M[2]=_t,M[3]=De,D.clearBufferiv(D.COLOR,0,M))}else H|=D.COLOR_BUFFER_BIT}O&&(H|=D.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(H|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&D.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),P=w},this.dispose=function(){t.removeEventListener("webglcontextlost",$e,!1),t.removeEventListener("webglcontextrestored",ht,!1),t.removeEventListener("webglcontextcreationerror",Ne,!1),N.dispose(),ue.dispose(),se.dispose(),qe.dispose(),k.dispose(),A.dispose(),ce.dispose(),z.dispose(),Ae.dispose(),ke.dispose(),oe.dispose(),he.dispose(),he.removeEventListener("sessionstart",Zn),he.removeEventListener("sessionend",ws),yn.stop()};function $e(w){w.preventDefault(),Xh("WebGLRenderer: Context Lost."),R=!0}function ht(){Xh("WebGLRenderer: Context Restored."),R=!1;let w=bt.autoReset,O=Me.enabled,$=Me.autoUpdate,H=Me.needsUpdate,q=Me.type;Qe(),bt.autoReset=w,Me.enabled=O,Me.autoUpdate=$,Me.needsUpdate=H,Me.type=q}function Ne(w){ct("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function St(w){let O=w.target;O.removeEventListener("dispose",St),zt(O)}function zt(w){Sn(w),k.remove(w)}function Sn(w){let O=k.get(w).programs;O!==void 0&&(O.forEach(function($){oe.releaseProgram($)}),w.isShaderMaterial&&oe.releaseShaderCache(w))}this.renderBufferDirect=function(w,O,$,H,q,Ce){O===null&&(O=Ke);let ze=q.isMesh&&q.matrixWorld.determinantAffine()<0,Re=kr(w,O,$,H,q);fe.setMaterial(H,ze);let De=$.index,Xe=1;if(H.wireframe===!0){if(De=z.getWireframeAttribute($),De===void 0)return;Xe=2}let ot=$.drawRange,_t=$.attributes.position,He=ot.start*Xe,mt=(ot.start+ot.count)*Xe;Ce!==null&&(He=Math.max(He,Ce.start*Xe),mt=Math.min(mt,(Ce.start+Ce.count)*Xe)),De!==null?(He=Math.max(He,0),mt=Math.min(mt,De.count)):_t!=null&&(He=Math.max(He,0),mt=Math.min(mt,_t.count));let me=mt-He;if(me<0||me===1/0)return;Ae.setup(q,H,Re,$,De);let Ge,Ze=J;if(De!==null&&(Ge=b.get(De),Ze=de,Ze.setIndex(Ge)),q.isMesh)H.wireframe===!0?(fe.setLineWidth(H.wireframeLinewidth*ft()),Ze.setMode(D.LINES)):Ze.setMode(D.TRIANGLES);else if(q.isLine){let wt=H.linewidth;wt===void 0&&(wt=1),fe.setLineWidth(wt*ft()),q.isLineSegments?Ze.setMode(D.LINES):q.isLineLoop?Ze.setMode(D.LINE_LOOP):Ze.setMode(D.LINE_STRIP)}else q.isPoints?Ze.setMode(D.POINTS):q.isSprite&&Ze.setMode(D.TRIANGLES);if(q.isBatchedMesh)if(tt.get("WEBGL_multi_draw"))Ze.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let wt=q._multiDrawStarts,Oe=q._multiDrawCounts,Zt=q._multiDrawCount,gt=De?b.get(De).bytesPerElement:1,si=k.get(H).currentProgram.getUniforms();for(let en=0;en<Zt;en++)si.setValue(D,"_gl_DrawID",en),Ze.render(wt[en]/gt,Oe[en])}else if(q.isInstancedMesh)Ze.renderInstances(He,me,q.count);else if($.isInstancedBufferGeometry){let wt=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Oe=Math.min($.instanceCount,wt);Ze.renderInstances(He,me,Oe)}else Ze.render(He,me)};function $s(w,O,$,H){P!==null&&w.isNodeMaterial&&P.setObject(H,w),we===!0&&re.setState(w,$,!1),w.transparent===!0&&w.side===Kt&&w.forceSinglePass===!1?(w.side=Mn,w.needsUpdate=!0,bn(w,O,H),w.side=ms,w.needsUpdate=!0,bn(w,O,H),w.side=Kt):bn(w,O,H)}this.compile=function(w,O,$=null){$===null&&($=w),P!==null&&P.renderStart(w,O,$),x=se.get($),x.init(O),E.push(x),$.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(x.pushLight(q),q.castShadow&&x.pushShadow(q))}),w!==$&&w.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(x.pushLight(q),q.castShadow&&x.pushShadow(q))}),x.setupLights(),P!==null&&P.updateLights(x.state.lightsArray),We=this.localClippingEnabled,we=re.init(this.clippingPlanes,We),we===!0&&re.setGlobalState(this.clippingPlanes,O),P!==null&&Me.render(x.state.shadowsArray,$,O);let H=new Set;return w.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let Ce=q.material;if(Ce)if(Array.isArray(Ce))for(let ze=0;ze<Ce.length;ze++){let Re=Ce[ze];$s(Re,$,O,q),H.add(Re)}else $s(Ce,$,O,q),H.add(Ce)}),x=E.pop(),P!==null&&P.renderEnd(),H},this.compileAsync=function(w,O,$=null){let H=this.compile(w,O,$);return new Promise(q=>{function Ce(){if(H.forEach(function(ze){let De=k.get(ze).currentProgram;(De===void 0||De.isReady())&&H.delete(ze)}),H.size===0){q(w);return}setTimeout(Ce,10)}tt.get("KHR_parallel_shader_compile")!==null?Ce():setTimeout(Ce,10)})};let Ti=null;function bs(w){Ti&&Ti(w)}function Zn(){yn.stop()}function ws(){yn.start()}let yn=new up;yn.setAnimationLoop(bs),typeof self<"u"&&yn.setContext(self),this.setAnimationLoop=function(w){Ti=w,he.setAnimationLoop(w),w===null?yn.stop():yn.start()},he.addEventListener("sessionstart",Zn),he.addEventListener("sessionend",ws),this.render=function(w,O){if(O!==void 0&&O.isCamera!==!0){ct("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;P!==null&&P.renderStart(w,O);let $=he.enabled===!0&&he.isPresenting===!0,H=C!==null&&(ne===null||$)&&C.begin(I,ne);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),he.enabled===!0&&he.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(he.cameraAutoUpdate===!0&&he.updateCamera(O),O=he.getCamera()),w.isScene===!0&&w.onBeforeRender(I,w,O,ne),x=se.get(w,E.length),x.init(O),x.state.textureUnits=qe.getTextureUnits(),E.push(x),Se.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?Le.setFromArrayCamera(O):ge.setFromProjectionMatrix(Se,Kn,O.reversedDepth),We=this.localClippingEnabled,we=re.init(this.clippingPlanes,We),T=ue.get(w,_.length),T.init(),_.push(T),this.info.render.frame++,he.enabled===!0&&he.isPresenting===!0){let ze=I.xr.getDepthSensingMesh();ze!==null&&ti(ze,O,-1/0,I.sortObjects)}ti(w,O,0,I.sortObjects),T.finish(),P!==null&&P.updateLights(x.state.lightsArray),I.sortObjects===!0&&T.sort(ee,Z),st=he.enabled===!1||he.isPresenting===!1||he.hasDepthSensing()===!1,st&&N.addToRenderList(T,w),this.info.autoReset===!0&&this.info.reset(),we===!0&&re.beginShadows();let q=x.state.shadowsArray;if(Me.render(q,w,O),we===!0&&re.endShadows(),(H&&C.hasRenderPass())===!1){let ze=T.opaque,Re=T.transmissive;if(x.setupLights(),O.isArrayCamera){let De=O.cameras;if(Re.length>0)for(let Xe=0,ot=De.length;Xe<ot;Xe++){let _t=De[Xe];Ki(ze,Re,w,_t)}st&&N.render(w);for(let Xe=0,ot=De.length;Xe<ot;Xe++){let _t=De[Xe];js(T,w,_t,_t.viewport)}}else Re.length>0&&Ki(ze,Re,w,O),st&&N.render(w),js(T,w,O)}ne!==null&&V===0&&(qe.updateMultisampleRenderTarget(ne),qe.updateRenderTargetMipmap(ne)),H&&C.end(I),w.isScene===!0&&w.onAfterRender(I,w,O),Ae.resetDefaultState(),W=-1,j=null,E.pop(),E.length>0?(x=E[E.length-1],qe.setTextureUnits(x.state.textureUnits),we===!0&&re.setGlobalState(I.clippingPlanes,x.state.camera)):x=null,_.pop(),_.length>0?T=_[_.length-1]:T=null,P!==null&&P.renderEnd()};function ti(w,O,$,H){if(w.visible===!1)return;if(w.layers.test(O.layers)){if(w.isGroup)$=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(O);else if(w.isLight)x.pushLight(w),w.castShadow&&x.pushShadow(w);else if(w.isSprite){let ze=O.isArrayCamera?Le:ge;if(!w.frustumCulled||w.intersectsFrustum(ze)){H&&Ye.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Se);let Re=ce.update(w),De=w.material;De.visible&&T.push(w,Re,De,$,Ye.z,null,O)}}else if(w.isMesh||w.isLine||w.isPoints){let ze=O.isArrayCamera?Le:ge;if(!w.frustumCulled||w.intersectsFrustum(ze)){let Re=ce.update(w),De=w.material;if(H&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Ye.copy(w.boundingSphere.center)):(Re.boundingSphere===null&&Re.computeBoundingSphere(),Ye.copy(Re.boundingSphere.center)),Ye.applyMatrix4(w.matrixWorld).applyMatrix4(Se)),Array.isArray(De)){let Xe=Re.groups;for(let ot=0,_t=Xe.length;ot<_t;ot++){let He=Xe[ot],mt=De[He.materialIndex];mt&&mt.visible&&T.push(w,Re,mt,$,Ye.z,He,O)}}else De.visible&&T.push(w,Re,De,$,Ye.z,null,O)}}}let Ce=w.children;for(let ze=0,Re=Ce.length;ze<Re;ze++)ti(Ce[ze],O,$,H)}function js(w,O,$,H){let{opaque:q,transmissive:Ce,transparent:ze}=w;x.setupLightsView($),we===!0&&re.setGlobalState(I.clippingPlanes,$),H&&fe.viewport(te.copy(H)),q.length>0&&$i(q,O,$),Ce.length>0&&$i(Ce,O,$),ze.length>0&&$i(ze,O,$),fe.buffers.depth.setTest(!0),fe.buffers.depth.setMask(!0),fe.buffers.color.setMask(!0),fe.setPolygonOffset(!1)}function Ki(w,O,$,H){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[H.id]===void 0){let He=tt.has("EXT_color_buffer_half_float")||tt.has("EXT_color_buffer_float");x.state.transmissionRenderTarget[H.id]=new Hn(1,1,{generateMipmaps:!0,type:He?pi:Fn,minFilter:ki,samples:Math.max(4,rt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Tt.workingColorSpace})}let Ce=x.state.transmissionRenderTarget[H.id],ze=H.viewport||te;Ce.setSize(ze.z*I.transmissionResolutionScale,ze.w*I.transmissionResolutionScale);let Re=I.getRenderTarget(),De=I.getActiveCubeFace(),Xe=I.getActiveMipmapLevel();I.setRenderTarget(Ce),I.getClearColor(Q),Ee=I.getClearAlpha(),Ee<1&&I.setClearColor(16777215,.5),I.clear(),st&&N.render($);let ot=I.toneMapping;I.toneMapping=vi;let _t=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),x.setupLightsView(H),we===!0&&re.setGlobalState(I.clippingPlanes,H),$i(w,$,H),qe.updateMultisampleRenderTarget(Ce),qe.updateRenderTargetMipmap(Ce),tt.has("WEBGL_multisampled_render_to_texture")===!1){let He=!1;for(let mt=0,me=O.length;mt<me;mt++){let Ge=O[mt],{object:Ze,geometry:wt,material:Oe,group:Zt}=Ge;if(Oe.side===Kt&&Ze.layers.test(H.layers)){let gt=Oe.side;Oe.side=Mn,Oe.needsUpdate=!0,Es(Ze,$,H,wt,Oe,Zt),Oe.side=gt,Oe.needsUpdate=!0,He=!0}}He===!0&&(qe.updateMultisampleRenderTarget(Ce),qe.updateRenderTargetMipmap(Ce))}I.setRenderTarget(Re,De,Xe),I.setClearColor(Q,Ee),_t!==void 0&&(H.viewport=_t),I.toneMapping=ot}function $i(w,O,$){let H=O.isScene===!0?O.overrideMaterial:null;for(let q=0,Ce=w.length;q<Ce;q++){let ze=w[q],{object:Re,geometry:De,group:Xe}=ze,ot=ze.material;ot.allowOverride===!0&&H!==null&&(ot=H),Re.layers.test($.layers)&&Es(Re,O,$,De,ot,Xe)}}function Es(w,O,$,H,q,Ce){P!==null&&q.isNodeMaterial&&P.setObject(w,q),w.onBeforeRender(I,O,$,H,q,Ce),w.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),q.onBeforeRender(I,O,$,H,w,Ce),q.transparent===!0&&q.side===Kt&&q.forceSinglePass===!1?(q.side=Mn,q.needsUpdate=!0,I.renderBufferDirect($,O,H,q,w,Ce),q.side=ms,q.needsUpdate=!0,I.renderBufferDirect($,O,H,q,w,Ce),q.side=Kt):I.renderBufferDirect($,O,H,q,w,Ce),w.onAfterRender(I,O,$,H,q,Ce)}function Ai(w){let O=0;for(let $ of w)$.texture!==null&&O++;return O}function bn(w,O,$){O.isScene!==!0&&(O=Ke);let H=k.get(w),q=x.state.lights,Ce=x.state.shadowsArray,ze=q.state.version,Re=oe.getParameters(w,q.state,Ce,O,$,x.state.lightProbeGridArray),De=oe.getProgramCacheKey(Re),Xe=H.programs;H.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?O.environment:null,H.fog=O.fog;let ot=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;H.envMap=A.get(w.envMap||H.environment,ot),H.envMapRotation=H.environment!==null&&w.envMap===null?O.environmentRotation:w.envMapRotation,Xe===void 0&&(w.addEventListener("dispose",St),Xe=new Map,H.programs=Xe,H.programVariants=new Map);let _t=Xe.get(De);if(_t!==void 0){if(H.currentProgram===_t&&H.lightsStateVersion===ze)return Qs(w,Re),_t}else Re.uniforms=oe.getUniforms(w),P!==null&&w.isNodeMaterial&&P.build(w,$,Re),w.onBeforeCompile(Re,I),_t=oe.acquireProgram(Re,De),Xe.set(De,_t),H.uniforms=Re.uniforms;let He=H.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(He.clippingPlanes=re.uniform),Qs(w,Re),H.needsLights=ii(w),H.lightsStateVersion=ze,H.needsLights&&(He.ambientLightColor.value=q.state.ambient,He.lightProbe.value=q.state.probe,He.sunLights.value=q.state.sun,He.sunLightShadows.value=q.state.sunShadow,He.directionalLights.value=q.state.directional,He.directionalLightShadows.value=q.state.directionalShadow,He.spotLights.value=q.state.spot,He.spotLightShadows.value=q.state.spotShadow,He.rectAreaLights.value=q.state.rectArea,He.ltc_1.value=q.state.rectAreaLTC1,He.ltc_2.value=q.state.rectAreaLTC2,He.pointLights.value=q.state.point,He.pointLightShadows.value=q.state.pointShadow,He.hemisphereLights.value=q.state.hemi,He.sunShadowMatrix.value=q.state.sunShadowMatrix,He.sunShadowCascade.value=q.state.sunShadowCascade,He.directionalShadowMatrix.value=q.state.directionalShadowMatrix,He.spotLightMatrix.value=q.state.spotLightMatrix,He.spotLightMap.value=q.state.spotLightMap,He.pointShadowMatrix.value=q.state.pointShadowMatrix),H.numLightProbeGrids=Ai(x.state.lightProbeGridArray),H.currentProgram=_t,H.uniformsList=null,_t}function ni(w,O,$,H,q){let Ce=k.get(w),ze=Ce.currentProgram.id+","+H+","+q,Re=Ce.programVariants.get(ze);return Re===void 0?(Re=bn(w,O,$),Ce.programVariants.set(ze,Re)):(Ce.currentProgram=Re,Ce.uniformsList=null,Ce.outputColorSpace=H,Ce.toneMapping=q),Re}function Ts(w){if(w.uniformsList===null){let O=w.currentProgram.getUniforms();w.uniformsList=Ir.seqWithValue(O.seq,w.uniforms)}return w.uniformsList}function Qs(w,O){let $=k.get(w);$.outputColorSpace=O.outputColorSpace,$.batching=O.batching,$.batchingColor=O.batchingColor,$.instancing=O.instancing,$.instancingColor=O.instancingColor,$.instancingMorph=O.instancingMorph,$.skinning=O.skinning,$.morphTargets=O.morphTargets,$.morphNormals=O.morphNormals,$.morphColors=O.morphColors,$.morphTargetsCount=O.morphTargetsCount,$.numClippingPlanes=O.numClippingPlanes,$.numIntersection=O.numClipIntersection,$.vertexAlphas=O.vertexAlphas,$.vertexTangents=O.vertexTangents,$.toneMapping=O.toneMapping}function kr(w,O,$,H,q){O.isScene!==!0&&(O=Ke),qe.resetTextureUnits();let Ce=O.fog,ze=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?O.environment:null,Re=ne===null?I.outputColorSpace:ne.isXRRenderTarget===!0?ne.texture.colorSpace:Tt.workingColorSpace,De=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Xe=A.get(H.envMap||ze,De),ot=H.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,_t=!!$.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),He=!!$.morphAttributes.position,mt=!!$.morphAttributes.normal,me=!!$.morphAttributes.color,Ge=vi;H.toneMapped&&(ne===null||ne.isXRRenderTarget===!0)&&(Ge=I.toneMapping);let Ze=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,wt=Ze!==void 0?Ze.length:0,Oe=k.get(H),Zt=x.state.lights;if(we===!0&&(We===!0||w!==j)){let Ft=w===j&&H.id===W;re.setState(H,w,Ft)}let gt=!1,si=!1;H.version===Oe.__version?Oe.needsLights&&Oe.lightsStateVersion!==Zt.state.version||q.isBatchedMesh&&Oe.batching===!1||!q.isBatchedMesh&&Oe.batching===!0||q.isBatchedMesh&&Oe.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Oe.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Oe.instancing===!1||!q.isInstancedMesh&&Oe.instancing===!0||q.isSkinnedMesh&&Oe.skinning===!1||!q.isSkinnedMesh&&Oe.skinning===!0||q.isInstancedMesh&&Oe.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Oe.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Oe.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Oe.instancingMorph===!1&&q.morphTexture!==null||Oe.envMap!==Xe||H.fog===!0&&Oe.fog!==Ce||Oe.numClippingPlanes!==void 0&&(Oe.numClippingPlanes!==re.numPlanes||Oe.numIntersection!==re.numIntersection)||Oe.vertexAlphas!==ot||Oe.vertexTangents!==_t||Oe.morphTargets!==He||Oe.morphNormals!==mt||Oe.morphColors!==me||Oe.morphTargetsCount!==wt||Oe.numLightProbeGrids!==Ai(x.state.lightProbeGridArray)?gt=!0:(Oe.outputColorSpace!==Re||Oe.toneMapping!==Ge)&&(si=!0):(gt=!0,Oe.__version=H.version);let en=Oe.currentProgram;(gt===!0||si===!0)&&(en=si===!0?ni(H,O,q,Re,Ge):bn(H,O,q),P&&H.isNodeMaterial&&P.onUpdateProgram(H,en,Oe));let ji=!1,Dt=!1,Jt=!1,xt=en.getUniforms(),Pt=Oe.uniforms;if(fe.useProgram(en.program)&&(ji=!0,Dt=!0,Jt=!0),H.id!==W&&(W=H.id,Dt=!0),ji||j!==w){fe.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),xt.setValue(D,"projectionMatrix",w.projectionMatrix),xt.setValue(D,"viewMatrix",w.matrixWorldInverse);let Wt=xt.map.cameraPosition;Wt!==void 0&&Wt.setValue(D,_e.setFromMatrixPosition(w.matrixWorld)),rt.logarithmicDepthBuffer&&xt.setValue(D,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&xt.setValue(D,"isOrthographic",w.isOrthographicCamera===!0),j!==w&&(j=w,Dt=!0,Jt=!0)}if(Oe.needsLights&&(Zt.state.sunShadowMap.length>0&&xt.setValue(D,"sunShadowMap",Zt.state.sunShadowMap,qe),Zt.state.directionalShadowMap.length>0&&xt.setValue(D,"directionalShadowMap",Zt.state.directionalShadowMap,qe),Zt.state.spotShadowMap.length>0&&xt.setValue(D,"spotShadowMap",Zt.state.spotShadowMap,qe),Zt.state.pointShadowMap.length>0&&xt.setValue(D,"pointShadowMap",Zt.state.pointShadowMap,qe)),q.isSkinnedMesh){xt.setOptional(D,q,"bindMatrix"),xt.setOptional(D,q,"bindMatrixInverse");let Ft=q.skeleton;Ft&&(Ft.boneTexture===null&&Ft.computeBoneTexture(),xt.setValue(D,"boneTexture",Ft.boneTexture,qe))}q.isBatchedMesh&&(xt.setOptional(D,q,"batchingTexture"),xt.setValue(D,"batchingTexture",q._matricesTexture,qe),xt.setOptional(D,q,"batchingIdTexture"),xt.setValue(D,"batchingIdTexture",q._indirectTexture,qe),xt.setOptional(D,q,"batchingColorTexture"),q._colorsTexture!==null&&xt.setValue(D,"batchingColorTexture",q._colorsTexture,qe));let tn=$.morphAttributes;if((tn.position!==void 0||tn.normal!==void 0||tn.color!==void 0)&&ae.update(q,$,en),(Dt||Oe.receiveShadow!==q.receiveShadow)&&(Oe.receiveShadow=q.receiveShadow,xt.setValue(D,"receiveShadow",q.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&O.environment!==null&&(Pt.envMapIntensity.value=O.environmentIntensity),Pt.dfgLUT!==void 0&&(Pt.dfgLUT.value=aM()),Dt){if(xt.setValue(D,"toneMappingExposure",I.toneMappingExposure),Oe.needsLights&&vt(Pt,Jt),Ce&&H.fog===!0&&Te.refreshFogUniforms(Pt,Ce),Te.refreshMaterialUniforms(Pt,H,Y,U,x.state.transmissionRenderTarget[w.id]),Oe.needsLights&&Oe.numLightProbeGrids>0){let Ft=S,Wt=0;for(let Cn of x.state.lightProbeGridArray)Cn.texture!==null&&(Ft.textures[Wt]=Cn.texture,Ft.min[Wt]=Cn.boundingBox.min,Ft.max[Wt]=Cn.boundingBox.max,Ft.resolution[Wt]=Cn.resolution,Wt++);for(let Cn in Ft)Ft[Cn].length=Wt;Pt.probesSH.value=Ft.textures,Pt.probesMin.value=Ft.min,Pt.probesMax.value=Ft.max,Pt.probesResolution.value=Ft.resolution}Ir.upload(D,Ts(Oe),Pt,qe)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(Ir.upload(D,Ts(Oe),Pt,qe),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&xt.setValue(D,"center",q.center),xt.setValue(D,"modelViewMatrix",q.modelViewMatrix),xt.setValue(D,"normalMatrix",q.normalMatrix),xt.setValue(D,"modelMatrix",q.matrixWorld),H.uniformsGroups!==void 0){let Ft=H.uniformsGroups;for(let Wt=0,Cn=Ft.length;Wt<Cn;Wt++){let Ci=Ft[Wt];ke.update(Ci,en),ke.bind(Ci,en)}}return en}function vt(w,O){w.ambientLightColor.needsUpdate=O,w.lightProbe.needsUpdate=O,w.sunLights.needsUpdate=O,w.sunLightShadows.needsUpdate=O,w.directionalLights.needsUpdate=O,w.directionalLightShadows.needsUpdate=O,w.pointLights.needsUpdate=O,w.pointLightShadows.needsUpdate=O,w.spotLights.needsUpdate=O,w.spotLightShadows.needsUpdate=O,w.rectAreaLights.needsUpdate=O,w.hemisphereLights.needsUpdate=O}function ii(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return X},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return ne},this.setRenderTargetTextures=function(w,O,$){let H=k.get(w);H.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),k.get(w.texture).__webglTexture=O,k.get(w.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:$,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,O){let $=k.get(w);$.__webglFramebuffer=O,$.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(w,O=0,$=0){ne=w,X=O,V=$;let H=null,q=!1,Ce=!1;if(w){let Re=k.get(w);if(Re.__useDefaultFramebuffer!==void 0){fe.bindFramebuffer(D.FRAMEBUFFER,Re.__webglFramebuffer),te.copy(w.viewport),Ie.copy(w.scissor),Ue=w.scissorTest,fe.viewport(te),fe.scissor(Ie),fe.setScissorTest(Ue),W=-1;return}else if(Re.__webglFramebuffer===void 0)qe.setupRenderTarget(w);else if(Re.__hasExternalTextures)qe.rebindTextures(w,k.get(w.texture).__webglTexture,k.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let ot=w.depthTexture;if(Re.__boundDepthTexture!==ot){if(ot!==null&&k.has(ot)&&(w.width!==ot.image.width||w.height!==ot.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");qe.setupDepthRenderbuffer(w)}}let De=w.texture;(De.isData3DTexture||De.isDataArrayTexture||De.isCompressedArrayTexture)&&(Ce=!0);let Xe=k.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Xe[O])?H=Xe[O][$]:H=Xe[O],q=!0):w.samples>0&&qe.useMultisampledRTT(w)===!1?H=k.get(w).__webglMultisampledFramebuffer:Array.isArray(Xe)?H=Xe[$]:H=Xe,te.copy(w.viewport),Ie.copy(w.scissor),Ue=w.scissorTest}else te.copy(K).multiplyScalar(Y).floor(),Ie.copy(le).multiplyScalar(Y).floor(),Ue=xe;if($!==0&&(H=B),fe.bindFramebuffer(D.FRAMEBUFFER,H)&&fe.drawBuffers(w,H),fe.viewport(te),fe.scissor(Ie),fe.setScissorTest(Ue),q){let Re=k.get(w.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+O,Re.__webglTexture,$)}else if(Ce){let Re=O;for(let De=0;De<w.textures.length;De++){let Xe=k.get(w.textures[De]);D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0+De,Xe.__webglTexture,$,Re)}}else if(w!==null&&$!==0){let Re=k.get(w.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Re.__webglTexture,$)}W=-1};function Ri(w){let O=k.get(w);return(O.__readFormat!==w.format||O.__readType!==w.type)&&(O.__readFormat=w.format,O.__readType=w.type,O.__formatReadable=rt.textureFormatReadable(w.format),O.__typeReadable=rt.textureTypeReadable(w.type)),O}this.readRenderTargetPixels=function(w,O,$,H,q,Ce,ze,Re=0){if(!(w&&w.isWebGLRenderTarget)){ct("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let De=k.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ze!==void 0&&(De=De[ze],Array.isArray(De)&&(De=De[0])),De){fe.bindFramebuffer(D.FRAMEBUFFER,De);try{let Xe=w.textures[Re],ot=Xe.format,_t=Xe.type;w.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+Re);let He=Ri(Xe);if(He.__formatReadable===!1){ct("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(He.__typeReadable===!1){ct("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=w.width-H&&$>=0&&$<=w.height-q&&D.readPixels(O,$,H,q,pe.convert(ot),pe.convert(_t),Ce)}finally{let Xe=ne!==null?k.get(ne).__webglFramebuffer:null;fe.bindFramebuffer(D.FRAMEBUFFER,Xe)}}},this.readRenderTargetPixelsAsync=async function(w,O,$,H,q,Ce,ze,Re=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let De=k.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ze!==void 0&&(De=De[ze],Array.isArray(De)&&(De=De[0])),De)if(O>=0&&O<=w.width-H&&$>=0&&$<=w.height-q){fe.bindFramebuffer(D.FRAMEBUFFER,De);let Xe=w.textures[Re],ot=Xe.format,_t=Xe.type;w.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+Re);let He=Ri(Xe);if(He.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(He.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let mt=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,mt),D.bufferData(D.PIXEL_PACK_BUFFER,Ce.byteLength,D.STREAM_READ),D.readPixels(O,$,H,q,pe.convert(ot),pe.convert(_t),0),D.bindBuffer(D.PIXEL_PACK_BUFFER,null);let me=ne!==null?k.get(ne).__webglFramebuffer:null;fe.bindFramebuffer(D.FRAMEBUFFER,me);let Ge=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await Nf(D,Ge,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,mt),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,Ce),D.bindBuffer(D.PIXEL_PACK_BUFFER,null),D.deleteBuffer(mt),D.deleteSync(Ge),Ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,O=null,$=0){let H=Math.pow(2,-$),q=Math.floor(w.image.width*H),Ce=Math.floor(w.image.height*H),ze=O!==null?O.x:0,Re=O!==null?O.y:0;qe.setTexture2D(w,0),D.copyTexSubImage2D(D.TEXTURE_2D,$,0,0,ze,Re,q,Ce),fe.unbindTexture()},this.copyTextureToTexture=function(w,O,$=null,H=null,q=0,Ce=0){let ze,Re,De,Xe,ot,_t,He,mt,me,Ge=w.isCompressedTexture?w.mipmaps[Ce]:w.image;if($!==null)ze=$.max.x-$.min.x,Re=$.max.y-$.min.y,De=$.isBox3?$.max.z-$.min.z:1,Xe=$.min.x,ot=$.min.y,_t=$.isBox3?$.min.z:0;else{let xt=Math.pow(2,-q);ze=Math.floor(Ge.width*xt),Re=Math.floor(Ge.height*xt),w.isDataArrayTexture?De=Ge.depth:w.isData3DTexture?De=Math.floor(Ge.depth*xt):De=1,Xe=0,ot=0,_t=0}H!==null?(He=H.x,mt=H.y,me=H.z):(He=0,mt=0,me=0);let Ze=pe.convert(O.format),wt=pe.convert(O.type),Oe;O.isData3DTexture?(qe.setTexture3D(O,0),Oe=D.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(qe.setTexture2DArray(O,0),Oe=D.TEXTURE_2D_ARRAY):(qe.setTexture2D(O,0),Oe=D.TEXTURE_2D),fe.activeTexture(D.TEXTURE0),fe.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,O.flipY),fe.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),fe.pixelStorei(D.UNPACK_ALIGNMENT,O.unpackAlignment);let Zt=fe.getParameter(D.UNPACK_ROW_LENGTH),gt=fe.getParameter(D.UNPACK_IMAGE_HEIGHT),si=fe.getParameter(D.UNPACK_SKIP_PIXELS),en=fe.getParameter(D.UNPACK_SKIP_ROWS),ji=fe.getParameter(D.UNPACK_SKIP_IMAGES);fe.pixelStorei(D.UNPACK_ROW_LENGTH,Ge.width),fe.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Ge.height),fe.pixelStorei(D.UNPACK_SKIP_PIXELS,Xe),fe.pixelStorei(D.UNPACK_SKIP_ROWS,ot),fe.pixelStorei(D.UNPACK_SKIP_IMAGES,_t);let Dt=w.isDataArrayTexture||w.isData3DTexture,Jt=O.isDataArrayTexture||O.isData3DTexture;if(w.isDepthTexture){let xt=k.get(w),Pt=k.get(O),tn=k.get(xt.__renderTarget),Ft=k.get(Pt.__renderTarget);fe.bindFramebuffer(D.READ_FRAMEBUFFER,tn.__webglFramebuffer),fe.bindFramebuffer(D.DRAW_FRAMEBUFFER,Ft.__webglFramebuffer);for(let Wt=0;Wt<De;Wt++)Dt&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,k.get(w).__webglTexture,q,_t+Wt),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,k.get(O).__webglTexture,Ce,me+Wt)),D.blitFramebuffer(Xe,ot,Xe+ze,ot+Re,He,mt,He+ze,mt+Re,D.DEPTH_BUFFER_BIT,D.NEAREST);fe.bindFramebuffer(D.READ_FRAMEBUFFER,null),fe.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(q!==0||w.isRenderTargetTexture||k.has(w)){let xt=k.get(w),Pt=k.get(O);fe.bindFramebuffer(D.READ_FRAMEBUFFER,L),fe.bindFramebuffer(D.DRAW_FRAMEBUFFER,G);for(let tn=0;tn<De;tn++)Dt?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,xt.__webglTexture,q,_t+tn):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,xt.__webglTexture,q),Jt?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Pt.__webglTexture,Ce,me+tn):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Pt.__webglTexture,Ce),q!==0?D.blitFramebuffer(Xe,ot,Xe+ze,ot+Re,He,mt,He+ze,mt+Re,D.COLOR_BUFFER_BIT,D.NEAREST):Jt?D.copyTexSubImage3D(Oe,Ce,He,mt,me+tn,Xe,ot,ze,Re):D.copyTexSubImage2D(Oe,Ce,He,mt,Xe,ot,ze,Re);fe.bindFramebuffer(D.READ_FRAMEBUFFER,null),fe.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else Jt?w.isDataTexture||w.isData3DTexture?D.texSubImage3D(Oe,Ce,He,mt,me,ze,Re,De,Ze,wt,Ge.data):O.isCompressedArrayTexture?D.compressedTexSubImage3D(Oe,Ce,He,mt,me,ze,Re,De,Ze,Ge.data):D.texSubImage3D(Oe,Ce,He,mt,me,ze,Re,De,Ze,wt,Ge):w.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,Ce,He,mt,ze,Re,Ze,wt,Ge.data):w.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,Ce,He,mt,Ge.width,Ge.height,Ze,Ge.data):D.texSubImage2D(D.TEXTURE_2D,Ce,He,mt,ze,Re,Ze,wt,Ge);fe.pixelStorei(D.UNPACK_ROW_LENGTH,Zt),fe.pixelStorei(D.UNPACK_IMAGE_HEIGHT,gt),fe.pixelStorei(D.UNPACK_SKIP_PIXELS,si),fe.pixelStorei(D.UNPACK_SKIP_ROWS,en),fe.pixelStorei(D.UNPACK_SKIP_IMAGES,ji),Ce===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&D.generateMipmap(Oe),fe.unbindTexture()},this.initRenderTarget=function(w){k.get(w).__webglFramebuffer===void 0&&qe.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?qe.setTextureCube(w,0):w.isData3DTexture?qe.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?qe.setTexture2DArray(w,0):qe.setTexture2D(w,0),fe.unbindTexture()},this.resetState=function(){X=0,V=0,ne=null,fe.reset(),Ae.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Tt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Tt._getUnpackColorSpace()}}});function Vi(n,e,t){let i=0;for(let s=0;s<mu;s+=1)i+=n(e,t+((s+.5)/mu-.5)*cM);return i/mu}function wp(n,e,t={},i=0){let s=Math.max(0,Hs(i,0)),r=_s(Hs(t.soak,0),0,1),o=_s(Hs(t.airTarget,gu),-xn,Wn),a=!!n.onSnow,l=Hs(n.velocity,0),c=_s(Hs(n.leg,0),-xn,Wn),h=a?_s(e.carryFrom+Hs(n.ride,0),e.snowFrom-xn,e.snowFrom+Wn):Hs(n.height,e.snowFrom),u=e.snowFrom,d=e.carryFrom,f=0,p=!1,y=null,m=s>0?Math.max(1,Math.ceil(s/lM-1e-9)):0,g=m>0?s/m:0,v=s>0?(e.snowTo-e.snowFrom)/s:0,M=s>0?(e.carryTo-e.carryFrom)/s:0,S=x=>Math.min(x,M+fM),T=(x,_)=>_s(_,x-hM,x+uM);for(let x=0;x<m;x+=1){let _=T(u,d),E=(x+1)/m;if(u=e.snowFrom+(e.snowTo-e.snowFrom)*E,d=e.carryFrom+(e.carryTo-e.carryFrom)*E,a){let C=T(u,d),I=S((C-_)/g),R=bp**2*(_-h)+2*pM*bp*(I-l),P=R<=-9.81;R=Math.max(R,-9.81),l+=R*g,h+=l*g;let B=R+9.81;if(h-u<-xn){let G=l;h=u-xn,l=Math.max(l,S(v)),B+=(l-G)/g}f+=Math.max(0,B)/9.81;let L=P&&l>I&&h-C>dM;(h-u>Wn||L)&&(a=!1,p=!0,c=_s(h-u,-xn,Wn),l>M&&(l=M+(l-M)*(1-mM*r)))}else{l-=9.81*g,h+=l*g,c=_M(c,o,gM*g);let C=h-u<-xn;(C||h-c<=u&&l<=M)&&(a=!0,y??(y={closing:Math.max(0,M-l)}),C&&(h=u-xn,l=Math.max(l,S(v))))}}return{air:a?0:Math.max(0,h-c-u),height:h,leg:a?_s(h-u,-xn,Wn):c,liftoff:p,load:m>0?f/m:a?1:0,onSnow:a,ride:h-d,touchdown:y,velocity:l}}var lM,xn,Wn,cM,mu,hM,uM,dM,fM,bp,pM,mM,gM,gu,_s,Hs,_M,qo=Un(()=>{lM=.008333333333333333,xn=.42,Wn=.45,cM=16.5,mu=12,hM=.32,uM=.38,dM=.25,fM=3.5,bp=9,pM=.7,mM=.85,gM=2.5,gu=-.12,_s=(n,e,t)=>Math.min(t,Math.max(e,n)),Hs=(n,e)=>Number.isFinite(n)?n:e,_M=(n,e,t)=>n+_s(e-n,-t,t)});var xs,_u=Un(()=>{xs=Object.freeze([Object.freeze({x:.2,y:-.57,out:.23}),Object.freeze({x:-.02,y:-.6,out:.21})])});function Gp(){let n=new Bt,e=new Bt;n.add(e);let{board:t,tips:i}=LM(e),s=new Bt;s.rotation.order="YXZ",e.add(s);let r=new Bt;s.add(r);let o=new Bt;o.position.set(0,Ap,0),o.rotation.order="XZY",s.add(o),Rt(xc([{y:.535,x:.088,z:.102,shift:-.004},{y:.578,x:.078,z:.088,shift:-.002}]),at.sleeve,o,[0,0,0],"shirt-collar"),Rt(new $n(.066,.072,.12,6),at.face,o,[.004,.61,0],"neck");let a=new zi;a.moveTo(0,.06),a.lineTo(.056,0),a.lineTo(0,-.06),a.lineTo(-.056,0),a.closePath(),Rt(new us(a),at.sleeve,o,[-.193,.22,0],"back-print").rotation.y=-Math.PI/2;let l=FM(o),c=Gs(e,7,8,at.tee,"oversized-tee"),h=Gs(e,2,8,at.sleeve,"undershirt-hem"),u=Gs(e,5,8,at.pants,"pant-seat"),d=[0,1].map(()=>({cloth:Gs(e,11,8,at.pants,"baggy-pant-leg"),cuff:Gs(e,3,8,at.pantsShade,"stacked-pant-cuff"),pocket:Rt(new Ut(.16,.19,.04),at.pantsShade,e,[0,0,0],"cargo-pocket"),trail:Array.from({length:11},()=>new F)})),f=[0,1].map(()=>{let R=Rt(new Ut(.075,.19,.115),at.mitt,e,[0,0,0],"mitten");return Rt(new Ut(.05,.085,.05),at.mitt,R,[.04,-.02,0],"mitten-thumb"),{tee:Gs(e,3,6,at.tee,"tee-sleeve"),sleeve:Gs(e,7,6,at.sleeve,"long-sleeve"),mitt:R}}),p=new an;p.position.set(.16,.12,.06),t.add(p);let y=new sn(new _o(.82,24),new Dn({color:3893368,transparent:!0,opacity:.2,depthWrite:!1}));y.rotation.x=-Math.PI/2,y.scale.y=.48,n.add(y);let m=Object.freeze({hips:Lr(),knees:Lr(),ankles:Lr(),shoulders:Lr(),elbows:Lr(),hands:Lr()}),g=-.35,v=0,M=.35,S,T=new kn,x=Object.fromEntries(["anchor","back","crease","down","drag","front","hang","limb","point","thrown","tumble","nose","offset","pelvisFront","pelvisUp","pole","reach","right","shin","side","thigh","toe","travel","upright","waist","wind","wrist"].map(R=>[R,new F])),_=Object.fromEntries(["chest","fall","hips","lean","look","middle","pelvis","slope","spin","turn","yaw"].map(R=>[R,new kn])),E=new hi,C=(R,P,B,L,G,X)=>{let V=R.path[P];return V.center.copy(B),V.rx=L,V.rz=G,V.framed=!!X,X&&(V.forward.copy(bi).applyQuaternion(X),V.normal.copy(Nr).applyQuaternion(X)),V.center},I=(R={},P={},B=0,L={x:0,y:1,z:-.35},G=void 0)=>{let X=Pe(R.position?.across),V=Pe(R.position?.downhill),ne=Math.max(0,Pe(R.air)),W=Pe(R.heading),j=Pe(P.renderBoardYaw,Pe(P.boardYaw,Pe(R.boardYaw,W))),Ie=Je(Pe(P.renderAirborne,Pe(P.airborne,Je(ne/.25,0,1))),0,1)>.02?Je(Pe(P.boardTweak),-1.35,1.35):0,Ue=Je(Pe(P.styleYaw),-.4,.4),Q=Pe(P.renderBodyYaw,Pe(P.bodyYaw,Pe(R.torsoYaw,W))),Ee=Je(Pe(P.jumpStretch),0,1),ve=Je(Pe(P.grab),0,1)*Je(ne/.12,0,1)*(1-Pe(P.fall)),U=Je(Pe(P.stumble),0,1),Y=Je(Pe(P.fall),0,1),ee=Je(Pe(P.fallBrace,Y),0,1),Z=["back","sit"].includes(P.fallKind)?P.fallKind:"front",K=Math.sign(Pe(P.fallSide))||1,le=Je(Pe(P.fallThrow,Y),0,1),xe=Je(Pe(P.fallYawCarry),0,.99),ge=Je(Pe(P.crashRecovery),0,1),Le=Je(Pe(P.fallSlide),0,1),we=Je(Pe(P.fallTumble),-.75,.75),We=Je(Pe(P.fallBoardLift),0,.72),Se=Y*Y*(3-2*Y),_e=Je(Math.cos(Pp(j-W))*3,-1,1),Ye=Je(Pe(P.crouch,.3),0,1),Ke=Ye+((Z==="sit"?1:.55)-Ye)*Se,st=Je(Pe(P.bodyTilt,Pe(P.lean)*.55),-.8,.8)*(1-Se),ft=Math.sign(st)||1,D=_e<0?0:1,pt=st*_e>0?1:0,tt=ne<=.05?Je(Pe(P.handDrag),0,1)*(1-Se):0,rt=Je(Pe(P.legOffset),-xn,Wn),fe=Je(-rt/xn,0,1),bt=Je(Pe(P.snowResponse),0,1),k=Je(xM-yM(Ke)+Ee*.22+ve*.02-bt*(ne>0?0:.08)-tt*.06+Je(Pe(P.spray),0,1)*.05,Ep,Tp),qe=B+ne,A=Math.max(.2,Pe(L.y,1)),b=me=>B-(Pe(L.x)*me.x+Pe(L.z,-.35)*me.z)/A,z=Number.isFinite(G?.height),ce=-Pe(L.x)/A,oe=-Pe(L.z,-.35)/A,Te=z?Pe(G.pitch):Math.atan(ce*Math.sin(j)-oe*Math.cos(j)),ue=z?Pe(G.roll):Math.atan(ce*Math.cos(j)+oe*Math.sin(j)),se=ne<=.02&&R.surface==="powder"?Je(Pe(R.speed)/18,0,1)*.045:0;ne<=.02&&(g=Te,v=ue,M=Pe(R.slopeGrade,-Pe(L.z,-.35)/A));let re=Pe(R.elapsed,NaN),Me=re-S;S=re;let N=Me>0&&Me<.1?Me:0;n.position.set(X,0,-V),e.position.set(0,0,0),e.quaternion.identity();let ae=ne>.02?0:-Math.sin(j+Ue-W)*.42*Je(Pe(R.speed)/10,0,1),J=Je(ne/.3,0,1),de=Pe(P.renderFallHeading,Pe(P.fallHeading,W)),pe=R.crashed?Je(2-Pe(R.crashTimer),0,2):0,Ae=Je((Pe(R.crashSpeed,Pe(R.speed))-6)/22,0,1),ke=R.crashed?Math.sin(Je(pe/(.55+Ae*.18),0,1)*Math.PI/2):0,Qe=R.crashed?Je((Pe(R.crashTimer)-.35)/1.55,0,1)*(1-ge):0,he=R.crashed?Je(We*.24+Se*(.025+Ae*.055)*(1-ge*.6),0,.17):0,$e=Je(-Pe(P.boardRoll)*_e+ae-Je(Pe(P.styleRoll),-.3,.3)+(ne>.02?v:ue),-1.1,1.1),ht=(1-Le)*(Z==="sit"?.12:.3),Ne=Je(he/.16,0,1),St=Math.sin(Pe(R.elapsed)*13+K*.7)*Qe*.035,zt=Je(K*Se*(.08+ht)+we*.14+K*Ne*.48+K*ke*(.14+Ae*.12)+St,-.72,.72),Sn=(Z==="sit"?-.05:Z==="front"?.12:-.12)*Se*(1-Le*.8)+we*.12+(Z==="front"?1:-1)*Ne*.28+(!ht&&Z==="front"?Se*.28*(1-Le*.5):0)+St*.3,$s=.16*Math.sin(Math.abs(zt)),Ti=.22*Math.sin(Math.abs(Sn)),bs=he*(Z==="front"?.22:-.16);if(t.position.set(Math.sin(de)*bs,(z?G.height+ne+(B-G.height)*J:qe)+.035+he+$s+Ti+(R.crashed?0:Je(ne/.15,0,1)*ve*.72),-Math.cos(de)*bs),t.rotation.set(Je((ne>.02?g:Te)+_e*(se+Pe(P.boardPitch)+Pe(P.press)*.15+Je(Pe(P.stylePitch),-.25,.25))+Sn,-.8,.8),-j-Ie-Ue,Je($e+zt,-.82,.82)),R.crashed||ne>.02){let me=1/0;for(let[Ge,Ze]of[[-.16,-1.02],[.16,-1.02],[-.16,1.02],[.16,1.02]])x.point.set(Ge,-.045,Ze).applyQuaternion(t.quaternion).add(t.position),me=Math.min(me,x.point.y-b(x.point));me<-.012&&(t.position.y+=-.012-me)}let Zn=Je(Pe(P.boardFlex),0,1);i[0].rotation.x=Zn*.1,i[1].rotation.x=-Zn*.1,x.toe.copy(bi).applyQuaternion(t.quaternion),x.nose.copy(wu).negate().applyQuaternion(t.quaternion);for(let me of[0,1])m.ankles[me].set(0,_c.height,(me?1:-1)*_c.stance).applyQuaternion(t.quaternion).add(t.position);let ws=wM*_e-Q+Pe(P.upperBodyTwist)*.09;x.travel.set(Math.sin(W),0,-Math.cos(W)),x.right.set(Math.cos(W),0,Math.sin(W));let yn=Math.atan(M);if(_.slope.setFromAxisAngle(bi,-yn*TM),_.lean.setFromAxisAngle(x.travel,st*AM+ft*tt*.1),_.turn.setFromEuler(E.set(_e*(-Math.max(0,Ke-.3)*.06-Pe(P.foreAft)*.04+Pe(P.press)*.1)+U*.07,ws,0,"YXZ")),s.quaternion.copy(_.lean).multiply(_.slope).multiply(_.turn),_.hips.setFromAxisAngle(bi,-yn*xu).premultiply(_.lean).multiply(_.turn),_.fall.identity(),Se>0){let me=Pe(P.renderFallHeading,Pe(P.fallHeading,W));x.thrown.set(Math.sin(me),0,-Math.cos(me)),x.front.copy(bi).applyQuaternion(s.quaternion).setY(0).normalize();let Ge=Z==="back"?-1:1,Ze=Z==="sit"?0:Math.atan2(x.front.z*x.thrown.x*Ge-x.front.x*x.thrown.z*Ge,(x.front.x*x.thrown.x+x.front.z*x.thrown.z)*Ge);_.spin.setFromAxisAngle(Nr,Ze*Se*(1-xe));let wt=-(Pe(L.x)*x.thrown.x+Pe(L.z,-.35)*x.thrown.z)/A,Oe=Z==="sit"?0:Math.PI/2-Math.atan(wt)-.1;x.tumble.crossVectors(Nr,x.thrown).normalize(),_.fall.setFromAxisAngle(x.tumble,Oe*Se+we).multiply(_.spin),s.quaternion.premultiply(_.fall),_.hips.premultiply(_.fall)}x.upright.set(0,Math.cos(yn*xu),-Math.sin(yn*xu));let ti=me=>{s.position.copy(x.upright).multiplyScalar(me/x.upright.y).applyQuaternion(_.lean).addScaledVector(x.offset.copy(x.nose).setY(0),Pe(P.foreAft)*.08*_e).addScaledVector(x.right,Math.sign(st)*Pe(P.hipCountershift)*(1-Se)),s.position.y+=qe},js=Math.min(.22,Math.abs(we)*.18+We*.16),Ki=(Z==="sit"?.5:Z==="front"?.46:.52)+js,$i=Math.max(Ki,k*.76),Es=Ki+($i-Ki)*ge;if(ti(k+(Es-k)*Se),Se>0){let me=Z==="front"?.62:Z==="back"?-.46:-.12;s.position.addScaledVector(x.thrown,me*le*Se)}let Ai=Number.isFinite(P.hipTwist)?P.hipTwist:Je(Pp(j+Ie+Ue-Q)*.68,-1,1),bn=-Pe(P.spineTwist),ni=Je(st*_e/.6,0,1),Ts=Je(-st*_e/.6,0,1),Qs=Je(Pe(P.spray),0,1)*(1-Se),kr=Je((Ke-.6)/.26,0,1)*.56*(1-Je(ne/.25,0,1)),vt=Je((.08+Ke*.4+Math.max(0,Ke-.7)+fe*.14+kr-Qs*.08)*(1-ni*.7)-ni*.12+Ts*.38+ve*.04+tt*.1*pt-Ee*.16+U*.12*(1-Se)+Pe(P.spineHinge),-.3,1.35);vt+=((Z==="sit"?1.25:Z==="back"?.04:-.06)-vt)*Se,vt+=(.82-vt)*ge*Se*(1-ge*.5);let Ri=ve*.12+Pe(P.spineSide)+_e*vt*.45*(1-Se)*(1-Je(ne/.3,0,1)),w=()=>{r.rotation.set(0,Je(-EM*_e-Ai*.9,bn-Cp,bn+Cp),-vt*.3),o.rotation.set(Ri,bn,-vt),_.pelvis.copy(_.hips).multiply(r.quaternion),_.chest.copy(s.quaternion).multiply(o.quaternion),x.waist.set(0,Ap,0).applyQuaternion(s.quaternion).add(s.position);for(let me of[0,1]){let Ge=me?1:-1;m.hips[me].set(0,0,Ge*SM).applyQuaternion(_.pelvis).add(s.position),m.shoulders[me].set(0,bM,Ge*.258).applyQuaternion(_.chest).add(x.waist)}};w();let O=()=>{let me=0;for(let Ge=0;Ge<4;Ge+=1){let Ze=Math.max(m.hips[0].distanceTo(m.ankles[0]),m.hips[1].distanceTo(m.ankles[1]))-CM*(ne>.3?MM:vM);if(Ze<=0)break;x.offset.copy(t.position).setY(t.position.y+_c.height).sub(s.position),s.position.addScaledVector(x.offset.normalize(),Ze*1.05),me+=Ze*1.05,w()}return me},$=k-O();if(rt!==0&&(ti(Je($+rt,Ep,Tp)),w(),O()),ve>0){x.anchor.copy(p.position).applyQuaternion(t.quaternion).add(t.position);let me=vt+.1*ve;for(let Ge=0;Ge<4;Ge+=1){let Ze=m.shoulders[1].distanceTo(x.anchor)-vu*yu*.99;if(Ze<=0||vt>=me)break;vt=Math.min(me,vt+Ze*1.2*ve),w()}}let H=Je((tt-.7)/.3,0,1)*pt;if(H>0){let me=D,Ge=vt;for(let Ze=0;Ze<4;Ze+=1){x.drag.copy(m.shoulders[me]).addScaledVector(x.right,ft*.15),x.drag.y=b(x.drag)+.06;let wt=m.shoulders[me].distanceTo(x.drag)-vu*yu*.99;if(wt<=0||vt>=Ge+.8*H)break;vt=Math.min(Ge+.8*H,vt+wt*1.6*H),w()}}x.front.copy(bi).applyQuaternion(s.quaternion),x.pelvisFront.copy(bi).applyQuaternion(_.pelvis),x.pelvisUp.copy(Nr).applyQuaternion(_.pelvis),x.down.set(0,-1,0);let q=W+Je(Pe(P.headLook),-1,1)*.4;_.look.setFromEuler(E.set(0,Math.PI/2-q,-.1,"YZX")),_.look.premultiply(_.yaw.copy(_.chest).invert());let Ce=2*Math.acos(Je(Math.abs(_.look.w),0,1));Ce>Rp?_.yaw.identity().slerp(_.look,Rp/Ce):_.yaw.copy(_.look),N>0?T.slerp(_.yaw,1-Math.exp(-RM*N)):T.copy(_.yaw),l.quaternion.copy(R.crashed?T.identity():T),_.yaw.setFromAxisAngle(Nr,ws+bn);let ze=Je(Pe(R.speed)/28,0,1),Re=Pe(R.elapsed),De=(me,Ge)=>x.hang.copy(Ge).addScaledVector(me,-Ge.dot(me));for(let me of[0,1]){let Ge=me?1:-1,Ze=d[me],wt=m.hips[me],Oe=m.knees[me],Zt=m.ankles[me];x.pole.copy(x.toe).addScaledVector(x.nose,-Ge*.3).addScaledVector(x.front,.2),Np(Oe,wt,Zt,Fp,Op,x.pole),x.thigh.subVectors(Oe,wt).normalize(),x.shin.subVectors(Zt,Oe).normalize();let{path:gt}=Ze.cloth,si=Math.acos(Je(x.thigh.dot(x.shin),-1,1));x.crease.subVectors(x.shin,x.thigh),x.crease.lengthSq()>1e-8&&x.crease.normalize(),[["waist",0,.14,.13,0,0,0],["hip",0,.166,.152,0,0,0],[x.thigh,.34,.19,.178,.045,.012,.28],[x.thigh,.66,.188,.18,.038,.014,.38],["above",0,.184,.182,.02,.014,.32],["knee",0,.18,.184,.012,.016,.22],["below",0,.184,.182,.016,.02,.3],[x.shin,.45,.192,.184,.02,.03,.34],[x.shin,.7,.194,.186,.012,.04,.3],[x.shin,.95,.198,.19,0,.034,.12],[x.shin,1.03,.196,.188,0,.03,.08]].forEach(([In,wn,Qi,es,As,ta,na],ts)=>{let rn=gt[ts].center,On=null;In==="waist"?rn.copy(wt).addScaledVector(x.pelvisUp,.1):In==="hip"?rn.copy(wt).addScaledVector(x.pelvisFront,-.03):In==="above"?rn.copy(Oe).addScaledVector(On=x.thigh,-Mu):In==="below"?rn.copy(Oe).addScaledVector(On=x.shin,Mu):In==="knee"?(On=x.shin,rn.copy(Oe).addScaledVector(x.crease,Mu*Math.tan(si/4)-.015)):(On=In,On===x.thigh?rn.copy(wt).lerp(Oe,wn):rn.copy(Oe).lerp(Zt,wn)),On&&(rn.addScaledVector(De(On,x.down),As),rn.addScaledVector(De(On,x.travel),-ta*ze));let Rs=Ze.trail[ts];N>0?(x.offset.copy(rn),Rs.lerp(rn,1-Math.exp(-N*16)),x.limb.subVectors(Rs,rn).multiplyScalar(na),x.limb.length()>.055&&x.limb.setLength(.055),rn.addScaledVector(x.limb,1.2),Rs.sub(x.offset).clampLength(0,.3).add(x.offset)):Rs.copy(rn),On&&(x.side.crossVectors(x.travel,On),rn.addScaledVector(x.side,Math.sin(Re*6-ts*.52+me*2.4)*.016*ze*na)),gt[ts].rx=Qi,gt[ts].rz=es,gt[ts].framed=!1}),Vs(Ze.cloth,x.toe),C(Ze.cuff,0,x.offset.copy(gt[8].center).lerp(gt[9].center,.5),.204,.195),C(Ze.cuff,1,gt[10].center,.214,.205),C(Ze.cuff,2,x.offset.copy(gt[10].center).addScaledVector(x.shin,.075),.21,.2),Vs(Ze.cuff,x.toe);let ji=Ze.pocket.scale.y;Lp(Ze.pocket,wt,Oe,x.toe),Ze.pocket.scale.y=ji,Ze.pocket.position.copy(gt[2].center).lerp(gt[3].center,.6).add(x.offset.set(0,0,Ge*.162).applyQuaternion(Ze.pocket.quaternion));let Dt=f[me],Jt=m.shoulders[me],xt=m.elbows[me],Pt=m.hands[me],tn=P.arms?.[me]??xs[me],Ft=Z==="back"?{x:-.42-Le*.08,y:-.2,out:.5}:Z==="sit"?{x:-.12,y:-.5,out:.32}:{x:.72,y:-.2,out:.34},Wt=ee>0?{x:Pe(tn.x)+(Ft.x-Pe(tn.x))*ee,y:Pe(tn.y)+(Ft.y-Pe(tn.y))*ee,out:Pe(tn.out)+(Ft.out-Pe(tn.out))*ee}:tn,Cn=me===1?ve:0,Ci=me===D?tt:0,ea=(me===0?ve:0)*.26+(me===D?0:tt)*.18;Pt.set(Pe(Wt.x,xs[me].x),Pe(Wt.y,xs[me].y)+ea,Ge*(Pe(Wt.out,xs[me].out)+ea*.4)).applyQuaternion(_.yaw).add(Jt),Ci>0&&(pt?x.drag.copy(Jt).addScaledVector(x.right,ft*.15):x.drag.copy(s.position).addScaledVector(x.right,ft*.55).lerp(Jt,.25),x.drag.y=b(x.drag)+.06,Pt.lerp(x.drag,Ci*.9)),Cn>0&&Pt.lerp(x.anchor,Cn);let It=vu*(Ip+(yu-Ip)*Math.max(Ci,Cn));x.reach.subVectors(Pt,Jt),x.reach.length()>It&&Pt.copy(Jt).addScaledVector(x.reach.normalize(),It),x.pole.set(-.85,-.25,Ge*.25).applyQuaternion(_.yaw),Np(xt,Jt,Pt,Up,Bp+bu,x.pole),x.limb.subVectors(xt,Jt).normalize(),x.reach.subVectors(Pt,xt).normalize(),x.wrist.copy(Pt).addScaledVector(x.reach,-bu),C(Dt.tee,0,x.offset.copy(Jt).addScaledVector(x.limb,-.05),.098,.098),C(Dt.tee,1,x.offset.copy(Jt).addScaledVector(x.limb,.09),.104,.104),C(Dt.tee,2,x.offset.copy(Jt).addScaledVector(x.limb,.2).addScaledVector(De(x.limb,x.down),.012),.112,.112),Su(Dt.tee,N,W,ze,18,.18,!1,.035),Vs(Dt.tee,x.front),C(Dt.sleeve,0,x.offset.copy(Jt).addScaledVector(x.limb,.14),.08,.08),C(Dt.sleeve,1,x.offset.copy(Jt).addScaledVector(x.limb,.29),.078,.078),x.crease.subVectors(x.reach,x.limb),x.crease.lengthSq()>1e-8&&x.crease.normalize(),C(Dt.sleeve,2,x.offset.copy(xt).addScaledVector(x.crease,.11*Math.tan(Math.acos(Je(x.limb.dot(x.reach),-1,1))/4)),.08,.08),C(Dt.sleeve,3,x.offset.copy(xt).addScaledVector(x.reach,.11).addScaledVector(De(x.reach,x.down),.01),.077,.077),C(Dt.sleeve,4,x.offset.copy(xt).lerp(x.wrist,.6).addScaledVector(De(x.reach,x.down),.014),.071,.071),C(Dt.sleeve,5,x.offset.copy(x.wrist).addScaledVector(x.reach,-.04),.064,.064),C(Dt.sleeve,6,x.wrist,.058,.058),Su(Dt.sleeve,N,W,ze,16,.22,!1,.04),Vs(Dt.sleeve,x.front);let nn=Dt.mitt.scale.y;Lp(Dt.mitt,xt,Pt,x.front),Dt.mitt.scale.y=nn,Dt.mitt.position.copy(Pt)}let Xe=me=>x.offset.copy(m.hips[0]).lerp(m.knees[0],me).add(x.limb.copy(m.hips[1]).lerp(m.knees[1],me)).multiplyScalar(.5);C(u,0,x.wrist.copy(s.position).addScaledVector(x.pelvisUp,.13),.14,.19,_.pelvis),C(u,1,x.wrist.copy(s.position).addScaledVector(x.pelvisUp,.05),.16,.215,_.pelvis),C(u,2,x.wrist.copy(s.position).addScaledVector(x.pelvisUp,-.05).addScaledVector(x.pelvisFront,-.015),.18,.236,_.pelvis),C(u,3,Xe(.22),.16,.15),C(u,4,Xe(.36).addScaledVector(x.down,.03),.1,.07),Vs(u,x.pelvisFront);let ot=Je((x.thigh.dot(x.pelvisUp)+.75)/.6,0,1);_.middle.copy(_.pelvis).slerp(_.chest,.5);let _t=-.2+ot*.12,He=(me,Ge=0)=>x.wrist.copy(s.position).addScaledVector(x.pelvisUp,me).addScaledVector(x.pelvisFront,Ge),mt=(me,Ge=0)=>x.wrist.set(Ge,me,0).applyQuaternion(_.chest).add(x.waist);if(C(c,0,He(_t),.218,.266,_.pelvis),C(c,1,He(.04),.214,.26,_.pelvis),C(c,2,x.waist,.194,.238,_.middle),C(c,3,mt(.13),.178,.23,_.chest),C(c,4,mt(.3,.008),.182,.242,_.chest),C(c,5,mt(.455),.158,.238,_.chest),C(c,6,mt(.548,-.008),.1,.168,_.chest),Su(c,N,W,ze,12,.24,!0,.035),Vs(c,x.front),C(h,0,He(_t-.06),.21,.258,_.pelvis),C(h,1,He(_t+.02),.21,.258,_.pelvis),Vs(h,x.front),Se>0){let me=1/0;for(let[Ge,Ze]of Object.entries(m)){let wt=Ge==="hands"?.1:Ge==="elbows"||Ge==="ankles"?.075:Ge==="knees"?.12:Ge==="hips"||Ge==="shoulders"?.14:0;for(let Oe of Ze)me=Math.min(me,Oe.y-b(Oe)-wt)}if(me=Math.min(me,s.position.y-b(s.position)),me=Math.min(me,x.waist.y-b(x.waist)),x.point.set(0,zp+.12,0).applyQuaternion(_.chest).add(x.waist),me=Math.min(me,x.point.y-b(x.point)-.13),he<.04)for(let[Ge,Ze]of[[.2,.97],[-.2,.97],[.2,-.97],[-.2,-.97]])x.point.set(Ge,.07,Ze).applyQuaternion(t.quaternion).add(t.position),me=Math.min(me,x.point.y-b(x.point)+.3);e.position.y+=Math.max(.03-me,(.1-me)*Se)}y.position.set(.13,B+.024,.13),y.scale.set(1+ne*.18,.48+ne*.08,1),y.material.opacity=.22/(1+ne*.9)};return I(),Object.freeze({board:t,body:s,grabAnchor:p,grabHand:f[1].mitt,group:n,hands:Object.freeze(f.map(R=>R.mitt)),head:l,joints:m,rig:e,shadow:y,update:I})}var $t,at,Ep,Tp,xM,yM,vM,MM,Fp,Op,Up,Bp,bu,SM,Ap,bM,zp,_c,wM,EM,xu,TM,AM,Rp,RM,Cp,Ip,yu,vu,Mu,CM,Je,Pe,Pp,Nr,bi,wu,Rt,ys,kp,IM,xc,Dr,Lp,Np,jt,PM,Hp,Dp,LM,Yo,NM,DM,FM,OM,Gs,UM,BM,zM,Vs,Su,Lr,Vp=Un(()=>{pu();qo();_u();$t=(n,e=.92,t=0)=>new vn({color:n,roughness:e,metalness:t,flatShading:!0}),at=Object.freeze({board:$t(15822416,.48),boardBase:$t(11094848,.5),boardDeck:$t(2700622,.55),boardGraphic:$t(16050648,.6),boardEdge:$t(16317180,.4),bootSole:$t(16775660,.8),boot:$t(2107968,.94),binding:$t(4608877,.74),face:$t(14460543,.98),goggles:$t(1582136,.35),goggleStrap:$t(2700622,.9),lens:Object.assign($t(9360601,.3,.28),{emissive:new nt(1194821)}),lensTint:Object.assign($t(5680825,.26,.34),{emissive:new nt(730412)}),helmet:$t(15822416,.5),helmetTrim:$t(2700622,.8),mitt:$t(2107968,.97),pants:$t(6648721,1),pantsShade:$t(3950951,1),pantsFold:$t(8885424,1),sleeve:$t(15822416,.98),sleeveShade:$t(12340546,.98),tee:$t(16050648,.95)}),Ep=1.04,Tp=1.6,xM=1.56,yM=n=>Math.min(.5,Math.max(0,n-.22)**1.15),vM=.97,MM=.995,Fp=.705,Op=.685,Up=.4,Bp=.36,bu=.09,SM=.12,Ap=.17,bM=.5,zp=.63,_c=Object.freeze({height:.2,stance:.42}),wM=.48,EM=.2,xu=0,TM=0,AM=.72,Rp=1.25,RM=12,Cp=.8,Ip=.94,yu=.985,vu=Up+Bp+bu,Mu=.16,CM=Fp+Op,Je=(n,e,t)=>Math.min(t,Math.max(e,n)),Pe=(n,e=0)=>Number.isFinite(n)?n:e,Pp=n=>Math.atan2(Math.sin(n),Math.cos(n)),Nr=new F(0,1,0),bi=new F(1,0,0),wu=new F(0,0,1),Rt=(n,e,t,i=[0,0,0],s="")=>{let r=new sn(n,e);return r.position.set(...i),r.castShadow=!["back-print","binding-strap","board-chevron","boot-sole","boot-cuff","chin-strap","goggle-nose","goggle-outrigger","goggle-strap-mark","goggle-tint","helmet-sticker","helmet-vent","cargo-pocket","goggle-frame","goggle-lens","goggle-strap","helmet-brim","shirt-collar","topsheet-stripe"].includes(s),r.receiveShadow=!0,r.userData.part=s,t.add(r),r},ys=.6,kp=[[1,-ys],[1,ys],[ys,1],[-ys,1],[-1,ys],[-1,-ys],[-ys,-1],[ys,-1]],IM=(n,e)=>{let t=n.shift??0;return e===8?kp.map(([i,s])=>[i*n.x+t,n.y,s*n.z]):Array.from({length:e},(i,s)=>{let r=(s+.5)/e*Math.PI*2;return[Math.cos(r)*n.x+t,n.y,Math.sin(r)*n.z]})},xc=(n,e=8)=>{let t=n.map(r=>IM(r,e)),i=[];for(let r=0;r<t.length-1;r+=1)for(let o=0;o<e;o+=1){let a=(o+1)%e,l=t[r],c=t[r+1];i.push(...l[o],...c[o],...l[a],...l[a],...c[o],...c[a])}for(let[r,o,a]of[[n[0],t[0],!1],[n.at(-1),t.at(-1),!0]]){let l=[r.shift??0,r.y,0];for(let c=0;c<e;c+=1){let h=(c+1)%e;i.push(...l,...o[a?h:c],...o[a?c:h])}}let s=new kt;return s.setAttribute("position",new yt(i,3)),s.computeVertexNormals(),s},Dr={axis:new F,bend:new F,cross:new F,basis:new Lt},Lp=(n,e,t,i)=>{let s=Dr.axis.subVectors(t,e),r=Math.max(.01,s.length());s.divideScalar(r);let o=n.userData.facing??(n.userData.facing=i.clone());return o.addScaledVector(s,-o.dot(s)),o.lengthSq()<1e-6&&(o.copy(Math.abs(s.x)<.9?bi:wu),o.addScaledVector(s,-o.dot(s))),o.normalize(),Dr.cross.crossVectors(o,s),n.quaternion.setFromRotationMatrix(Dr.basis.makeBasis(o,s,Dr.cross)),n.position.copy(e).add(t).multiplyScalar(.5),n.scale.y=r,r},Np=(n,e,t,i,s,r)=>{let o=Dr.axis.subVectors(t,e),a=Math.max(1e-4,o.length());o.divideScalar(a);let l=Math.max(1,a/((i+s)*.999)),c=i*l,h=s*l,u=Je((c*c-h*h+a*a)/(2*a),-c,c),d=Dr.bend.copy(r).addScaledVector(o,-r.dot(o));return d.lengthSq()<1e-8&&d.copy(Math.abs(o.y)<.9?Nr:bi),d.normalize(),n.copy(e).addScaledVector(o,u).addScaledVector(d,Math.sqrt(Math.max(0,c*c-u*u)))},jt=Object.freeze({half:.97,flat:.7,widest:.75,waist:.176,tip:.208,kick:.095,top:.1,thick:.034}),PM=n=>{let e=Math.abs(n);if(e<=jt.widest)return jt.waist+(jt.tip-jt.waist)*(e/jt.widest)**2;let t=(e-jt.widest)/(jt.half-jt.widest);return jt.tip*Math.sqrt(Math.max(.08,1-t*t))},Hp=n=>{let e=Math.abs(n);return e<=jt.flat?0:jt.kick*((e-jt.flat)/(jt.half-jt.flat))**1.7},Dp=(n,e,t,i)=>{let s=[at.boardBase,at.boardEdge,...new Set(n.slice(1).map((h,u)=>t((h+n[u])/2)))],r=s.map(()=>[]),o=(h,u,d)=>[u*PM(h),jt.top-(d?0:jt.thick)+Hp(h),h-e],a=(h,u,d,f,p)=>r[s.indexOf(h)].push(...u,...d,...f,...u,...f,...p);for(let h=1;h<n.length;h+=1){let u=n[h-1],d=n[h];a(t((u+d)/2),o(u,-1,!0),o(d,-1,!0),o(d,1,!0),o(u,1,!0)),a(at.boardBase,o(u,1,!1),o(d,1,!1),o(d,-1,!1),o(u,-1,!1)),a(at.boardEdge,o(u,1,!0),o(d,1,!0),o(d,1,!1),o(u,1,!1)),a(at.boardEdge,o(u,-1,!1),o(d,-1,!1),o(d,-1,!0),o(u,-1,!0))}for(let[h,u]of i){let[d,f,p,y]=[o(h,-1,!0),o(h,1,!0),o(h,1,!1),o(h,-1,!1)];u>0?a(at.boardEdge,d,f,p,y):a(at.boardEdge,y,p,f,d)}let l=new kt;l.setAttribute("position",new yt(r.flat(),3));let c=0;return r.forEach((h,u)=>{l.addGroup(c,h.length/3,u),c+=h.length/3}),l.computeVertexNormals(),{geometry:l,surfaces:s}},LM=n=>{let e=new Bt;e.rotation.order="YXZ",n.add(e);let t=o=>{let a=Math.abs(o);return a>.66?at.board:a>.6?at.boardGraphic:at.boardDeck},i=Dp([-.7,-.66,-.6,-.3,0,.3,.6,.66,.7],0,t,[]);Rt(i.geometry,i.surfaces,e,[0,0,0],"snowboard");let s=new zi;s.moveTo(0,.11),s.lineTo(.07,0),s.lineTo(0,-.11),s.lineTo(-.07,0),s.closePath(),Rt(new us(s),at.boardGraphic,e,[0,jt.top+.002,0],"topsheet-stripe").rotation.x=-Math.PI/2;let r=[];for(let o of[-1,1]){let a=new Bt;a.position.z=o*jt.flat,e.add(a);let l=[.7,.75,.82,.89,.94,.97].map(f=>o*f),c=Dp(o>0?l:[...l].reverse(),o*jt.flat,t,[[o*jt.half,o]]);Rt(c.geometry,c.surfaces,a,[0,0,0],"snowboard"),r.push(a);let h=Rt(new Ut(.2,.006,.035),at.boardGraphic,a,[0,jt.top+Hp(o*.79)+.004,o*.09],"board-chevron");h.rotation.x=-o*.16;let u=new Bt;u.position.set(0,jt.top,o*_c.stance),u.rotation.y=-o*.2,e.add(u),Rt(new Ut(.34,.022,.21),at.binding,u,[0,.011,0],"binding-disc");let d=Rt(new Ut(.035,.24,.17),at.binding,u,[-.165,.14,0],"binding-highback");d.rotation.z=-.2,Rt(new Ut(.37,.02,.2),at.bootSole,u,[.012,.032,0],"boot-sole"),Rt(new Ut(.36,.13,.185),at.boot,u,[.012,.107,0],"boot"),Rt(new Ut(.19,.16,.175),at.boot,u,[-.07,.24,0],"boot-cuff").rotation.z=-.12,Rt(new Ut(.07,.03,.215),at.board,u,[.02,.185,0],"binding-strap"),Rt(new Ut(.06,.028,.215),at.board,u,[.15,.135,0],"binding-strap")}return{board:e,tips:r}},Yo=(n,e,t,i,s=Math.PI/2,r=!1,o=4)=>new $n(n,e,t,o,1,r,s-i,i*2),NM=Math.PI/2,DM=Math.PI*1.5,FM=n=>{let e=new Bt;e.position.set(.012,zp,0),n.add(e),Rt(xc([{y:-.02,x:.058,z:.052,shift:.03},{y:.045,x:.094,z:.088,shift:.016},{y:.125,x:.11,z:.1,shift:.004},{y:.2,x:.108,z:.1}],6),at.face,e,[0,0,0],"face"),Rt(xc([{y:.19,x:.166,z:.156,shift:-.012},{y:.25,x:.16,z:.15,shift:-.014},{y:.298,x:.13,z:.122,shift:-.016},{y:.33,x:.076,z:.07,shift:-.018}]),at.helmet,e,[0,0,0],"helmet-shell"),Rt(Yo(.162,.154,.14,2,DM,!0,7),at.helmet,e,[-.012,.125,0],"helmet-skirt").scale.set(1.04,1,.965),Rt(Yo(.2,.2,.014,.55,NM,!1,3),at.helmetTrim,e,[-.012,.2,0],"helmet-brim");for(let[i,s]of[[.085,0],[.06,.052],[.06,-.052]])Rt(new Ut(.046,.008,.014),at.helmetTrim,e,[i,.31-Math.abs(s)*.25,s],"helmet-vent").rotation.z=-.5;for(let i of[-1,1]){Rt(new Ut(.1,.1,.028),at.helmetTrim,e,[-.005,.03,i*.142],"helmet-ear-pad");let s=Rt(new Ut(.014,.014,.1),at.helmetTrim,e,[.03,-.018,i*.09],"chin-strap");s.rotation.x=i*.42,s.rotation.y=i*.3}Rt(new Ut(.055,.036,.005),at.board,e,[-.04,.145,.153],"helmet-sticker"),Rt(new Ut(.005,.03,.05),at.boardGraphic,e,[-.179,.15,-.035],"helmet-sticker"),Rt(Yo(.166,.166,.1,1.2),at.goggles,e,[0,.142,0],"goggle-frame"),Rt(Yo(.176,.176,.05,1.05),at.lens,e,[0,.158,0],"goggle-lens"),Rt(Yo(.176,.173,.034,1.05),at.lensTint,e,[0,.117,0],"goggle-tint"),Rt(new Ut(.02,.03,.046),at.goggles,e,[.162,.098,0],"goggle-nose"),Rt(xc([{y:.12,x:.172,z:.163,shift:-.012},{y:.172,x:.172,z:.163,shift:-.012}]),at.goggleStrap,e,[0,0,0],"goggle-strap");for(let i of[-1,1])Rt(new Ut(.034,.052,.02),at.goggles,e,[.062,.143,i*.158],"goggle-outrigger"),Rt(new Ut(.06,.028,.005),at.boardGraphic,e,[-.045,.146,i*.166],"goggle-strap-mark");return e},OM=Array.from({length:6},(n,e)=>{let t=(e+.5)/6*Math.PI*2;return[Math.cos(t),Math.sin(t)]}),Gs=(n,e,t,i,s)=>{let r=e*t,o=[];for(let h=0;h<e-1;h+=1)for(let u=0;u<t;u+=1){let d=h*t+u,f=h*t+(u+1)%t;o.push(d,d+t,f,f,d+t,f+t)}for(let h=0;h<t;h+=1){let u=(h+1)%t;o.push(r,h,u,r+1,r-t+u,r-t+h)}let a=new kt;a.setIndex(o),a.setAttribute("position",new dn(new Float32Array((r+2)*3),3));let l=i.clone();l.side=Kt;let c=Rt(a,l,n,[0,0,0],s);return c.frustumCulled=!1,{mesh:c,sides:t,shape:t===8?kp:OM,path:Array.from({length:e},()=>({center:new F,rx:.1,rz:.1,framed:!1,forward:new F,normal:new F,trail:new F,trailReady:!1}))}},UM=Object.fromEntries(["into","out","side","bend","corner"].map(n=>[n,new F])),BM=new F,zM=new F,Vs=(n,e)=>{let{path:t,shape:i,sides:s}=n,{into:r,out:o,side:a,bend:l,corner:c}=UM,h=n.mesh.geometry.attributes.position,u=t.length-1;for(let f=0;f<=u;f+=1){let p=t[f],y=1;p.framed||(r.subVectors(p.center,t[Math.max(0,f-1)].center),o.subVectors(t[Math.min(u,f+1)].center,p.center),r.lengthSq()<1e-10&&r.copy(o),o.lengthSq()<1e-10&&o.copy(r),r.normalize(),o.normalize(),p.normal.addVectors(r,o),p.normal.lengthSq()<1e-8&&p.normal.copy(o),p.normal.normalize(),l.subVectors(o,r),l.lengthSq()>1e-6&&(l.normalize(),y=1/Math.max(.82,p.normal.dot(r))),p.forward.copy(f===0?e:t[f-1].forward),p.forward.addScaledVector(p.normal,-p.forward.dot(p.normal)),p.forward.lengthSq()<1e-8&&(p.forward.copy(Math.abs(p.normal.x)<.9?bi:wu),p.forward.addScaledVector(p.normal,-p.forward.dot(p.normal))),p.forward.normalize()),a.crossVectors(p.forward,p.normal);for(let m=0;m<s;m+=1)c.set(0,0,0).addScaledVector(p.forward,i[m][0]*p.rx).addScaledVector(a,i[m][1]*p.rz),y>1&&c.addScaledVector(l,c.dot(l)*(y-1)),c.add(p.center),h.setXYZ(f*s+m,c.x,c.y,c.z)}let d=t.length*s;h.setXYZ(d,t[0].center.x,t[0].center.y,t[0].center.z),h.setXYZ(d+1,t[u].center.x,t[u].center.y,t[u].center.z),h.needsUpdate=!0,n.mesh.geometry.computeVertexNormals(),n.mesh.geometry.boundingBox=null,n.mesh.geometry.boundingSphere=null},Su=(n,e,t,i,s=14,r=.3,o=!1,a=.055)=>{let{path:l}=n,c=zM.set(Math.sin(t),0,-Math.cos(t)),h=1-Math.exp(-Math.max(0,e)*s);l.forEach((u,d)=>{if(!e||!u.trailReady){u.trail.copy(u.center),u.trailReady=!0;return}let f=l.length>1?d/(l.length-1):1,p=o?1-f:f;if(p<=.001){u.trail.copy(u.center);return}let y=BM.subVectors(u.trail,u.center);y.clampLength(0,a),u.trail.lerp(u.center,h),u.center.addScaledVector(y,r*p),u.center.addScaledVector(c,-i*.012*p)})},Lr=()=>[new F,new F]});function Wp(n,e,t,i=0){let s=Math.sin(i),r=Math.cos(i),o=0,a=0,l=0;for(let d of vc){let f=e+s*d,p=t+r*d,y=n(f,p);o+=y/vc.length,a+=y*d,l+=(n(f+r*Zo,p-s*Zo)-n(f-r*Zo,p+s*Zo))/(Zo*2)/vc.length}let c=o-HM,h=n(e,t)+GM,u=(c+h-Math.hypot(c-h,VM))/2;return Object.freeze({height:u,pitch:Math.atan(a/kM),roll:Math.atan(l)})}var vc,kM,Zo,HM,GM,VM,Xp=Un(()=>{vc=Object.freeze([-2.4,-1.2,0,1.2,2.4]),kM=vc.reduce((n,e)=>n+e*e,0),Zo=.45,HM=.05,GM=.05,VM=.06});function qp(n){let e=Number(n.radius)||2.5,t=Number(n.id)||0,i=[],s=(a,l,c,h)=>{let u=(a==="pine"?WM:XM)*l,d=Math.max(0,e-u)*c;i.push(Object.freeze({type:a,size:l,turn:ln(t,i.length+20)*Math.PI*2,x:Math.cos(h)*d,z:Math.sin(h)*d*.85}))},r=(a,l)=>(a>0?0:Math.PI)+(ln(t,l)-.5)*1.1,o=ln(t,0)*Math.PI*2;return n.variant==="rock-garden"?(s("rock",.7+ln(t,1)*.15,.15,o),s("rock",.42+ln(t,2)*.3,1,r(1,3)),s("rock",.42+ln(t,4)*.3,1,r(-1,5)),s("rock",.36+ln(t,6)*.26,.8,Math.PI/2+(ln(t,7)-.5)),ln(t,8)>.45&&s("rock",.34+ln(t,9)*.22,.85,-Math.PI/2+(ln(t,10)-.5))):(s("pine",1.1+ln(t,1)*.22,.12,o),s("pine",.58+ln(t,2)*.3,1,r(1,3)),s("pine",.58+ln(t,4)*.3,1,r(-1,5)),ln(t,6)>.4&&s("pine",.5+ln(t,7)*.22,.9,Math.PI/2*(ln(t,8)>.5?1:-1)),s("rock",.48+ln(t,9)*.26,.95,(ln(t,10)>.5?1:-1)*(.9+ln(t,11)*.5))),Object.freeze(i)}var Jo,Mc,Eu,Tu,WM,XM,ln,Au=Un(()=>{Jo=Object.freeze({halfLength:Object.freeze([5,6]),clearance:.5,rootPlate:Object.freeze({width:.7,clearance:1.15})}),Mc=Object.freeze({halfLength:Object.freeze([4,5]),stumpWidth:.8,restWidth:1.9}),Eu=Object.freeze({radius:Object.freeze([2.5,3.1]),clearance:6}),Tu=Object.freeze({radius:Object.freeze([2,2.5]),clearance:1}),WM=1.16,XM=1.09,ln=(n,e)=>{let t=Math.sin(n*127.1+e*311.7+31.37)*43758.5453;return t-Math.floor(t)}});function KM(n={},e=void 0){let t=Qt(n.heading),i=Qt(e,Qt(n.boardYaw,t)),s=Qt(n.speed),r=Qt(n.velocity?.across,Math.sin(t)*s),o=Qt(n.velocity?.downhill,Math.cos(t)*s),a=Object.freeze([Math.sin(i),Math.cos(i)]),l=Object.freeze([Math.cos(i),-Math.sin(i)]);return Object.freeze({along:r*a[0]+o*a[1],sideways:r*l[0]+o*l[1],nose:a,toe:l})}function Ru(n={},e={}){let t=Yp[n.surface]??Yp.groomed;if(Qt(n.air)>.08||n.crashed||t.amount<=0)return $M;let i=KM(n,e.boardYaw),s=Qt(e.boardRoll),r=Math.abs(s)>.06?-Math.sign(s)*Wi(Qt(n.skid),0,1)*Math.abs(i.along)*.3:0,o=i.sideways+r,a=Math.abs(o),l=Wi((a-qM)/YM,0,1),c=Wi(Math.max(Math.abs(s),l*.5)/.9,0,1),h=Math.sign(o)||1,u=Math.abs(s)>.06?Math.sign(s):-h,d=Wi((Math.abs(s)-.25)/.6,0,1)*Wi((Math.abs(i.along)-8)/18,0,1)*(1-l);return Object.freeze({rate:ZM*t.amount*l*(.45+c*.55),tailRate:JM*t.amount*d,edge:u,way:h,tailEnd:i.along<0?-1:1,lift:(a*(.06+c*.2)+l*.5+Math.abs(i.along)*Wi(Math.abs(s)/.9,0,1)*.1*(d+Math.min(1,Math.abs(r)/3)))*t.lift,throwSpeed:a*(.35+c*.25),carry:.06+.34*Wi(Math.abs(r)/Math.max(a,.01),0,1),life:.3+t.hang*.8,size:.08+t.grain*.26,along:i.along,nose:i.nose,toe:i.toe})}function Jp(n,e=Math.random){let t=n.rate+n.tailRate,i=t>0&&e()<n.tailRate/t,s=()=>e()*2-1,r,o,a,l;return i?(r=[n.edge*Ws.width/2,.07,n.tailEnd*(Ws.length/2-e()*.37)],o=-n.edge*(1.2+e()*2.4)*(.5+Math.abs(n.along)/25),a=n.along*(.35+e()*.3),l=n.lift*(.5+e()*.9)):(r=[n.edge*Ws.width/2,.07,s()*(Ws.length/2-.05)],o=n.way*n.throwSpeed*(.6+e()*.7),a=n.along*(n.carry??.06)*(.5+e())+s()*n.throwSpeed*.12,l=n.lift*(.45+e()*1.1)+.2),Object.freeze({local:Object.freeze(r),velocity:Object.freeze({across:n.toe[0]*o+n.nose[0]*a,up:l,downhill:n.toe[1]*o+n.nose[1]*a}),...QM(n,e(),e(),e())})}function Kp(n=700){let e=[],t=0;return Object.freeze({emit(i,s,r){t=Math.min(t+Math.max(0,i)*Math.max(0,s),n);let o=0;for(;t>=1-1e-9&&e.length<n;){let a=r();e.push({...a,age:0,floor:Qt(a.floor,a.y-.2)}),t-=1,o+=1}return e.length>=n&&(t=Math.min(t,1)),o},particles:()=>e,reset(){e=[],t=0},step(i){if(!(i>0))return;let s=[];for(let r of e){if(r.age+=i,r.age>=r.life)continue;let o=r.heavy?Zp.clump:Zp.fine,a=Math.exp(-o.drag*i);r.vx*=a,r.vz*=a,r.vy=r.vy*a-eS*o.weight*i,r.x+=r.vx*i,r.y+=r.vy*i,r.z+=r.vz*i,!(r.y<r.floor&&r.vy<0)&&s.push(r)}e=s}})}function tS(n,e){let t=Qt(n)-Qt(e);return(Ws.width*Math.abs(Math.cos(t))+Ws.length*Math.abs(Math.sin(t)))/2}function $p({reach:n=150,spacing:e=.3}={}){let t=[],i=!0,s=-1/0;return Object.freeze({points:()=>t,reset(){t=[],i=!0,s=-1/0},update(r={},o=void 0){let a=Qt(r.position?.across),l=Qt(r.position?.downhill);if(l<s-5&&(t=[]),s=l,Qt(r.air)>.05||r.crashed){i=!0;return}let c=t.at(-1);if(c&&!i&&Math.hypot(a-c.across,l-c.downhill)<e)return;let h=Qt(r.heading),u=Qt(r.speed),d=Math.atan2(Qt(r.velocity?.across,Math.sin(h)*u),Qt(r.velocity?.downhill,Math.cos(h)*u));t.push(Object.freeze({across:a,downhill:l,halfWidth:tS(Qt(o,Qt(r.boardYaw,h)),d),deep:nS[r.surface]??.3,starts:i||!c})),i=!1;let f=0;for(;f<t.length&&t[f].downhill<l-n;)f+=1;f>0&&(t=t.slice(f))}})}function Cu(n){let e=Math.max(.05,Qt(n,Ws.width/2)),t=i=>[{at:i*e*.45,lift:.02,tone:"floor",alpha:.6},{at:i*e,lift:.022,tone:"wall",alpha:.58},{at:i*(e+.16),lift:.06,tone:"berm",alpha:.42},{at:i*(e+.37),lift:.03,tone:"snow",alpha:0}];return Object.freeze([...t(-1).reverse(),...t(1)].map(i=>Object.freeze(i)))}function jp(n,e,t,i,s,r){let o=Wi(s,0,1),a=Wi(r,0,1);return o+a<=1?n+(e-n)*o+(t-n)*a:i+(t-i)*(1-o)+(e-i)*(1-a)}var Ws,Wi,Qt,Yp,qM,YM,ZM,JM,$M,jM,QM,eS,Zp,nS,Qp=Un(()=>{Ws=Object.freeze({length:1.94,width:.4}),Wi=(n,e,t)=>Math.min(t,Math.max(e,n)),Qt=(n,e=0)=>Number.isFinite(n)?n:e,Yp=Object.freeze({powder:Object.freeze({amount:1,hang:1,lift:1,grain:1}),chop:Object.freeze({amount:.75,hang:.8,lift:.9,grain:.9}),slush:Object.freeze({amount:.6,hang:.45,lift:.6,grain:1.1}),groomed:Object.freeze({amount:.32,hang:.4,lift:.5,grain:.55}),ice:Object.freeze({amount:.05,hang:.2,lift:.3,grain:.3}),rail:Object.freeze({amount:0,hang:0,lift:0,grain:0})}),qM=.8,YM=9,ZM=320,JM=150;$M=Object.freeze({rate:0,tailRate:0,edge:1,way:1,tailEnd:1,lift:0,throwSpeed:0,carry:0,life:0,size:0,along:0,nose:Object.freeze([0,1]),toe:Object.freeze([1,0])});jM=.32,QM=(n,e,t,i)=>i<jM?{heavy:!0,life:n.life*(.28+e*.3),size:n.size*(.2+t*.22)}:{heavy:!1,life:n.life*(.7+e*.8),size:n.size*(.7+t*.8)},eS=9.81,Zp=Object.freeze({clump:Object.freeze({drag:.5,weight:1}),fine:Object.freeze({drag:2.5,weight:.5})});nS=Object.freeze({powder:1,chop:.7,slush:.55,groomed:.3,ice:.05,rail:0})});function em({misalign:n,impact:e,meter:t}){return t>=100||n>bc&&e>iS?"crash":n>=Sc&&e>Iu?"sketchy":"clean"}var Sc,bc,Iu,iS,wc,Pu=Un(()=>{Sc=Math.PI/9,bc=Math.PI*7/18,Iu=1.2,iS=3.3,wc=.45});function Xs(n){let e=dm(n)*rS;return Object.freeze({min:sS+e,max:Nu+e})}function Ou(n){let e=ye(n,0),t=Fe(e,0,Ec),i=lm*(t**2/(2*Ec)+Math.max(0,e-Ec));return-.36*e-i+.2/.024*(Math.cos(e*.024-.3)-Math.cos(-.3))+.03/.061*(Math.cos(e*.061)-1)}function Ms(n={},e="groomed"){let t=ye(n.across,0),i=ye(n.downhill,0),s=om[e]??om.groomed,r=(h,u)=>AS(h,u)*s.amplitude,o=.08,a=r(t,i),l=(r(t,i+o)-r(t,i-o))/(o*2),c=(r(t+o,i)-r(t-o,i))/(o*2);return Object.freeze({height:a,roll:c,roughness:s.roughness*(.65+Fe((Math.abs(l)+Math.abs(c))*.9,0,.35)),slope:l})}function qs(n={}){let e=n.position??{},t=ye(n.heading,0),i=Math.max(0,ye(n.speed,8)),s=n.velocity,r=s?{across:ye(s.across,0),downhill:ye(s.downhill,i)}:RS(i,t),o=Math.hypot(r.across,r.downhill),a=s?Math.atan2(r.across,r.downhill):t,l=!!n.switchRiding,c=ye(n.boardYaw,a+(l?Math.PI:0)),h=Fu[n.surface]?n.surface:"groomed",u=Ms(e,h),d=n.grounded===void 0?ye(n.air,0)<=0:!!n.grounded;return Ac({air:Math.max(0,ye(n.air,0)),airtime:Math.max(0,ye(n.airtime,0)),boardLightness:Fe(ye(n.boardLightness,0),0,1),boardOffset:ye(n.boardOffset,mn(c-a-(l?Math.PI:0))),boardRotation:ye(n.boardRotation,c),boardYaw:c,bodyHeave:ye(n.bodyHeave,u.height),bumpImpact:Fe(ye(n.bumpImpact,0),0,1),butter:Fe(ye(n.butter,0),0,1),butterHold:Math.max(0,ye(n.butterHold,0)),carveQuality:Fe(ye(n.carveQuality,0),0,1),chatter:Fe(ye(n.chatter,0),0,1),compression:Fe(ye(n.compression,0),0,1),crouchAmount:Fe(ye(n.crouchAmount,0),0,1),crouchHeld:!!n.crouchHeld,crouchPressedAge:Math.max(0,ye(n.crouchPressedAge,10)),crashed:!!n.crashed,crashReason:n.crashReason??null,crashSpeed:Math.max(0,ye(n.crashSpeed,0)),crashAngularVelocity:ye(n.crashAngularVelocity,0),crashSpin:ye(n.crashSpin,0),crashTimer:Math.max(0,ye(n.crashTimer,0)),edge:Fe(ye(n.edge,0),-1,1),elapsed:Math.max(0,ye(n.elapsed,0)),flickBrake:Math.max(0,ye(n.flickBrake,0)),flickRecovery:Math.max(0,ye(n.flickRecovery,0)),frontEdge:Fe(ye(n.frontEdge,n.edge??0),-1,1),frontFootPressure:Fe(ye(n.frontFootPressure,.58),0,1),gForce:Math.max(0,ye(n.gForce,0)),gripLoad:Fe(ye(n.gripLoad,1),hm,um),grounded:d,heading:a,hillRate:Number.isFinite(n.hillRate)?n.hillRate:null,impactMeter:Fe(ye(n.impactMeter,0),0,100),landingImpact:Math.max(0,ye(n.landingImpact,0)),landingDrift:Math.max(0,ye(n.landingDrift,0)),lean:Fe(ye(n.lean,n.edge??0),-1,1),legOffset:Fe(ye(n.legOffset,0),-xn,Wn),load:Math.max(0,ye(n.load,d?1:0)),noseFloat:Fe(ye(n.noseFloat,0),0,1),popCharge:Fe(ye(n.preload,n.popCharge??0),0,1),popArcVelocity:Math.max(0,ye(n.popArcVelocity,0)),popElapsed:Math.max(0,ye(n.popElapsed,0)),popped:!!n.popped,position:{across:ye(e.across,0),downhill:ye(e.downhill,0)},pressAmount:Fe(ye(n.pressAmount,0),-1,1),preload:Fe(ye(n.preload,n.popCharge??0),0,1),preloadReleaseAge:Math.max(0,ye(n.preloadReleaseAge,cm+1)),rearEdge:Fe(ye(n.rearEdge,n.edge??0),-1,1),ride:ye(n.ride,0),skid:Fe(ye(n.skid,0),0,1),slash:Fe(ye(n.slash,0),0,1),slideSpin:ye(n.slideSpin,0),slipAngle:ye(n.slipAngle,mn(c-a)),slopeGrade:Fe(ye(n.slopeGrade,aS),0,.78),speed:o,spinVelocity:ye(n.spinVelocity,0),angularMomentum:ye(n.angularMomentum,ye(n.spinVelocity,0)*1),stanceHeight:Fe(ye(n.stanceHeight,1-Fe(ye(n.crouchAmount,0),0,1)*(1-Tc)),0,1),stance:n.stance==="goofy"?"goofy":"regular",steer:Fe(ye(n.steer,0),-1,1),steerHold:Math.max(0,ye(n.steerHold,0)),stumble:Math.max(0,ye(n.stumble,0)),surface:h,switchRiding:l,takeoffSlip:Fe(ye(n.takeoffSlip,0),0,Math.PI/2),turnRate:ye(n.turnRate,0),tweak:Fe(ye(n.tweak,0),-1,1),terrainHeight:ye(n.terrainHeight,u.height),terrainLaunchCooldown:Math.max(0,ye(n.terrainLaunchCooldown,0)),terrainPitch:ye(n.terrainPitch,u.slope),terrainRoll:ye(n.terrainRoll,u.roll),torsoYaw:ye(n.torsoYaw,a+(l?Math.PI:0)),torsoRotation:ye(n.torsoRotation,a+(l?Math.PI:0)),velocity:r,verticalVelocity:ye(n.verticalVelocity,0),worldHeight:ye(n.worldHeight,fm({across:ye(e.across,0),downhill:ye(e.downhill,0)},h)+Math.max(0,ye(n.air,0))),worldVerticalVelocity:ye(n.worldVerticalVelocity,ye(n.verticalVelocity,0)+r.downhill*(u.slope-gm(ye(e.downhill,0)))+r.across*u.roll),washout:Fe(ye(n.washout,0),0,1)})}function mm(n,e={}){if(n.crashed)return n;let t=Math.sign(n.velocity.across||e.x-n.position.across||n.edge||1);return qs({...n,air:0,angularMomentum:0,compression:1,crashed:!0,crashReason:"hazard",crashSpeed:n.speed,crashAngularVelocity:t*Fe(.7+n.speed*.075,.7,3.4),crashSpin:t,crashTimer:Du,grounded:!0,hillRate:null,legOffset:0,load:1,popArcVelocity:0,popElapsed:0,popped:!1,ride:0,slideSpin:0,stumble:0,takeoffSlip:0,velocity:{across:n.velocity.across*.45,downhill:n.velocity.downhill*.45}})}function _m(n,e={},t=0,i={}){let s=Fe(ye(t,0),0,oS),r=Xs(n.position.downhill),o=Fe(ye(i.slopeGrade,gm(n.position.downhill)),0,.78),a=Fu[i.surface]?i.surface:n.surface,l=Fu[a];if(n.crashed)return CS(n,s,o,a,i);let c=Fe(ye(e.carve,0),-1,1),h=Fe(ye(e.steer,0),-1,1),u=Fe(ye(e.crouch,0),0,1),d=Fe(ye(e.stretch,0),0,1),f=Fe(ye(e.press,0),-1,1),p=n.grounded??n.air<=0,y=u>.5,m=y&&!n.crouchHeld?0:n.crouchPressedAge+s,g=y?0:n.crouchHeld?s:n.preloadReleaseAge+s,v=am(n.stanceHeight,p?1-(1-Tc)*u:y?0:d>.5?1:n.stanceHeight,(p?1-Tc:1)*s/lS),M=Fe((1-v)/(1-Tc),0,1),S=p?Fe(n.preload+s*(y?1/cS:g<=cm?0:-1/hS),0,1):n.preload,T=n.pressAmount+(f-n.pressAmount)*Xn(7,s),x=p&&n.stumble>0,_=n.lean+(c-n.lean)*Xn(x?3.15:6.3,s),E=_*(.75+M*.25),C=E*(n.stance==="goofy"?-1:1)>=0,I=n.frontEdge+(E-n.frontEdge)*Xn(C?10.8:8.8,s),R=n.rearEdge+(E-n.rearEdge)*Xn(C?6.1:5.1,s),P=I*.58+R*.42,B=Math.abs(P),L=Math.sign(P)!==Math.sign(n.edge)&&Math.abs(n.edge)>.015&&B>.015,G={across:Math.cos(n.boardYaw),downhill:-Math.sin(n.boardYaw)},X=n.velocity.across*G.across+n.velocity.downhill*G.downhill,V=p&&a!=="powder"&&a!=="rail"&&(L&&Math.sign(P)===Math.sign(X)||Math.sign(c)!==Math.sign(n.edge)&&Math.sign(c)===Math.sign(X)&&Math.abs(n.edge)>.15)&&Math.abs(X)>3.8&&n.speed>16&&Math.abs(h)<.05&&n.flickRecovery<=0,ne=p&&a==="rail"&&B>.22;if(V||ne){let It={across:n.velocity.across*.62,downhill:n.velocity.downhill*.62};return Ac({...n,compression:1,crashed:!0,crashReason:ne?"rail-edge":"edge-catch",crashSpeed:n.speed,crashAngularVelocity:(Math.sign(X||P)||1)*Fe(.6+Math.abs(X)*.18,.6,3.8),crashSpin:Math.sign(X||P)||1,crashTimer:Du,edge:P,elapsed:n.elapsed+s,frontEdge:I,gForce:1.6,lean:_,position:{across:n.position.across+It.across*s,downhill:n.position.downhill+It.downhill*s},rearEdge:R,skid:1,slopeGrade:o,speed:Math.hypot(It.across,It.downhill),surface:a,velocity:It})}let W={across:n.position.across+n.velocity.across*s,downhill:n.position.downhill+n.velocity.downhill*s},j=Ms(W,a),te=s>0?(j.height-n.terrainHeight)/s:0,Ie=p?Fe(Math.abs(te)*(.09+n.speed*.004)*j.roughness*(1-M*.8),0,1):0,Ue=n.bumpImpact+(Ie-n.bumpImpact)*Xn(Ie>n.bumpImpact?18:9,s),Q=Fe(j.height,n.bodyHeave-.4,n.bodyHeave+.4),Ee=n.bodyHeave+(Q-n.bodyHeave)*Xn(3.4,s),ve=Fe((a==="powder"?.43:.54)-T*.24+Math.abs(c-n.lean)*.17,.16,.84),U=a==="powder"&&p?Fe(n.speed/24*.7+(1-ve)*.9-.24,0,1):0,Y=Math.abs(h)>.05?Math.sign(h)===Math.sign(n.steer)?n.steerHold+s:s:0,ee=p&&u>.62&&Math.abs(h)>.3,Z=n.butter>.5&&Math.abs(n.steer)>.3,K=ee?n.butterHold+s:0,le=ee?1:0,xe=n.butter+(le-n.butter)*Xn(le>n.butter?12:10,s),ge=p&&!ee&&Math.abs(h)>.05&&Math.sign(h)!==Math.sign(n.steer),Le=ge?.1:n.flickBrake,we=Math.min(s,Le);Le=Math.max(0,Le-s);let We=ge?1:n.boardLightness*Math.exp(-5*s),Se=Math.max(0,n.flickRecovery-s);Math.abs(h)<.05&&Math.abs(n.steer)>.05&&(Se=.3);let _e=n.boardOffset,Ye=Math.max(0,n.landingDrift-s),Ke=n.switchRiding,st=p?n.slideSpin*Math.exp(-ES*s):0;p&&(_e+=n.slideSpin*s);let ft=(x?yS:xS)*(1-Fe(Math.abs(n.slideSpin),0,1))*s*(Ye>0?.13:1);if(p&&ee){let It=Math.sign(h)*(K<SS?MS:Math.PI),nn=(4.2+Math.abs(T)*.5)*s;_e+=Fe(It-_e,-nn,nn)}else if(p&&Z&&Math.abs(h)<.05){let It=Math.round(_e/Math.PI);Math.abs(It)%2===1&&(Ke=!Ke),_e-=It*Math.PI,_e-=Fe(_e,-9.2*s,9.2*s)}else if(p&&Math.abs(h)>.05){let It=Fe((Y-.08)/.22,0,1),nn=Math.sign(h)*(n.stance==="goofy"?-1:1)*(Ke?-1:1)<0,In=h*(.92+It*.48)*(nn?wS:1),wn=2.1+7.1*We*(1-B*.55-M*.35);_e+=Fe(In-_e,-wn*s,wn*s)}else p&&(_e-=Fe(_e,-ft,ft));let D=Math.max(n.speed,.001),pt={across:n.velocity.across/D,downhill:n.velocity.downhill/D},tt={across:pt.downhill,downhill:-pt.across},rt=18-B*12,fe=B*D**2/rt*(1+M*.3)*(n.impactMeter>70?.72:1),bt=p?n.gripLoad:1,k=vs*l.edgeGrip*(.6+B*1.6)*(1+M*.3)*Math.max(1,bt),qe=p&&a!=="rail"&&fe>0?Fe((fe-k)/fe,0,1):0,A=1-Fe((Math.abs(n.heading)-1.05)/.38,0,1),b=p&&a!=="rail"?Math.sign(P)*Math.min(fe,k)*A:0,z=p&&!ee&&a!=="rail"?Fe(-X*l.baseGrip*(.12+Fe((Y-.16)/.32,0,1)*.08)*(1+M*.3),-2.6,2.6):0,ce=Fe((Y-.14)/.3,0,1),oe=p&&!ee?ce*(1.4+Math.abs(_e)*1.5)*l.skid:0,Te=a==="powder"?1-U:0,ue=p&&j.slope<-.05&&n.crouchAmount>M&&!ee?(n.crouchAmount-M)*1.4*Fe(-j.slope/.15,0,1):0,se=p?l.drag*(.22+Te*.24+Math.abs(T)*.05)*bt:0,re=p?n.speed**2*.0032*(1-M*.35):0,Me=p&&!ee&&we>0&&s>0?n.speed*.06*we/(.1*s):0,N=se+re+oe+Me,ae=p?{across:tt.across*b+G.across*z-pt.across*N-vs*j.roll*.18,downhill:vs*Math.sin(o)+tt.downhill*b+G.downhill*z-pt.downhill*N}:{across:0,downhill:0},J=p?{across:n.velocity.across+ae.across*s+pt.across*ue,downhill:n.velocity.downhill+ae.downhill*s+pt.downhill*ue}:{...n.velocity},de=Math.hypot(J.across,J.downhill);if(p&&(de<r.min||de>r.max*(1-M*.1))){let It=Fe(de,r.min,r.max*(1-M*.1)),nn=It/Math.max(de,.001);J={across:J.across*nn,downhill:J.downhill*nn},de=It}let pe=Math.atan2(J.across,J.downhill),Ae=p&&s>0?mn(pe-n.heading)/s:n.turnRate,ke=p?mn(pe+(Ke?Math.PI:0)+_e):n.boardYaw,Qe=p?0:n.angularMomentum,he=p?0:n.spinVelocity,$e=ye(e.jump,0)>0,ht=!p&&!n.popped&&n.airtime>0&&n.airtime<Lu,Ne=$e&&(p||ht),St={across:n.position.across+J.across*s,downhill:n.position.downhill+J.downhill*s},zt=(It,nn)=>pm({across:It,downhill:nn},a,i),Sn=zt(n.position.across,n.position.downhill),$s=zt(St.across,St.downhill),Ti=Vi(zt,n.position.across,n.position.downhill),bs=Vi(zt,St.across,St.downhill),Zn=s>0?(bs-Ti)/s:ye(n.hillRate,0),ws=Zn/Math.max(de,.001),yn=ye(i.timeToLip,1/0),ti=ye(i.lipDistance,1/0),js=yn>=0&&yn<=.1||ti>=0&&ti<=de*.1,Ki=yn>=0&&yn<1/0||ti>=0&&ti<1/0,$i=p&&js?1.15:1,Es=n.preload,Ai=Ne?(tm+(dS-tm)*Es)*$i:0,bn=n.popped,ni=p?{leg:n.legOffset,onSnow:!0,ride:n.ride,velocity:Number.isFinite(n.hillRate)?n.worldVerticalVelocity:Zn}:{height:n.worldHeight,leg:n.legOffset,onSnow:!1,velocity:n.worldVerticalVelocity};if(Ne){let It=p?Fe(Ti+ye(n.ride,0),Sn-xn,Sn+Wn):n.worldHeight,nn=fS*2*Ai/vs,In=(Vi(zt,n.position.across+J.across*nn,n.position.downhill+J.downhill*nn)-It)/nn,wn=p?Ki?Ai:0:n.airtime<=uS?Ai*.5:0;ni={height:It,leg:p?It-Sn:n.legOffset,onSnow:!1,velocity:Math.max(In+Ai,ni.velocity+wn)};let Qi=Math.abs(h)>.05?h:c*bS;Qe=Fe(Qi*(2.6+Es*1.5)+Ae*.12,-6,6),S=0,bn=!0}let Ts=Zn-ni.velocity,Qs=!ni.onSnow&&!y&&Ts>.5&&n.air<Ts*TS,kr=bn||n.airtime>=Lu,vt=wp(ni,{carryFrom:Ti,carryTo:bs,snowFrom:Sn,snowTo:$s},{airTarget:Qs?.2:kr?y?_S:gu:ni.leg,soak:y?1:0},s),ii=!p,Ri=ii&&!!vt.touchdown,w=vt.air,O=vt.onSnow?0:ii?n.airtime+s:s,$=vt.height,H=vt.velocity,q=vt.onSnow?0:vt.velocity-Zn,Ce=am(n.compression,vt.onSnow?Fe(-vt.leg/xn,0,1):0,mS*s),ze=n.landingImpact*Math.exp(-4*s),Re=Math.max(0,n.impactMeter-(5+8*(1-Fe(de/Nu,0,1)))*s+(p?Ue*2.4*s:0)),De=!1,Xe=null,ot=0,_t=0,He=0,mt=0,me=n.skid;if(ii||Ne||vt.liftoff){ii&&Math.abs(h)>.05&&Math.sign(h)!==Math.sign(n.steer)&&(Qe=Fe(Qe+h*.22,-6,6)),ii&&(Qe=Fe(Qe+c*.08*s,-6,6));let It=.6+v*.4,nn=Zn-n.worldVerticalVelocity,In=(Math.sqrt(nn**2+2*vs*n.air)-nn)/vs;if(ii&&nn>0&&In<pS&&Math.abs(h)<.05){let wn=Math.max(In,.05),Qi=Qe/It+c*rm,es=mn(ke+Qi*wn-pe),As=Math.abs(es)>Math.PI/2?es-Math.sign(es)*Math.PI:es;Qe=Fe(Qe+Fe(-As/wn,-nm*s,nm*s)*It,-6,6)}he=Qe/It,ke=mn(ke+(he+(ii?c*rm:0))*s)}let Ge=vt.onSnow?Math.max(0,n.stumble-s):0,Ze=0,wt=Ri?vt.touchdown.closing/Math.hypot(1,ws):0,Oe=Ri&&!n.popped&&n.airtime<Lu&&wt<Iu;if(Ri&&!Oe){let It=Math.abs(mn(ke+n.tweak*1.35-pe)),nn=Math.min(It,Math.PI-It),In=n.popped?0:n.takeoffSlip,wn=Fe(Math.max(0,nn-In)+Math.abs(he)*.04,0,Math.PI/2),Qi=y&&m<=.12,es=Qi?.4:y?.15:0;ze=wt*sm*(1+1.5*Math.sin(wn))*(1-es),Re=Fe(Re+Math.max(0,ze-im*sm),0,100),Ke=It>Math.PI/2;let As=em({impact:wt,meter:Re,misalign:wn});if(As==="crash")De=!0,Xe=wn>bc?"landing-edge":"impact-overload",ot=Math.max(de,wt),He=Math.sign(mn(ke-pe))||1,_t=He*Fe(Math.abs(he)+wt*.16+wn*1.1,.55,4.2),mt=Du;else{let ta=1-Fe(gS*l.drag*Math.max(0,wt-im)/Math.max(de,.001),0,.5);if(As==="sketchy"){let ud=Fe((wn-Sc)/(bc-Sc),0,1);me=Math.max(me,.35+ud*.45),Se=.3,Ge=wc,ta*=1-ud*.24}else Qi&&(S=.5);let na=Xs(St.downhill).min,ts=Math.max(Math.min(de,na),de*ta),rn=mn(ke-(Ke?Math.PI:0)),On=ts/Math.max(de,.001),Rs=J.across*On,ad=J.downhill*On,ia={across:Math.sin(rn),downhill:Math.cos(rn)},sa={across:Math.cos(rn),downhill:-Math.sin(rn)},ld=Rs*ia.across+ad*ia.downhill,cd=Rs*sa.across+ad*sa.downhill,hd=As==="clean"?0:.75;J={across:ia.across*ld+sa.across*cd*hd,downhill:ia.downhill*ld+sa.downhill*cd*hd},de=Math.hypot(J.across,J.downhill),pe=Math.atan2(J.across,J.downhill),Ze=Fe(he*vS,-1.5,1.5)}_e=mn(ke-pe-(Ke?Math.PI:0)),Ye=Math.max(Ye,Fe(Math.abs(_e)*.38+Math.abs(he)*.08,0,.7))}let Zt=Math.abs(mn(ke-pe)),gt=vt.onSnow?0:ii?n.takeoffSlip:Math.min(Zt,Math.PI-Zt);vt.onSnow&&(Qe=0,he=0,bn=!1);let si=mn(ke-pe),en=p?Fe(Math.abs(_e)/1.5*(.3+ce*.4)*(1-(Math.sign(P)===Math.sign(h)?B*.35:0))+qe*.6,0,.95):0;me=Math.max(me,n.skid+(en-n.skid)*Xn(10,s)),p&&en<n.skid&&(me=Math.max(0,n.skid+(en-n.skid)*Xn(10,s)));let ji=p&&a!=="rail"?Fe(B*1.6*(1-qe*.7)*(1-Fe(Math.abs(_e)/.7,0,1)*.85),0,1):0,Dt=p?Fe((ge?1:0)+Math.abs(h)*me*.5,0,1):0,Jt=ge?1:n.slash+(Dt-n.slash)*Xn(Dt>n.slash?28:11,s),xt=p?Fe(j.roughness*(.12+de/Nu*.38)+B*(1-l.edgeGrip)*.55,0,1):0,Pt=p&&Ye>.01,tn=mn(w>0?ke-he*.1:Pt?ke:pe+(Ke?Math.PI:0)),Ft=mn(n.torsoYaw+mn(tn-n.torsoYaw)*Xn(w>0?12:Pt?2.4:5,s)),Wt=n.boardRotation+mn(ke-n.boardYaw),Cn=n.torsoRotation+mn(Ft-n.torsoYaw),Ci=w>0&&(bn||Y<=O+1e-9)?h:0,ea=n.tweak+(Ci-n.tweak)*Xn(Math.abs(Ci)>Math.abs(n.tweak)?18:14,s);return Ac({air:w,airtime:O,boardLightness:We,boardOffset:_e,boardRotation:Wt,boardYaw:ke,bodyHeave:Ee,bumpImpact:Ue,butter:xe,carveQuality:ji,chatter:xt,compression:Ce,crouchAmount:M,crouchHeld:y,crouchPressedAge:m,crashed:De,crashReason:Xe,crashSpeed:ot,crashAngularVelocity:_t,crashSpin:He,crashTimer:mt,edge:P,elapsed:n.elapsed+s,flickBrake:Le,flickRecovery:Se,frontEdge:I,frontFootPressure:ve,gForce:Fe(Math.abs(b)/vs,0,1.8),gripLoad:vt.onSnow?Fe(n.gripLoad+(vt.load-n.gripLoad)*Xn(10,s),hm,um):1,grounded:vt.onSnow,heading:pe,hillRate:vt.onSnow?s>0?Zn:n.hillRate:null,impactMeter:Re,landingImpact:ze,landingDrift:Ye,lean:_,legOffset:vt.leg,load:vt.load,noseFloat:U,popCharge:S,popArcVelocity:0,popElapsed:0,popped:bn,position:St,pressAmount:T,preload:S,preloadReleaseAge:g,rearEdge:R,ride:vt.onSnow?vt.ride:0,skid:me,slash:Jt,slideSpin:Ri&&!Oe?Ze:st,slipAngle:si,slopeGrade:o,speed:de,angularMomentum:Qe,spinVelocity:he,stance:n.stance,stanceHeight:v,steer:h,steerHold:Y,butterHold:K,stumble:Ge,surface:a,switchRiding:Ke,takeoffSlip:gt,turnRate:Ae,tweak:ea,terrainHeight:j.height,terrainLaunchCooldown:0,terrainPitch:j.slope,terrainRoll:j.roll,torsoYaw:Ft,torsoRotation:Cn,velocity:J,verticalVelocity:q,worldHeight:$,worldVerticalVelocity:H,washout:qe})}var sS,Nu,Ec,rS,lm,oS,vs,aS,Du,Tc,lS,cS,hS,cm,uS,tm,dS,fS,Lu,pS,nm,mS,hm,um,im,gS,sm,_S,rm,xS,yS,vS,MS,SS,bS,wS,ES,TS,Fu,om,Fe,ye,dm,mn,Xn,am,AS,Ac,RS,fm,pm,gm,CS,Rc=Un(()=>{Pu();qo();sS=12,Nu=34,Ec=1200,rS=10,lm=.12,oS=1/20,vs=9.81,aS=.34,Du=2,Tc=.45,lS=.15,cS=.5,hS=.15,cm=1,uS=.08,tm=4,dS=6.4,fS=.7,Lu=.25,pS=.4,nm=10,mS=12,hm=.6,um=1.6,im=4.5,gS=.08,sm=2.5,_S=-.3,rm=.35,xS=9.2,yS=3.2,vS=.5,MS=1.15,SS=1.8,bS=.5,wS=.84,ES=8,TS=.28,Fu=Object.freeze({groomed:Object.freeze({baseGrip:1,drag:1,edgeGrip:1,skid:1}),ice:Object.freeze({baseGrip:.16,drag:.45,edgeGrip:.25,skid:.7}),powder:Object.freeze({baseGrip:.7,drag:1.85,edgeGrip:.76,skid:1.12}),slush:Object.freeze({baseGrip:.85,drag:1.8,edgeGrip:.74,skid:1.35}),chop:Object.freeze({baseGrip:.82,drag:1.3,edgeGrip:.82,skid:1.2}),rail:Object.freeze({baseGrip:.02,drag:.3,edgeGrip:.02,skid:.3})}),om=Object.freeze({groomed:Object.freeze({amplitude:.055,roughness:.2}),ice:Object.freeze({amplitude:.012,roughness:.07}),powder:Object.freeze({amplitude:.34,roughness:.95}),slush:Object.freeze({amplitude:.14,roughness:.55}),chop:Object.freeze({amplitude:.24,roughness:.9}),rail:Object.freeze({amplitude:0,roughness:0})}),Fe=(n,e,t)=>Math.min(t,Math.max(e,n)),ye=(n,e)=>Number.isFinite(n)?n:e,dm=n=>Fe(Math.max(0,ye(n,0))/Ec,0,1);mn=n=>Math.atan2(Math.sin(n),Math.cos(n)),Xn=(n,e)=>1-Math.exp(-n*e),am=(n,e,t)=>n+Fe(e-n,-t,t),AS=(n,e)=>Math.sin(e*.38+n*.17)*.45+Math.sin(e*1.07-n*.42+.8)*.3+Math.sin(e*2.31+n*.77+1.7)*.15+Math.sin(e*.11+n*1.6)*.1;Ac=n=>Object.freeze({...n,position:Object.freeze({...n.position}),velocity:Object.freeze({...n.velocity})}),RS=(n,e)=>({across:Math.sin(e)*n,downhill:Math.cos(e)*n}),fm=(n,e)=>{let t=n.downhill;return Ou(t)+Ms(n,e).height},pm=(n,e,t)=>typeof t.surfaceHeight=="function"?t.surfaceHeight(n.across,n.downhill,e):fm(n,e);gm=n=>.36+lm*dm(n)+Math.sin(n*.024-.3)*.2+Math.sin(n*.061)*.03,CS=(n,e,t,i,s)=>{let o=Math.exp(-(i==="ice"?.5:i==="powder"?3.4:1.9)*e),a={across:n.velocity.across*o,downhill:n.velocity.downhill*o+vs*Math.sin(t)*e},l={across:n.position.across+a.across*e,downhill:n.position.downhill+a.downhill*e},c=Ms(l,i),h=(v,M)=>pm({across:v,downhill:M},i,s),u=h(l.across,l.downhill),d=Math.hypot(a.across,a.downhill),f=Math.atan2(a.across,a.downhill),p=Math.max(0,n.crashTimer-e),y=p<=0,m=y?0:n.crashAngularVelocity*Math.exp(-(i==="powder"?4.8:i==="ice"?1.6:3.2)*e),g=n.boardYaw;return Ac({...n,air:0,airtime:0,boardRotation:n.boardRotation+mn(g-n.boardYaw),boardYaw:g,boardOffset:0,butter:n.butter*Math.exp(-9*e),bumpImpact:n.bumpImpact*Math.exp(-10*e),carveQuality:0,chatter:n.chatter*Math.exp(-8*e),compression:n.compression*Math.exp(-5*e),crashed:!y,crashReason:y?null:n.crashReason,crashSpeed:y?0:n.crashSpeed,crashAngularVelocity:m,crashSpin:y?0:n.crashSpin,crashTimer:p,edge:y?0:n.edge*Math.exp(-6*e),elapsed:n.elapsed+e,flickBrake:0,flickRecovery:0,gForce:0,gripLoad:1,grounded:!0,heading:f,hillRate:null,impactMeter:Math.max(0,n.impactMeter-25*e),landingImpact:n.landingImpact*Math.exp(-3*e),landingDrift:0,lean:y?0:n.lean*Math.exp(-4*e),legOffset:0,load:1,position:l,popArcVelocity:0,popElapsed:0,popped:!1,angularMomentum:0,pressAmount:0,ride:u-Vi(h,l.across,l.downhill),skid:y?0:1,slash:n.slash*Math.exp(-8*e),slideSpin:0,slipAngle:y?0:mn(n.boardYaw-f),slopeGrade:t,speed:d,stumble:0,surface:i,takeoffSlip:0,terrainHeight:c.height,terrainPitch:c.slope,terrainRoll:c.roll,torsoYaw:n.torsoYaw,velocity:a,verticalVelocity:0,washout:0,worldHeight:u,worldVerticalVelocity:0})}});function Js(n){let e=Math.max(0,Math.floor(Zs(n)));if(Fr.has(e))return Fr.get(e);let t=Xi+e*qi,i=e%2===0?-1:1,s=i*(24-PS+Math.sin(e*1.7)*.25),r=1.2+Math.sin(e*1.7)*.14,o=Object.freeze({id:e,lip:t,start:t-Ys,landingEnd:t+Uu,centerX:s,side:i,height:r});return Fr.set(e,o),Fr.size>32&&Fr.delete(Fr.keys().next().value),o}function Bu(n,e=0,t=0){if(!Number.isFinite(n)||!Number.isFinite(e)||n<0)return null;let i=Math.max(0,Math.round((n-Xi)/qi)),s=Js(i);return Math.abs(n-s.lip)<=t&&Math.abs(e-s.centerX)<=2.4?s:null}function xm(n,e){let t=Bu(e,n,12);return t&&e<=t.lip?t.lip-e:1/0}function zu(n,e){if(!Number.isFinite(n)||!Number.isFinite(e))return 0;let t=Math.max(0,Math.floor((e-Xi+Ys)/qi)),i=Js(t),s=e-i.lip,r=Math.abs(n-i.centerX);if(s<-Ys||s>=Uu||r>=Cc)return 0;let o=1-Or((r-.9)/(Cc-.9)),a;return s<0?a=i.height*((s+Ys)/Ys)**2.35:s<6?a=i.height+(-.35-i.height)*Or(s/6):s<18?a=-.35:a=-.35*(1-Or((s-18)/12)),a*o}function ym(n,e,t,i){let s=Math.max(.05,Zs(t,.5)),r=Math.max(0,Zs(i,0)),o=Math.hypot(n,e*.55),a=s*.85,l=s*1.8;return o<=a?-r*(1-(o/a)**2):o>=l?0:r*.22*Math.sin(Math.PI*(o-a)/(l-a))}function NS(n,e,t="powder"){let i=Zs(n),s=Zs(e),r=Ou(s),o=Math.max(0,Math.abs(i)-24),a=o**1.8*.021+Math.sin(s*.065+i*.12)*o*.025,l=Math.sin(s*.075+i*.095)*.22+Math.sin(s*.19-i*.16)*.085,c=Ms({across:i,downhill:s},t).height;return r+ra(s)*.48+a+l+c}function Ht(n,e,t="powder"){let i=Zs(n),s=Zs(e),r=LS(i,s),o=r>0?(Ms({across:i,downhill:s},"groomed").height-Ms({across:i,downhill:s},t).height)*r:0;return NS(i,s,t)+o+zu(i,s)}function vm(n,e,t="powder"){let s=(Ht(n+.25,e,t)-Ht(n-.25,e,t))/.5,r=(Ht(n,e-.25,t)-Ht(n,e+.25,t))/(.25*2),o=Math.hypot(s,1,r);return Object.freeze({x:-s/o,y:1/o,z:-r/o})}var Zs,IS,Or,Xi,qi,Ys,Uu,Cc,PS,Fr,LS,Ko=Un(()=>{Rc();la();Zs=(n,e=0)=>Number.isFinite(n)?n:e,IS=(n,e,t)=>Math.min(t,Math.max(e,n)),Or=n=>{let e=IS(n,0,1);return e*e*(3-2*e)},Xi=90,qi=82,Ys=28,Uu=30,Cc=3.6,PS=4,Fr=new Map;LS=(n,e)=>{let t=Math.max(0,Math.floor((e-Xi+Ys+3)/qi)),i=Js(t),s=Math.abs(n-i.centerX);if(s>=Cc)return 0;let r=e-i.lip;return(1-Or((s-.9)/(Cc-.9)))*Or((r+Ys+3)/4)*(1-Or((r-Uu+5)/8))}});var Am={};l0(Am,{createMountainWorld:()=>jS,makeCourseEdges:()=>wm,makeHazard:()=>Tm,makeTerrain:()=>bm});function jS(n){let e=new pc({canvas:n,antialias:!0,powerPreference:"high-performance"});e.outputColorSpace=An,e.toneMapping=Do,e.toneMappingExposure=1.03,e.shadowMap.enabled=!0,e.shadowMap.type=Fs,e.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6)),n.dataset.renderMode="webgl",Hu.map=HS(),Hu.needsUpdate=!0;let t=new ao;t.background=new nt(11193305),t.fog=new oo(11849433,220,480);let i=KS();t.add(i);let s=$S();t.add(s),t.add(new Io(15333375,8559787,1.25));let r=new No(16774629,2.15);r.position.set(-40,90,35),r.castShadow=!0,r.shadow.mapSize.set(1024,1024),r.shadow.camera.left=-48,r.shadow.camera.right=48,r.shadow.camera.top=62,r.shadow.camera.bottom=-30,r.shadow.camera.near=.5,r.shadow.camera.far=185,r.shadow.bias=-3e-4,r.target.position.set(0,0,-25),t.add(r,r.target);let o=new Pn(64,1,.08,980);o.rotation.order="YXZ";let a=Gp();t.add(a.group);let l=new Map,c=new Map,h=new Map,u=new Map,d=$p(),f=420,p=Cu(.2),y=Object.freeze({floor:[.3,.47,.59],wall:[.38,.55,.66],berm:[.97,.995,1],snow:[.93,.965,.975]}),m=new WeakMap,g=new kt;g.setAttribute("position",new dn(new Float32Array(f*p.length*3),3)),g.setAttribute("color",new dn(new Float32Array(f*p.length*4),4)),g.setIndex(new dn(new Uint32Array((f-1)*(p.length-1)*6),1)),g.setDrawRange(0,0);let v=new sn(g,new Dn({vertexColors:!0,transparent:!0,depthWrite:!1,side:Kt,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));v.frustumCulled=!1,v.renderOrder=1,t.add(v);let M=700,S=Kp(M),T=new kt;T.setAttribute("position",new dn(new Float32Array(M*3),3)),T.setAttribute("size",new dn(new Float32Array(M),1)),T.setAttribute("fade",new dn(new Float32Array(M),1)),T.setDrawRange(0,0);let x=new uo(T,new jn({transparent:!0,depthWrite:!1,uniforms:{scale:{value:600}},vertexShader:`
      attribute float size;
      attribute float fade;
      uniform float scale;
      varying float vFade;
      void main() {
        vec4 seen = modelViewMatrix * vec4(position, 1.0);
        // Snow hanging right in front of the lens thins out instead of blinding it.
        vFade = fade * smoothstep(1.0, 4.5, -seen.z);
        gl_PointSize = size * scale / max(0.1, -seen.z);
        gl_Position = projectionMatrix * seen;
      }`,fragmentShader:`
      varying float vFade;
      void main() {
        vec2 off = gl_PointCoord - 0.5;
        float edge = dot(off, off) * 4.0;
        if (edge > 1.0) discard;
        // Lit from above: bright on top, the blue of snow shadow underneath.
        vec3 lit = mix(vec3(0.78, 0.86, 0.93), vec3(0.985, 0.995, 1.0),
          smoothstep(0.75, 0.2, gl_PointCoord.y));
        gl_FragColor = vec4(lit, (1.0 - edge) * vFade);
      }`}));x.frustumCulled=!1,x.renderOrder=2,t.add(x);let _=new F,E=!1,C={hazards:[],phase:"idle"},I=0,R=null,P=()=>{let U=Math.max(1,n.clientWidth||window.innerWidth),Y=Math.max(1,n.clientHeight||window.innerHeight);e.setSize(U,Y,!1),o.aspect=U/Y,o.updateProjectionMatrix()};window.addEventListener("resize",P),P();let B=U=>{let Y=Math.floor((U-DS)/hn),ee=Math.ceil((U+ku)/hn);for(let Z=Y;Z<=ee;Z+=1){if(l.has(Z))continue;let K=bm(Z),le=GS(Z),xe=wm(Z);t.add(K.mesh,le,...xe),l.set(Z,{...K,grooves:le,edges:xe})}for(let[Z,K]of l)if(!(Z>=Y&&Z<=ee)){t.remove(K.mesh,K.grooves,...K.edges),K.mesh.geometry.dispose(),K.grooves.geometry.dispose(),K.grooves.material.dispose();for(let le of K.edges)le.geometry.dispose();l.delete(Z)}},L=U=>{let Y=Math.max(0,Math.floor((U-50-Xi)/qi)),ee=Math.max(0,Math.ceil((U+ku-Xi)/qi));for(let Z=Y;Z<=ee;Z+=1){if(u.has(Z))continue;let K=JS(Js(Z));t.add(K),u.set(Z,K)}for(let[Z,K]of u)Z>=Y&&Z<=ee||(t.remove(K),K.traverse(le=>le.geometry?.dispose()),u.delete(Z))},G=(U,Y)=>{let ee=Math.floor(Y/hn),Z=l.get(ee);if(!Z)return 0;let K=Z.acrossSamples,le=0;for(;le<K.length-2&&K[le+1]<U;)le+=1;let xe=cn((U-K[le])/(K[le+1]-K[le]),0,1),ge=cn((Y-ee*hn)/hn*Z.rows,0,Z.rows),Le=Math.min(Z.rows-1,Math.floor(ge)),we=ge-Le,We=K.length,Se=(Ke,st)=>Z.rutOffsets[Ke*We+st],_e=Se(Le,le)*(1-xe)+Se(Le,le+1)*xe,Ye=Se(Le+1,le)*(1-xe)+Se(Le+1,le+1)*xe;return _e*(1-we)+Ye*we},X=(U,Y,ee)=>{let Z=Math.floor(Y/hn),K=l.get(Z);if(!K)return Ht(U,Y,ee);let le=K.acrossSamples,xe=0;for(;xe<le.length-2&&le[xe+1]<U;)xe+=1;let ge=cn((Y-Z*hn)/hn*K.rows,0,K.rows),Le=Math.min(K.rows-1,Math.floor(ge)),we=(We,Se)=>K.baseHeights[We*le.length+Se]+K.rutOffsets[We*le.length+Se];return jp(we(Le,xe),we(Le,xe+1),we(Le+1,xe),we(Le+1,xe+1),(U-le[xe])/(le[xe+1]-le[xe]),ge-Le)},V=()=>{R=null;for(let U of l.values()){let Y=U.mesh.geometry.getAttribute("position"),ee=U.mesh.geometry.getAttribute("color");for(let Z=0;Z<U.baseHeights.length;Z+=1)U.rutOffsets[Z]!==0&&(Y.setY(Z,U.baseHeights[Z]),ee.setXYZ(Z,U.baseColors[Z*3],U.baseColors[Z*3+1],U.baseColors[Z*3+2]));U.rutOffsets.fill(0),Y.needsUpdate=!0,ee.needsUpdate=!0,U.mesh.geometry.computeVertexNormals()}},ne=U=>({powder:.16,chop:.095,slush:.075,groomed:.045,ice:.008,rail:0}[U.surface]??.08)*(.7+cn(U.compression||0,0,1)*.22+cn(U.gForce||0,0,1.5)*.12),W=(U,Y)=>{if(C.phase!=="running"||U.air>.08||U.crashed)return;let ee=U.position.across,Z=U.position.downhill;if(R&&Math.hypot(ee-R.across,Z-R.downhill)<.34)return;R={across:ee,downhill:Z};let K=ne(U),le=Y?Math.sin(Y.yaw):0,xe=Y?Math.cos(Y.yaw):1,ge=.6+cn(U.skid||0,0,1)*.3;for(let[Le,we]of l){if(Z<Le*hn-2||Z>(Le+1)*hn+2)continue;let We=we.mesh.geometry.getAttribute("position"),Se=we.mesh.geometry.getAttribute("color"),_e=we.acrossSamples,Ye=!1;for(let Ke=0;Ke<=we.rows;Ke+=1){let st=Le*hn+Ke/we.rows*hn;if(!(Math.abs(st-Z)>ge*3.4))for(let ft=0;ft<_e.length;ft+=1){let D=_e[ft];if(Math.abs(D-ee)>ge*1.8)continue;let pt=ym(D-ee,st-Z,ge,K),tt=Ke*_e.length+ft,rt=we.rutOffsets[tt],fe=pt<0?Math.min(rt,pt):rt<0?rt:Math.max(rt,pt);if(Y){let qe=D-ee,A=st-Z,b=qe*le+A*xe,z=qe*xe-A*le;if(Math.abs(b)<1.3&&Math.abs(z)<.55){let ce=Y.height-.02+Math.tan(Y.pitch)*b+Math.tan(Y.roll)*z-we.baseHeights[tt];ce<fe&&(fe=Math.max(ce,-.45))}}if(fe===rt)continue;we.rutOffsets[tt]=fe,We.setY(tt,we.baseHeights[tt]+fe);let bt=cn(-fe/.16,0,1),k=cn(fe/.04,0,1);Se.setXYZ(tt,we.baseColors[tt*3]*(1-bt*.13+k*.035),we.baseColors[tt*3+1]*(1-bt*.08+k*.025),we.baseColors[tt*3+2]*(1-bt*.04+k*.02)),Ye=!0}}Ye&&(We.needsUpdate=!0,Se.needsUpdate=!0,we.mesh.geometry.computeVertexNormals())}},j=U=>{let Y=aa(Math.max(0,U-20),ku,{halfWidth:Br}),ee=new Set(Y.map(Z=>Z.index));for(let Z of Y){if(c.has(Z.index))continue;let K=new Bt;for(let le of Z.scenery){let xe=le.kind==="rock"?Yu(le.size):qu(le.size);xe.position.set(le.x,Ht(le.x,le.z),-le.z),xe.rotation.y=Xu(le.z+le.x)*Math.PI*2,K.add(xe)}t.add(K),c.set(Z.index,K)}for(let[Z,K]of c)ee.has(Z)||(t.remove(K),c.delete(Z))},te=()=>{let U=new Set(C.hazards.map(Y=>Y.id));for(let Y of C.hazards){let ee=Y.variant==="rolling-boulder",Z=h.get(Y.id),K=Ht(Y.x,Y.worldDownhill);if(!Z)Z=Tm(Y,(xe,ge)=>Ht(Y.x+xe,Y.worldDownhill-ge)-K),t.add(Z),h.set(Y.id,Z);else if(!ee)continue;let le=ee?Y.radius*.93:0;Z.position.set(Y.x,K+le,-Y.worldDownhill),ee&&(Z.rotation.z=-Y.roll)}for(let[Y,ee]of h)U.has(Y)||(t.remove(ee),ee.traverse(Z=>Z.geometry?.dispose()),h.delete(Y))},Ie=(U,Y,ee)=>{let Z=U[Y],K=Z.starts?Z:U[Y-1],le=U[Y+1],xe=le&&!le.starts?le:Z,ge=xe.across-K.across,Le=xe.downhill-K.downhill,we=Math.hypot(ge,Le);we<1e-6?(ge=0,Le=1):(ge/=we,Le/=we);let We=Cu(Z.halfWidth),Se=new Float32Array(We.length*3);return We.forEach((_e,Ye)=>{let Ke=Z.across+Le*_e.at,st=Z.downhill-ge*_e.at;Se[Ye*3]=Ke,Se[Ye*3+1]=X(Ke,st,ee)+_e.lift,Se[Ye*3+2]=-st}),Se},Ue=(U,Y)=>{d.update(U,Y);let ee=d.points(),Z=Math.max(0,ee.length-f);for(;Z<ee.length&&!l.has(Math.floor(ee[Z].downhill/hn));)Z+=1;let K=g.attributes.position,le=g.attributes.color,xe=g.index,ge=p.length,Le=U.position.downhill,we=0;for(let We=Z;We<ee.length;We+=1){let Se=ee[We],_e=We-Z,Ye=m.get(Se);(!Ye||We>=ee.length-8)&&(Ye=Ie(ee,We,U.surface),m.set(Se,Ye)),K.array.set(Ye,_e*ge*3);let Ke=(1-cn((Le-Se.downhill)/150,0,1)**1.6)*(.35+Se.deep*.65);if(p.forEach((st,ft)=>{let D=y[st.tone];le.setXYZW(_e*ge+ft,D[0],D[1],D[2],st.alpha*Ke)}),_e>0&&!Se.starts)for(let st=0;st<ge-1;st+=1){let ft=(_e-1)*ge+st,D=_e*ge+st;xe.array.set([ft,D,ft+1,ft+1,D,D+1],we),we+=6}}K.needsUpdate=!0,le.needsUpdate=!0,xe.needsUpdate=!0,g.setDrawRange(0,we)},Q=(U,Y,ee)=>{let Z=Jp(U);_.set(Z.local[0],Z.local[1],Z.local[2]).applyQuaternion(a.board.quaternion).add(a.board.position).add(a.group.position);let K=Math.random()*ee;return{x:_.x-(Number(Y.velocity?.across)||0)*K,y:_.y,z:_.z+(Number(Y.velocity?.downhill)||0)*K,vx:Z.velocity.across,vy:Z.velocity.up,vz:-Z.velocity.downhill,life:Z.life,size:Z.size,heavy:Z.heavy,floor:_.y-.3}},Ee=(U,Y,ee)=>{S.step(ee);let Z=(Number(U.air)||0)>.08;if(C.phase==="running"&&ee>0){let Le=Ru(U,Y),we=Le.rate+Le.tailRate;if(we>0&&S.emit(we,ee,()=>Q(Le,U,ee)),E&&!Z&&!U.crashed){let We=Ru({...U,air:0},Y),Se=cn((Number(U.landingImpact)||0)/6,.25,1),_e=70*Se*(We.size>0?We.size/.34:0),Ye=1;S.emit(_e/ee,ee,()=>(Ye=-Ye,Q({...We,rate:1,tailRate:0,edge:Ye,way:Ye,throwSpeed:2.2+Se*3,lift:1.6+Se*2.6},U,ee)))}}E=Z;let K=T.attributes.position,le=T.attributes.size,xe=T.attributes.fade,ge=S.particles();for(let Le=0;Le<ge.length;Le+=1){let we=ge[Le],We=we.age/we.life;K.setXYZ(Le,we.x,we.y,we.z),le.setX(Le,we.heavy?we.size:we.size*(.8+We*1.8)),xe.setX(Le,we.heavy?Math.min(1,we.age/.02)*(1-We)**.6*.95:Math.min(1,we.age/.05)*(1-We)**1.4*.42)}K.needsUpdate=!0,le.needsUpdate=!0,xe.needsUpdate=!0,T.setDrawRange(0,ge.length),x.material.uniforms.scale.value=e.domElement.height/(2*Math.tan(o.fov*Math.PI/360))};return Object.freeze({render:({camera:U={},pose:Y={},state:ee={}}={})=>{let Z=ee.position??{across:0,downhill:0},K=Number.isFinite(Z.downhill)?Z.downhill:0,le=Number.isFinite(Z.across)?Z.across:0,xe=Number.isFinite(ee.elapsed)?ee.elapsed:0,ge=xe<I||xe===0,Le=xe<I?0:cn(xe-I,0,.05);I=xe,ge&&(d.reset(),S.reset(),E=!1,V()),B(K),L(K),j(K),te();let we=Ht(le,K,ee.surface),We=Number.isFinite(Y.boardYaw)?Y.boardYaw:Number(ee.boardYaw)||0,Se=Wp((A,b)=>Ht(A,b,ee.surface),le,K,We),_e=ne(ee);W(ee,{...Se,height:Se.height-_e,yaw:We});let Ye=Math.max(G(le,K),-_e),Ke=we+Ye;a.update(ee,Y,Ke,vm(le,K,ee.surface),{...Se,height:Se.height+Ye}),Ue(ee,We),Ee(ee,Y,Le);let st=Number.isFinite(U.position?.across)?U.position.across:le,ft=cn((Number(ee.air)||0)/2,0,1),D=6.2+ft*2.3,pt=Ht(st-1.3,K-D,ee.surface),tt=Number.isFinite(ee.worldHeight)?ee.worldHeight:Ke+(Number(ee.air)||0),rt=Number.isFinite(ee.heading)?ee.heading:0,fe=le+3+Math.sin(rt)*5.8,bt=K+15+ft*20,k=U.rig;k?(o.position.set(k.position.x,k.position.y,k.position.z),o.lookAt(k.target.x,k.target.y,k.target.z)):(o.position.set(st-1.3,Math.max(pt+2.55,tt+ft*3.8)-cn(U.dip||0,0,1)*.25,-K+D),o.lookAt(fe,Ht(fe,bt,ee.surface)+3.7,-bt)),o.rotateZ(cn(U.roll||0,-.085,.085));let qe=Number.isFinite(U.fov)?cn(U.fov,58,74):60+(1-cn(U.zoom||1,.8,1))*20;Math.abs(o.fov-qe)>.04&&(o.fov=qe,o.updateProjectionMatrix()),i.position.copy(o.position),s.position.set(le*.14,Ht(0,K+315)+14,-K-315),r.position.set(le-42,Ke+85,-K+38),r.target.position.set(le,Ke-10,-K-28),r.target.updateMatrixWorld(),e.render(t,o)},setCourse(U={}){C={hazards:Array.isArray(U.hazards)?U.hazards:[],phase:U.phase??"idle"}}})}var hn,Ic,ku,DS,Br,FS,Hu,wi,oA,Pc,OS,Gu,Ss,Vu,Wu,US,BS,zS,kS,cn,Xu,un,HS,bm,GS,Mm,wm,qu,Yu,VS,Em,WS,Yi,Yt,qn,Sm,XS,qS,YS,ZS,Tm,JS,KS,$S,Rm=Un(()=>{pu();Vp();Xp();la();Au();Qp();Ko();hn=36,Ic=48,ku=246,DS=24,Br=24,FS=31,Hu=new vn({vertexColors:!0,roughness:.98,metalness:0,side:Kt}),wi=new vn({color:6641737,roughness:1}),oA=new vn({color:9533795,roughness:1}),Pc=new vn({color:12756350,roughness:1,flatShading:!0}),OS=new vn({color:4866103,roughness:1,flatShading:!0}),Gu=[1788994,2645070,3501400].map(n=>new vn({color:n,roughness:1,flatShading:!0})),Ss=new vn({color:15397875,roughness:.98}),Vu=new vn({color:6912899,roughness:.98,flatShading:!0}),Wu=new vn({color:5137004,roughness:1,flatShading:!0}),US=new vn({color:14249040,roughness:.83,side:Kt,flatShading:!0}),BS=new vn({color:4032403,roughness:.86,side:Kt,flatShading:!0}),zS=new Dn({color:7974328,opacity:.65,transparent:!0,depthWrite:!1,side:Kt}),kS=new Dn({color:16777215,opacity:.9,transparent:!0,depthWrite:!1,side:Kt}),cn=(n,e,t)=>Math.min(t,Math.max(e,n)),Xu=n=>{let e=Math.sin(n*127.1+31.37)*43758.5453;return e-Math.floor(e)},un=(n,e,t,i=0,s=0,r=0)=>{let o=new sn(n,e);return o.position.set(i,s,r),o.castShadow=!0,o.receiveShadow=!0,t.add(o),o},HS=()=>{let n=document.createElement("canvas");n.width=256,n.height=256;let e=n.getContext("2d"),t=e.createImageData(256,256),i=58291,s=()=>(i=Math.imul(i,1664525)+1013904223|0,(i>>>0)/4294967296);for(let o=0;o<t.data.length;o+=4){let a=Math.floor(236+s()*19);t.data[o]=a,t.data[o+1]=Math.min(255,a+3),t.data[o+2]=Math.min(255,a+5),t.data[o+3]=255}e.putImageData(t,0,0);for(let o=0;o<115;o+=1){let a=s()*256,l=s()*256;e.strokeStyle=`rgba(94, 139, 157, ${.025+s()*.055})`,e.lineWidth=.6+s()*1.3,e.beginPath(),e.moveTo(a,l),e.quadraticCurveTo(a+9,l-1,a+18+s()*18,l+1),e.stroke()}let r=new po(n);return r.wrapS=Ns,r.wrapT=Ns,r.colorSpace=An,r.anisotropy=4,r},bm=n=>{let e=new kt,t=[],i=[],s=[],r=[],o=[],a=Math.ceil(Br*2)/2,l=a+FS;for(let v=a+2.5;v<l;v+=2.5)o.unshift(-v);o.unshift(-l);for(let v=-a;v<=a+1e-8;v+=.5)o.push(v);for(let v=a+2.5;v<l;v+=2.5)o.push(v);o.push(l);let c=o.length-1,h=Ic,u=new nt(15397361),d=new nt(13164002),f=new nt,p=new nt(13887977),y=new nt(12048095),m=[];for(let v=0;v<=h;v+=1){let M=n*hn+v/h*hn;for(let S=0;S<=c;S+=1){let T=o[S],x=Ht(T,M);t.push(T,x,-M),m.push(x),s.push(T/8,M/8);let _=cn((Math.abs(T)-7.7)/8,0,1),E=(Math.sin(M*.33+T*.47)+Math.sin(M*.12-T*.81))*.019;f.copy(u).lerp(d,_).offsetHSL(0,0,E);let C=zu(T,M);C>.15&&f.lerp(p,cn(C/1.1,0,1)*.3),C<-.1&&f.lerp(y,cn(-C/.35,0,1)*.14),i.push(f.r,f.g,f.b)}}for(let v=0;v<h;v+=1)for(let M=0;M<c;M+=1){let S=v*(c+1)+M,T=S+1,x=S+c+1,_=x+1;r.push(S,T,x,T,_,x)}e.setIndex(r),e.setAttribute("position",new yt(t,3)),e.setAttribute("color",new yt(i,3)),e.setAttribute("uv",new yt(s,2)),e.computeVertexNormals();let g=new sn(e,Hu);return g.receiveShadow=!0,g.frustumCulled=!1,{mesh:g,acrossSamples:o,baseHeights:Float32Array.from(m),baseColors:Float32Array.from(i),rutOffsets:new Float32Array(m.length),rows:h}},GS=n=>{let e=[],t=Math.floor((Br-1.1)/.76);for(let r=-t;r<=t;r+=1){let o=r*.76;for(let a=0;a<12;a+=1){let l=n*hn+a*3,c=l+3;e.push(o,Ht(o,l)+.018,-l,o,Ht(o,c)+.018,-c)}}let i=new kt;i.setAttribute("position",new yt(e,3));let s=new ho(i,new Mr({color:8826552,transparent:!0,opacity:.09,depthWrite:!1}));return s.frustumCulled=!1,s},Mm=(n,e,t,i)=>{let s=[];for(let a of[-1,1])for(let l=0;l<Ic;l+=1){let c=n*hn+l/Ic*hn,h=n*hn+(l+1)/Ic*hn,u=a*Br-e/2,d=a*Br+e/2,f=[u,Ht(u,c)+t,-c],p=[d,Ht(d,c)+t,-c],y=[u,Ht(u,h)+t,-h],m=[d,Ht(d,h)+t,-h];s.push(...f,...p,...y,...p,...m,...y)}let r=new kt;r.setAttribute("position",new yt(s,3));let o=new sn(r,i);return o.frustumCulled=!1,o},wm=n=>[Mm(n,.34,.025,zS),Mm(n,.16,.03,kS)],qu=(n=1)=>{let e=new Bt,t=3.9*n;un(new $n(.09*n,.17*n,t*.38,7),wi,e,0,t*.19,0);for(let i=0;i<3;i+=1){let s=(1.15-i*.22)*n,r=(2.2-i*.15)*n,o=(1.5+i*.8)*n;un(new Bi(s,r,7),Gu[i],e,0,o,0);let a=un(new Bi(s*.54,r*.42,7),Ss,e,0,o+r*.3,0);a.castShadow=!1}return e},Yu=(n=1)=>{let e=new Bt,t=un(new ui(.86*n,0),Vu,e,0,.48*n,0);t.scale.set(1.2,.68,.92),t.rotation.set(.18,.47,-.11);let i=un(new ui(.47*n,0),Wu,e,.52*n,.28*n,.2*n);i.scale.y=.66;let s=un(new Bi(.52*n,.22*n,5),Ss,e,-.1*n,.96*n,-.1*n);return s.rotation.z=-.18,e},VS=n=>{let e=new Bt;un(new ui(n,0),Vu,e);let t=un(new ui(n*.43,0),Ss,e,-n*.13,n*.74,n*.12);return t.scale.y=.65,e},Em=new F(0,1,0),WS=()=>0,Yi=(n,e)=>Xu(n*7.13+e*3.71),Yt=(n,e,t)=>new F(n,e,t),qn=(n,e,t,i,s,r,o=8)=>{let a=new F().subVectors(i,t),l=un(new $n(r,s,a.length(),o),e,n);return l.position.copy(t).add(i).multiplyScalar(.5),l.quaternion.setFromUnitVectors(Em,a.normalize()),l},Sm=(n,e,t,i,s,r)=>{let o=new F().subVectors(i,t),a=o.length();o.normalize();let l=new Bi(s,a,6);l.scale(1,1,r/s);let c=un(l,e,n),h=new F().crossVectors(o,Em).normalize();return c.quaternion.setFromRotationMatrix(new Lt().makeBasis(h,o,new F().crossVectors(h,o))),c.position.copy(t).add(i).multiplyScalar(.5),c},XS=(n,e)=>{let t=new Bt,i=Number(n.radius)||5.5,s=n.rootEnd===-1?-1:1,r=Number(n.id)||0,o=Yt(s*(i-.3),0,0),a=Yt(-s*(i-.03),0,0);o.y=e(o.x,0)+.12,a.y=e(a.x,0)+.05;let l=m=>.36-m*.23,c=m=>o.clone().lerp(a,m);qn(t,wi,o,a,l(0),l(1),9);let h=s*(i-.15),u=e(h,0)+.26;un(new $n(.8,.72,.26,7),OS,t,h,u,0).rotation.set(Yi(r,1)*.6,0,Math.PI/2);for(let[m,g]of[-1.9,-.75,.35,1.5].entries()){let v=g+(Yi(r,2+m)-.5)*.4;qn(t,wi,Yt(h-s*.08,u+Math.cos(v)*.4,Math.sin(v)*.4),Yt(s*(i-.04),u+Math.cos(v)*.8,Math.sin(v)*.95),.075,.02,5)}let f=un(new Ut(.24,.07,.95),Ss,t,h,u+.8,0);f.castShadow=!1;let p=6;for(let m=0;m<p;m+=1){let g=.1+(m+Yi(r,10+m)*.6)/p*.72,v=m%2===0?1:-1,M=c(g).add(Yt(0,l(g)*.45,v*l(g)*.6)),S=.24+Yi(r,20+m)*.2,T=M.clone().add(Yt(-s*.22,.32,v).normalize().multiplyScalar(S));qn(t,wi,M,T,.06,.04,5),qn(t,Pc,T,T.clone().add(Yt(-s*.22,.32,v).normalize().multiplyScalar(.04)),.04,.03,5)}for(let[m,g]of[.56,.68,.8,.9].entries()){let v=m%2===0?1:-1,M=c(g),S=1.5-m*.12,T=Yt(M.x-s*.4,0,v*S);M.y=e(M.x,0)+.22,T.y=e(T.x,T.z)+.16,Sm(t,Gu[m%3],M,T,.5,.16);let x=Sm(t,Ss,M.clone().add(Yt(0,.11,0)),M.clone().lerp(T,.5).add(Yt(0,.11,0)),.14,.07);x.castShadow=!1}let y=Math.atan2(a.y-o.y,a.x-o.x);for(let[m,g]of[[.06,.34],[.42,.62],[.7,.97]]){let v=c((m+g)/2),M=un(new Ut((g-m)*o.distanceTo(a),.05,l((m+g)/2)*1.3),Ss,t,v.x,v.y+l((m+g)/2)+.012,0);M.rotation.z=y,M.castShadow=!1}return t},qS=(n,e)=>{let t=new Bt,i=Number(n.radius)||4.5,s=n.stumpEnd===1?1:-1,r=Number(n.id)||0,o=s*(i-.42),a=-s*(i-.95),l=e(o,0),c=e(a,0);qn(t,wi,Yt(o,l-.3,0),Yt(o,l+.5,0),.4,.34,9),qn(t,wi,Yt(o,l+.5,0),Yt(o,l+2.42,0),.34,.29,9);for(let T=0;T<5;T+=1){let x=T*1.26+Yi(r,T)*.5,_=Yt(o+Math.cos(x)*.18,l+2.38,Math.sin(x)*.18);qn(t,Pc,_,_.clone().add(Yt(Math.cos(x)*.05,.3+Yi(r,10+T)*.4,Math.sin(x)*.05)),.07,.012,4)}let h=un(new ui(.9,0),Vu,t,a,c+.98,.05);h.scale.set(.98,1.32,1.08),h.rotation.set(.3,Yi(r,20)*3,.2);let u=un(new ui(.42,0),Wu,t,a+s*.25,e(a,.95)+.18,.95);u.scale.y=.7;let d=Yt(o-s*.12,l+2.37,.1),p=Yt(a,c+2.16,.1).clone().sub(d),y=-s*(i-.12),m=d.clone().addScaledVector(p,(y-d.x)/p.x),g=T=>.23-T*.1,v=T=>d.clone().lerp(m,T);qn(t,wi,d,m,g(0),g(1),9),qn(t,Pc,Yt(o,l+2.3,.16),d.clone().add(Yt(-s*.25,.1,.06)),.11,.07,4);for(let T=0;T<5;T+=1){let x=.16+(T+Yi(r,30+T)*.5)/5*.7,_=T%2===0?1:-1,E=Yt(-s*.2,.55,_).normalize(),C=v(x).addScaledVector(E,g(x)*.6),I=C.clone().addScaledVector(E,.25+Yi(r,40+T)*.25);qn(t,wi,C,I,.055,.035,5),qn(t,Pc,I,I.clone().addScaledVector(E,.04),.035,.028,5)}for(let[T,x]of[.55,.85].entries())un(new Bi(.34-T*.06,.9,6),Gu[T+1],t,m.x+s*(.42+T*.3),m.y-x*.5,.1+(T?-.3:.25)).rotation.set(T?-.5:.5,0,Math.PI+s*.35);let M=Math.atan2(m.y-d.y,m.x-d.x);for(let[T,x]of[[.08,.42],[.5,.86]]){let _=v((T+x)/2),E=un(new Ut((x-T)*d.distanceTo(m),.05,g((T+x)/2)*1.3),Ss,t,_.x,_.y+g((T+x)/2)+.012,_.z);E.rotation.z=M,E.castShadow=!1}let S=un(new ui(.4,0),Ss,t,a-s*.2,c+1.42,-.42);return S.scale.y=.4,S.castShadow=!1,t},YS=(n,e)=>{let t=new Bt;for(let i of qp(n)){let s=i.type==="rock"?Yu(i.size):qu(i.size);s.position.set(i.x,e(i.x,i.z),i.z),s.rotation.y=i.turn,t.add(s)}return t},ZS=(n,e)=>{let t=new Bt,i=n.kind==="duck",s=i?2.1:.19,r=Math.ceil(n.radius),o=a=>Yt(a,e(a,0)+s,0);for(let a=0;a<r;a+=1){let l=n.radius*(2*a/r-1),c=n.radius*(2*(a+1)/r-1);qn(t,wi,o(l),o(c),.31,.31,9)}if(i)for(let a of[-n.radius,n.radius])qn(t,wi,Yt(a,e(a,0),0),o(a),.28,.23,8);return t},Tm=(n,e=WS)=>n.variant==="full-width-log"?ZS(n,e):n.kind==="jump"?XS(n,e):n.kind==="duck"?qS(n,e):n.variant==="rolling-boulder"?VS(n.radius):n.variant==="tree-island"||n.variant==="rock-garden"?YS(n,e):n.variant==="rock"?Yu(1.15):qu(1.25),JS=n=>{let e=new Bt;for(let[t,i,s]of[[n.lip-3,US,1.75],[n.lip+26,BS,1.2]]){let r=n.side*(Br+1.2),o=new Bt;o.position.set(r,Ht(r,t),-t),un(new $n(.025,.035,s,6),Wu,o,0,s*.5,0);let a=new zi;a.moveTo(0,0),a.lineTo(0,.35),a.lineTo(-n.side*.48,.22),a.closePath(),un(new us(a),i,o,0,s-.38,0),e.add(o)}return e},KS=()=>{let n=new Ao(900,24,16),e=n.getAttribute("position"),t=[],i=new nt(13163749),s=new nt(6461626),r=new nt;for(let a=0;a<e.count;a+=1){let l=cn((e.getY(a)/900+.08)*1.45,0,1);r.copy(i).lerp(s,l),t.push(r.r,r.g,r.b)}n.setAttribute("color",new yt(t,3));let o=new sn(n,new Dn({vertexColors:!0,side:Mn,fog:!1,depthWrite:!1,toneMapped:!1}));return o.renderOrder=-1,o},$S=()=>{let n=new Bt,e=[new Dn({color:8625834,side:Kt,fog:!0}),new Dn({color:10664900,side:Kt,fog:!0}),new Dn({color:14477802,side:Kt,fog:!0})];for(let t=0;t<2;t+=1){let i=[],s=[],r=[];for(let c=0;c<=22;c+=1)r.push({x:-480+c*44,y:28+Xu(c*7+t*19)*43+Math.sin(c*.87+t)*20});let o=-t*80;for(let c=0;c<r.length-1;c+=1){let h=r[c],u=r[c+1];i.push(h.x,-70,o,h.x,h.y,o-8,u.x,u.y,o-8,h.x,-70,o,u.x,u.y,o-8,u.x,-70,o),s.push(h.x,h.y,o-8,u.x,u.y,o-8,h.x+7,h.y-13,o-5,u.x,u.y,o-8,u.x-8,u.y-16,o-5,h.x+7,h.y-13,o-5)}let a=new kt;a.setAttribute("position",new yt(i,3));let l=new kt;l.setAttribute("position",new yt(s,3)),n.add(new sn(a,e[t])),n.add(new sn(l,e[2]))}return n}});la();var et=Object.freeze({halfWidth:24,spawnDistance:44}),Yn=(n,e,t)=>Math.min(t,Math.max(e,n)),$o=n=>Yn(Math.min(n.width/1100,n.height/700),.72,1.75),QS=(n,e)=>{let t=Yn((e/n.height-.36)/(.78-.36),0,1),i=0,s=1;for(let r=0;r<12;r+=1){let o=(i+s)/2;o*o*(3-2*o)<t?i=o:s=o}return(i+s)/2},Ku=(n,e,t,i,s)=>{let r=(1-QS(n,e))*et.spawnDistance,o=1+.09*Math.sin((s+r)/34)*r/et.spawnDistance,a=Wr(n,e)*o,l=oa(s+r)-oa(s);return n.width/2+(i+(l-t)/et.halfWidth)*a},Lc=(n,e,t,i,s)=>{for(let r=0;r<=48;r+=1){let o=e.height*(.36+(1-.36)*r/48),a=Ku(e,o,t,i,s);r===0?n.moveTo(a,o):n.lineTo(a,o)}},e1=(n,e,t,i,s)=>{n.beginPath(),Lc(n,e,t,i,s);for(let r=48;r>=0;r-=1){let o=e.height*(.36+(1-.36)*r/48),a=r/48,l=Math.sin(r*.72+s*.12)*a*e.width*.002,c=e.width*(.003+a*a*.018)+l;n.lineTo(Ku(e,o,t,i,s)+i*c,o)}n.closePath(),n.fillStyle="#b9dbe8",n.fill(),n.beginPath(),Lc(n,e,t,i,s),n.strokeStyle="#f8ffff",n.lineWidth=Math.max(5,e.width*.006),n.stroke(),n.beginPath(),Lc(n,e,t,i,s),n.strokeStyle="#61cfe0",n.lineWidth=Math.max(1.5,e.width*.0013),n.stroke()},Ju=(n,e,t,i,s,r,o,a)=>{for(let[l,c,h,u]of t){let d=e.width*l+a,f=e.height*c,p=e.height*i,y=e.width*h*.5,m=d-y,g=d+y,v=(p-f)*.28;n.fillStyle=s,n.beginPath(),n.moveTo(m,p),n.lineTo(d-y*.53,f+v*1.4),n.lineTo(d-y*.22,f+v*.58),n.lineTo(d+u*y,f),n.lineTo(d+y*.27,f+v*.74),n.lineTo(d+y*.62,f+v*1.6),n.lineTo(g,p),n.closePath(),n.fill(),n.fillStyle=r,n.beginPath(),n.moveTo(d+u*y,f),n.lineTo(d+y*.27,f+v*.74),n.lineTo(g,p),n.lineTo(d+y*.1,p),n.lineTo(d-y*.09,f+v*1.6),n.closePath(),n.fill(),n.fillStyle=o,n.beginPath(),n.moveTo(d-y*.22,f+v*.58),n.lineTo(d+u*y,f),n.lineTo(d+y*.27,f+v*.74),n.lineTo(d+y*.08,f+v*.9),n.lineTo(d-y*.02,f+v*.72),n.lineTo(d-y*.11,f+v*1.05),n.closePath(),n.fill(),n.fillStyle="rgba(121, 177, 197, 0.2)",n.beginPath(),n.moveTo(d-y*.23,f+(p-f)*.23),n.lineTo(d,f),n.lineTo(d-y*.04,f+(p-f)*.23),n.closePath(),n.fill()}},t1=(n,e,t,i)=>{let s=n.createLinearGradient(0,0,0,e.height*.6);s.addColorStop(0,"#58a7cc"),s.addColorStop(.62,"#b9e4ef"),s.addColorStop(1,"#effaff"),n.fillStyle=s,n.fillRect(0,0,e.width,e.height);let r=e.width*.76-t*4,o=e.height*.13,a=n.createRadialGradient(r,o,2,r,o,e.height*.28);a.addColorStop(0,"rgba(255,250,222,0.68)"),a.addColorStop(1,"rgba(255,250,222,0)"),n.fillStyle=a,n.fillRect(0,0,e.width,e.height*.48),n.fillStyle="#fff9e4",n.beginPath(),n.arc(r,o,e.height*.029,0,Math.PI*2),n.fill(),Ju(n,e,[[-.06,.17,.31,-.08],[.17,.08,.35,.04],[.43,.19,.34,-.1],[.7,.09,.37,.08],[1.04,.16,.36,-.06]],.42,"#c8dbe1","#a9c8d2","#f5fbfa",-t*2.5),Ju(n,e,[[-.07,.29,.27,.09],[.16,.2,.34,-.07],[.48,.27,.3,.06],[.78,.2,.35,-.08],[1.08,.27,.31,.07]],.51,"#9bbbc7","#739bac","#eff9fa",-t*5),Ju(n,e,[[-.11,.39,.33,.08],[.24,.32,.32,-.06],[.53,.38,.28,.07],[.87,.31,.34,-.08],[1.13,.4,.3,.04]],.59,"#6f9baa","#4c7d91","#d9eef1",-t*8);let l=n.createLinearGradient(0,e.height*.45,0,e.height);l.addColorStop(0,"#e3f5f6"),l.addColorStop(1,"#c3e0e8"),n.fillStyle=l,n.beginPath(),n.moveTo(0,e.height*.56),n.bezierCurveTo(e.width*.13,e.height*.46,e.width*.23,e.height*.56,e.width*.39,e.height*.5),n.bezierCurveTo(e.width*.57,e.height*.43,e.width*.65,e.height*.57,e.width*.79,e.height*.48),n.bezierCurveTo(e.width*.88,e.height*.44,e.width*.95,e.height*.54,e.width,e.height*.52),n.lineTo(e.width,e.height),n.lineTo(0,e.height),n.closePath(),n.fill();let c=n.createLinearGradient(0,e.height*.36,0,e.height);c.addColorStop(0,"#f6fcfc"),c.addColorStop(.55,"#ffffff"),c.addColorStop(1,"#f7fcff"),n.fillStyle=c,n.beginPath(),Lc(n,e,t,-1,i);for(let h=48;h>=0;h-=1){let u=e.height*(.36+(1-.36)*h/48);n.lineTo(Ku(e,u,t,1,i),u)}n.closePath(),n.fill();for(let h of[-1,1])e1(n,e,t,h,i)},n1=(n,e,t,i,s,r)=>{let o=s==="powder"?4.8:2.8,a=Math.floor(i/o)*o,l=s==="ice"?.05:s==="powder"?.075:.11;n.save(),n.strokeStyle=s==="ice"?"#81c9d7":"#9bcbd4";for(let c=a;c<i+et.spawnDistance;c+=o){let h=c-i;if(h<.5||h>et.spawnDistance)continue;let u={...et,travel:i},d=ri(e,t,{x:-et.halfWidth*.86,z:h},u),f=ri(e,t,{x:et.halfWidth*.86,z:h},u),p=Math.sin(c*.75)*5*d.scale;n.globalAlpha=l*d.alpha*(.65+Math.min(r/34,1)*.35),n.lineWidth=Math.max(.7,d.scale*(s==="powder"?2.5:1.4)),n.beginPath(),n.moveTo(d.x,d.y),n.quadraticCurveTo((d.x+f.x)/2,d.y-4*d.scale,f.x,f.y),n.stroke()}n.restore()},i1=(n,e,t,i,s)=>{let r=.58+.42*Math.sin(i*.14+.8)**2,o=Yn((s-14)/20,0,1)*r;if(!(o<.1)){n.save(),n.strokeStyle="#ffffff",n.lineCap="round";for(let a=0;a<14;a+=1){let l=(a*8+i*(.65+a%3*.09))%et.spawnDistance,c=a%2?1:-1,h=ri(e,t,{x:c*(et.halfWidth+3.5+a%3*2),z:l},{...et,travel:i}),u=(11+h.scale*42)*$o(e);n.globalAlpha=h.alpha*o*.28,n.lineWidth=Math.max(1,h.scale*2.2),n.beginPath(),n.moveTo(h.x-u*.5,h.y),n.quadraticCurveTo(h.x,h.y-4*h.scale,h.x+u,h.y-2*h.scale),n.stroke()}n.restore()}},s1=(n,e,t,i)=>{let r=Math.floor(i/7.5)*7.5;n.save(),n.lineCap="round";for(let o=r;o<i+et.spawnDistance;o+=7.5){let a=o-i;if(!(a<1||a>et.spawnDistance))for(let l of[-1,1]){let c=ri(e,t,{x:l*(et.halfWidth+1.8),z:a},{...et,travel:i}),h=ri(e,t,{x:l*(et.halfWidth+9),z:a},{...et,travel:i});n.globalAlpha=c.alpha*.34,n.strokeStyle="#8bbac9",n.lineWidth=Math.max(1,c.scale*3.5),n.beginPath(),n.moveTo(c.x,c.y),n.quadraticCurveTo((c.x+h.x)/2,c.y-8*c.scale,h.x,h.y-3*c.scale),n.stroke()}}n.restore()},r1=(n,e,t,i)=>{let s=Math.max(0,t-i.downhill),r=n.height*.78+s*Math.max(3.5,n.height*.006);return{x:n.width/2+(i.across-e)/et.halfWidth*Wr(n,r),y:r,behind:s}},o1=(n,e,t,i,s)=>{if(s.length<2)return;let r=s.map(a=>({...r1(e,t,i,a),speed:a.speed})).filter(a=>a.y<=e.height+25);if(r.length<2)return;let o=$o(e);n.lineCap="round",n.lineJoin="round";for(let[a,l,c]of[[-10,9,"rgba(85,150,166,0.32)"],[10,9,"rgba(85,150,166,0.32)"],[-10,4,"rgba(255,255,255,0.92)"],[10,4,"rgba(255,255,255,0.92)"]]){n.beginPath(),n.moveTo(r[0].x+a*o,r[0].y);for(let h of r.slice(1))n.lineTo(h.x+a*o,h.y);n.strokeStyle=c,n.lineWidth=l*o,n.stroke()}for(let a=0;a<r.length;a+=3){let l=r[a],c=Yn(1-l.behind/28,0,1),h=Yn((l.speed||16)/25,.7,1.45),u=(20+a%4*5)*o,d=(8+a%5*2.1)*o*c*h;if(!(d<.5))for(let f of[-1,1])n.globalAlpha=c,n.fillStyle="rgba(93,151,166,0.27)",n.beginPath(),n.ellipse(l.x+f*u,l.y+d*.55,d*1.65,d*.65,0,0,Math.PI*2),n.fill(),n.fillStyle="#ffffff",n.beginPath(),n.ellipse(l.x+f*u,l.y,d*1.2,d*.8,0,0,Math.PI*2),n.fill()}n.globalAlpha=1},a1=(n,e,t,i,s=0,r=16,o=e.width/2)=>{let a=$o(e),l=e.height*.78,c=Yn(Math.abs(t),0,1),h=Yn(s/8,0,1);if(c<.05&&h<.08)return;let u=Yn(r/24,.75,1.5);for(let d of[-1,1]){let f=(.52+(d*t>0?c*1.1:c*.35)+h*.8)*u;for(let p=0;p<12;p+=1){let y=(i*2.7+p*.8)%11,m=o+d*(28+y*(5.2+c*3.4))*a,g=l+(y*2.3+Math.sin(p*2.1)*6)*a,v=(5+(11-y)*.95)*a*f;n.fillStyle="rgba(85,151,174,0.24)",n.beginPath(),n.ellipse(m,g+v*.45,v*1.42,v*.72,0,0,Math.PI*2),n.fill(),n.fillStyle="rgba(255,255,255,0.96)",n.beginPath(),n.ellipse(m,g,v*1.12,v*.8,0,0,Math.PI*2),n.fill()}}},l1=(n,e,t)=>{if(t<=0)return;let i=$o(e),s=1-Yn(t/.8,0,1),r=e.width/2,o=e.height*.78;n.save(),n.globalAlpha=Yn(t*1.2,0,1);for(let a=0;a<18;a+=1){let l=a*Math.PI*2/18,c=(18+s*110+a%3*11)*i,h=(6+a%4*2.4)*i*(1-s*.55);n.fillStyle=a%3===0?"#b5e3e9":"#ffffff",n.beginPath(),n.ellipse(r+Math.cos(l)*c,o+Math.sin(l)*c*.45,h*1.3,h*.8,0,0,Math.PI*2),n.fill()}n.restore()},Im=(n,e,t,i,s=!1)=>{n.fillStyle=s?"rgba(21,48,61,0.28)":"rgba(45,104,114,0.16)",n.beginPath(),n.ellipse(e+i*.15,t+i*.06,i*.52,i*.13,0,0,Math.PI*2),n.fill(),n.fillStyle="#624535",n.fillRect(e-i*.06,t-i*.3,i*.12,i*.32);for(let r=0;r<3;r+=1){let o=t-i*(1-r*.24),a=t-i*(.32-r*.13),l=i*(.25+r*.105);n.fillStyle=s?r===1?"#17664e":"#0a463d":r===1?"#2a8b6b":"#176c57",n.beginPath(),n.moveTo(e,o),n.lineTo(e-l,a),n.lineTo(e+i*.04,a),n.closePath(),n.fill(),n.fillStyle=r===1?"#269976":"#1a856a",n.beginPath(),n.moveTo(e,o),n.lineTo(e+i*.04,a),n.lineTo(e+l,a),n.closePath(),n.fill(),n.fillStyle=s?"#0d4d43":"#1d765f",n.beginPath(),n.moveTo(e,o),n.lineTo(e+l,a),n.lineTo(e+l*.06,a),n.closePath(),n.fill(),n.strokeStyle="#e6f6f5",n.lineWidth=Math.max(1,i*.027),n.beginPath(),n.moveTo(e-l*.13,o+i*.08),n.lineTo(e-l*.45,o+(a-o)*.63),n.lineTo(e-l*.67,o+(a-o)*.68),n.stroke()}s&&(n.strokeStyle="rgba(229,106,65,0.8)",n.lineWidth=Math.max(2,i*.035),n.beginPath(),n.ellipse(e,t+i*.02,i*.43,i*.1,0,0,Math.PI*2),n.stroke())},Pm=(n,e,t,i,s=!1)=>{n.fillStyle=s?"rgba(21,48,61,0.26)":"rgba(45,104,114,0.15)",n.beginPath(),n.ellipse(e+i*.14,t+i*.06,i*.59,i*.15,0,0,Math.PI*2),n.fill(),n.fillStyle=s?"#374859":"#627889",n.beginPath(),n.moveTo(e-i*.44,t),n.lineTo(e-i*.34,t-i*.33),n.lineTo(e+i*.06,t-i*.47),n.lineTo(e+i*.39,t-i*.25),n.lineTo(e+i*.46,t),n.closePath(),n.fill(),n.strokeStyle=s?"#273746":"#536d7b",n.lineWidth=Math.max(1.5,i*.025),n.stroke(),n.fillStyle=s?"#708b99":"#9bb9c2",n.beginPath(),n.moveTo(e-i*.34,t-i*.33),n.lineTo(e+i*.06,t-i*.47),n.lineTo(e+i*.16,t-i*.31),n.lineTo(e-i*.21,t-i*.23),n.closePath(),n.fill(),n.strokeStyle="#effbfb",n.lineWidth=Math.max(2,i*.055),n.beginPath(),n.moveTo(e-i*.21,t-i*.32),n.lineTo(e+i*.03,t-i*.42),n.lineTo(e+i*.16,t-i*.33),n.stroke(),s&&(n.strokeStyle="rgba(229,106,65,0.85)",n.lineWidth=Math.max(2,i*.035),n.beginPath(),n.moveTo(e-i*.43,t+i*.02),n.quadraticCurveTo(e,t+i*.16,e+i*.43,t+i*.02),n.stroke())},c1=(n,e,t,i)=>{let s=aa(i,et.spawnDistance,{halfWidth:et.halfWidth}),r=s.flatMap(o=>o.scenery);r.sort((o,a)=>a.z-o.z);for(let o of r){let a=o.z-i;if(a<0||a>et.spawnDistance)continue;let l=ri(e,t,{x:o.x,z:a},{...et,travel:i}),c=l.pathHalf/et.halfWidth*2.35*o.size;n.save(),n.globalAlpha=l.alpha*.92,Oc(o.z)==="glow"&&(n.fillStyle="rgba(54,218,225,0.18)",n.beginPath(),n.ellipse(l.x,l.y,c*.65,c*.13,0,0,Math.PI*2),n.fill()),o.kind==="rock"?Pm(n,l.x,l.y,c):Im(n,l.x,l.y,c),n.restore()}for(let o of s){if(o.index%8!==3)continue;let a=o.index*36+36/2-i;if(a<0||a>et.spawnDistance)continue;let l=o.index%16===3?-1:1,c=ri(e,t,{x:l*(et.halfWidth+10),z:a},{...et,travel:i}),h=c.pathHalf/et.halfWidth;n.save(),n.globalAlpha=c.alpha*.8,n.fillStyle="#284f61",n.fillRect(c.x-h*.7,c.y-h*2.5,h*1.4,h*2.5),n.fillStyle="#e6f5f6",n.beginPath(),n.moveTo(c.x-h,c.y-h*2.5),n.lineTo(c.x,c.y-h*3.5),n.lineTo(c.x+h,c.y-h*2.5),n.closePath(),n.fill(),n.fillStyle="#ef9d65",n.fillRect(c.x-h*.2,c.y-h*1.2,h*.4,h*1.2),n.restore()}for(let o of s){if(o.biome!=="glow"||o.index%4!==0)continue;let a=o.index*36+3-i;if(!(a<0||a>et.spawnDistance))for(let l of[-1,1]){let c=ri(e,t,{x:l*(et.halfWidth+4.5),z:a},{...et,travel:i}),h=c.pathHalf/et.halfWidth;n.save(),n.globalAlpha=c.alpha,n.fillStyle="rgba(53,219,222,0.25)",n.beginPath(),n.ellipse(c.x,c.y,h*1.3,h*.32,0,0,Math.PI*2),n.fill(),n.fillStyle="#24485c",n.fillRect(c.x-h*.16,c.y-h*2.5,h*.32,h*2.5),n.fillStyle="#55e2df",n.beginPath(),n.arc(c.x,c.y-h*2.55,h*.45,0,Math.PI*2),n.fill(),n.restore()}}},h1=(n,e,t,i)=>{let s=Math.floor(i/10)*10;for(let r=s;r<i+et.spawnDistance;r+=10){let o=r-i;if(!(o<1||o>et.spawnDistance-1))for(let a of[-1,1]){let l=ri(e,t,{x:a*(et.halfWidth+.55),z:o},{halfWidth:et.halfWidth,viewDistance:et.spawnDistance,travel:i}),c=$o(e)*l.scale,h=38*c,{x:u,y:d}=l;n.save(),n.globalAlpha=l.alpha,n.strokeStyle="rgba(55, 103, 123, 0.22)",n.lineWidth=Math.max(1,2*c),n.beginPath(),n.moveTo(u,d),n.lineTo(u+a*16*c,d+3*c),n.stroke(),n.strokeStyle="#e15f50",n.lineWidth=Math.max(1.5,3*c),n.beginPath(),n.moveTo(u,d),n.lineTo(u,d-h),n.stroke(),n.strokeStyle="#f58e71",n.lineWidth=Math.max(.8,c),n.beginPath(),n.moveTo(u-c*.75,d-2*c),n.lineTo(u-c*.75,d-h),n.stroke(),n.fillStyle="#c6b9aa",n.beginPath(),n.moveTo(u+2*c,d-h+c),n.lineTo(u-a*13*c+2*c,d-h+6*c),n.lineTo(u+2*c,d-h+11*c),n.closePath(),n.fill(),n.fillStyle="#f4e9d8",n.beginPath(),n.moveTo(u,d-h),n.lineTo(u-a*15*c,d-h+5*c),n.lineTo(u,d-h+10*c),n.closePath(),n.fill(),n.restore()}}},u1=(n,e,t,i=1.04)=>{let s=t.pathHalf*i*2,r=Math.max(7,t.pathHalf/et.halfWidth*.72),{x:o,y:a}=t;n.fillStyle="rgba(25,53,63,0.22)",n.beginPath(),n.ellipse(o,a+r*.7,s*.52,r*.7,0,0,Math.PI*2),n.fill(),n.fillStyle="#a9d7db",n.beginPath(),n.moveTo(o-s*.43,a+r*1.6),n.lineTo(o-s*.4,a-r*.6),n.lineTo(o+s*.4,a-r*.6),n.lineTo(o+s*.43,a+r*1.6),n.closePath(),n.fill(),n.fillStyle="#523929",n.fillRect(o-s/2,a-r,s,r*1.12),n.fillStyle="#ac7044",n.fillRect(o-s/2,a-r,s,r*.3),n.fillStyle="#f2f9f5",n.fillRect(o-s*.48,a-r*1.12,s*.96,r*.2),n.strokeStyle="#2d2928",n.lineWidth=Math.max(2,r*.12),n.strokeRect(o-s/2,a-r,s,r*1.12),n.strokeStyle="rgba(35,28,24,0.45)",n.lineWidth=Math.max(1,r*.07);for(let l of[-.32,-.08,.22])n.beginPath(),n.moveTo(o+s*l,a-r*.52),n.lineTo(o+s*(l+.12),a-r*.2),n.stroke();for(let l of[-1,1])n.fillStyle="#cf9c6f",n.beginPath(),n.ellipse(o+l*s*.49,a-r*.42,r*.35,r*.49,0,0,Math.PI*2),n.fill()},d1=(n,e,t)=>{let i=t.pathHalf/et.halfWidth/32,s=t.x,r=t.y-90*i,o=t.pathHalf*1.04;n.fillStyle="rgba(29,47,65,0.16)",n.beginPath(),n.ellipse(s,t.y+3*i,o*.6,8*i,0,0,Math.PI*2),n.fill(),n.fillStyle="#222b43",n.beginPath(),n.ellipse(s,r,22*i,13*i,0,0,Math.PI*2),n.fill(),n.strokeStyle="#222b43",n.lineCap="round",n.lineWidth=Math.max(3,10*i),n.beginPath(),n.moveTo(s-8*i,r),n.quadraticCurveTo(s-o*.58,r-45*i,s-o,r+5*i),n.moveTo(s+8*i,r),n.quadraticCurveTo(s+o*.58,r-45*i,s+o,r+5*i),n.stroke(),n.fillStyle="#f0a65c",n.beginPath(),n.moveTo(s,r+2*i),n.lineTo(s-4*i,r+10*i),n.lineTo(s+4*i,r+10*i),n.closePath(),n.fill()},f1=(n,e,t,i=1.04)=>{let s=t.pathHalf/et.halfWidth/32,r=t.y-83*s,o=t.pathHalf*i,a=t.x;n.fillStyle="rgba(29,47,65,0.16)",n.beginPath(),n.ellipse(a,t.y+3*s,o*.68,8*s,0,0,Math.PI*2),n.fill(),n.strokeStyle="#52382e",n.lineCap="round",n.lineWidth=Math.max(5,15*s),n.beginPath(),n.moveTo(a-o,r-9*s),n.quadraticCurveTo(a,r+9*s,a+o,r-9*s),n.stroke(),n.fillStyle="#1b624f";for(let l of[-.72,-.36,.08,.47,.77]){let c=a+o*l,h=r-10*s;n.fillStyle="#0b584e",n.beginPath(),n.moveTo(c-16*s,h+5*s),n.lineTo(c+2*s,h-12*s),n.lineTo(c+16*s,h+5*s),n.closePath(),n.fill(),n.fillStyle="#249575",n.beginPath(),n.moveTo(c+2*s,h-12*s),n.lineTo(c+16*s,h+5*s),n.lineTo(c+2*s,h+5*s),n.closePath(),n.fill()}},Cm=(n,e,t)=>{let i=Yn(e.pathHalf*.12,9,31),s=e.y-(t==="jump"?i*3:e.pathHalf/et.halfWidth*3.5+i*1.5);n.globalAlpha=e.alpha,n.fillStyle=t==="jump"?"#dc754e":"#684f90",n.beginPath(),n.arc(e.x,s,i,0,Math.PI*2),n.fill(),n.strokeStyle="#ffffff",n.lineWidth=Math.max(2,i*.16),n.lineCap="round",n.lineJoin="round",n.beginPath();let r=t==="jump"?-1:1;n.moveTo(e.x,s-r*i*.42),n.lineTo(e.x,s+r*i*.42),n.moveTo(e.x-i*.32,s+r*i*.1),n.lineTo(e.x,s+r*i*.42),n.lineTo(e.x+i*.32,s+r*i*.1),n.stroke()},p1=(n,e,t)=>{let{x:i,y:s,pathHalf:r}=e,o=r/et.halfWidth*t.radius;n.fillStyle="rgba(21,48,61,0.26)",n.beginPath(),n.ellipse(i,s,o,o*.25,0,0,Math.PI*2),n.fill(),n.translate(i,s-o*.92),n.rotate(t.roll),n.fillStyle="#374859",n.beginPath(),n.moveTo(-o,0),n.lineTo(-o*.72,-o*.7),n.lineTo(0,-o),n.lineTo(o*.76,-o*.58),n.lineTo(o,o*.18),n.lineTo(o*.52,o*.84),n.lineTo(-o*.28,o*.94),n.lineTo(-o*.81,o*.57),n.closePath(),n.fill(),n.strokeStyle="#273746",n.lineWidth=Math.max(1.5,o*.06),n.stroke(),n.fillStyle="#c3dbe1",n.beginPath(),n.moveTo(-o*.72,-o*.7),n.lineTo(0,-o),n.lineTo(o*.49,-o*.73),n.lineTo(o*.16,-o*.54),n.lineTo(-o*.43,-o*.44),n.closePath(),n.fill()},m1=(n,e,t,i,s)=>{for(let r of[...s].sort((o,a)=>a.z-o.z)){if(r.z<-2||r.z>et.spawnDistance)continue;let o=ri(e,t,r,{...et,travel:i});n.save(),n.globalAlpha=o.alpha;let a=r.radius===void 0?void 0:r.radius/et.halfWidth;if(r.kind==="jump")u1(n,e,o,a),r.z>3&&Cm(n,o,"jump");else if(r.kind==="duck")r.variant==="bird"?d1(n,e,o):f1(n,e,o,a),r.z>3&&Cm(n,o,"duck");else if(r.variant==="rolling-boulder")p1(n,o,r);else{let l=o.pathHalf/et.halfWidth*2.35;r.variant==="rock"||r.variant==="rock-garden"?Pm(n,o.x,o.y,l,!0):Im(n,o.x,o.y,l,!0)}n.restore()}};async function $u(n){if(n.worldCanvas&&n.runtime)try{let{createMountainWorld:r}=await Promise.resolve().then(()=>(Rm(),Am)),o=r(n.worldCanvas);n.runtime.world3d=o,n.canvas.style.visibility="hidden",n.events.addEventListener("course:update",a=>{o.setCourse(a.detail)}),n.events.addEventListener("rider:update",a=>{o.render(a.detail)});return}catch(r){console.warn("3D mountain renderer unavailable; using the canvas view",r),n.worldCanvas.style.display="none"}let e=n.canvas.getContext("2d");if(!e)throw new Error("Mountain rendering requires a 2D canvas context");let t=0,i=[],s={crashFx:0,distance:0,hazards:[],phase:"idle"};n.events.addEventListener("course:update",r=>{s={crashFx:Number(r.detail?.crashFx)||0,distance:Number(r.detail?.distance)||0,hazards:Array.isArray(r.detail?.hazards)?r.detail.hazards:[],phase:r.detail?.phase??"idle"}}),n.events.addEventListener("rider:update",r=>{let o=r.detail?.state,a=r.detail?.camera,l=Number(o?.position?.across)||0,c=Number(a?.position?.across)||0,h=Yn(Number(a?.zoom)||1,.82,1),u=pd(n.canvas,l,c,h,et.halfWidth),d=s.phase==="idle"?0:Number(o?.position?.downhill)||s.distance;if(s.phase==="idle"?(t=0,i=[]):s.phase==="running"&&(t=Math.max(0,d),(o?.air??0)<.08&&(i.length===0||t-i.at(-1).downhill>=.45)&&i.push({across:l,downhill:t,speed:Number(o?.speed)||16}),i=i.filter(f=>t-f.downhill<42)),e.save(),e.translate(n.canvas.width/2,n.canvas.height/2),e.rotate(-(Number(a?.roll)||0)),e.translate(-n.canvas.width/2,-n.canvas.height/2),t1(e,n.canvas,u,d),n1(e,n.canvas,u,d,o?.surface??"powder",Number(o?.speed)||0),s1(e,n.canvas,u,d),o1(e,n.canvas,u,t,i),s.phase==="running"&&(o?.air??0)<.08){let f=o?.surface==="ice"?0:Yn((Number(o?.slash)||0)*.85+(Number(o?.skid)||0)*.5+(Number(o?.washout)||0)*.35,0,1),p=Math.sign(o?.slipAngle||o?.edge||r.detail?.input?.carve||1),y=n.canvas.width/2+(l-c)*14*h;o?.surface!=="ice"&&a1(e,n.canvas,p*f,t,Number(o?.landingImpact)||0,Number(o?.speed)||16,y)}i1(e,n.canvas,u,d,Number(o?.speed)||0),c1(e,n.canvas,u,d),h1(e,n.canvas,u,d),m1(e,n.canvas,u,d,s.hazards),l1(e,n.canvas,s.crashFx),e.restore()})}Au();Ko();Rc();Ko();var Ji=(n,e=0)=>Number.isFinite(n)?n:e,ju=()=>Object.freeze({active:null});function Lm(n,e,t,i={}){let s=!!(e?.grounded??e?.air<=0),r=!!(t?.grounded??t?.air<=0),o=n?.active??null,a=null;if(s&&!r){let l=Bu(Ji(t?.position?.downhill),Ji(t?.position?.across),6);o=l?{featureId:l.id,takeoffRotation:Ji(t?.boardRotation),peakAir:Ji(t?.air),maxRotation:0,grabTime:0}:null}if(o&&!r){let l=Math.max(0,Math.min(.1,Ji(t?.elapsed)-Ji(e?.elapsed)));o={...o,peakAir:Math.max(o.peakAir,Ji(t?.air)),maxRotation:Math.max(o.maxRotation,Math.abs(Ji(t?.boardRotation)-o.takeoffRotation)),grabTime:o.grabTime+(Ji(i.grab)>.5?l:0)}}if(o&&!s&&r){if(!t.crashed&&o.peakAir>=.45){let l=Math.floor((o.maxRotation+.32)/Math.PI),c=o.grabTime>=.12,h=Math.round(150+l*140+(c?80:0)+Math.min(100,o.peakAir*15));a=Object.freeze({featureId:o.featureId,label:["SIDE HIT",l?`${l*180}\xB0`:null,c?"GRAB":null].filter(Boolean).join(" \xB7 "),points:h})}o=null}return t?.crashed&&(o=null),Object.freeze({tracker:Object.freeze({active:o}),award:a})}var Nm="slopestyle.bestDistance",Dm="slopestyle.bestScore",Fm=16,g1=44,km=1.25,_1=1.15,Ks=(n,e,t)=>Math.min(t,Math.max(e,n)),x1=n=>{let e=Number.isFinite(n?.velocity?.downhill)?n.velocity.downhill:Number(n?.speed)||0;return n?.crashed?Math.max(0,e):Math.max(Xs(n?.position?.downhill).min,e)},y1=n=>Math.abs(n?.position?.across??0)>et.halfWidth,Om=(n,e,t=0)=>n.map(i=>{let s=i.worldDownhill-e;if(i.variant!=="rolling-boulder")return{...i,z:s};let r=i.acrossSpeed*t;return{...i,x:i.x+r,z:s,roll:i.roll+r/i.radius}}),Qu=.25,v1=(n,e,t={})=>{if(n.passed||Math.abs(n.z)>km)return!1;let i=e.position.across-n.x,s=Math.abs(i),r=Number(e.air)||0;if(n.kind==="jump"){let o=n.radius??et.halfWidth*.94;if(s>=o-Qu)return!1;let a=n.rootEnd&&i*n.rootEnd>o-Jo.rootPlate.width;return r<(a?Jo.rootPlate.clearance:Jo.clearance)}if(n.kind==="duck"){let o=n.variant==="bird"?.86:.88,a=n.radius??et.halfWidth*o;if(s>=a)return!1;if(n.stumpEnd){let l=i*n.stumpEnd;if(l>a-Mc.stumpWidth||l<Mc.restWidth-a)return!0}return(Number(t.crouch)||0)<.75}return n.variant==="rolling-boulder"?r<n.radius*1.85&&s<n.radius-Qu:r<(n.clearance??.35)&&s<(n.radius??1.05)-Qu},M1=(n,e)=>n+Math.random()*(e-n),Um=(n,e=0)=>{try{let t=localStorage.getItem(n),i=Number(t);return t!==null&&Number.isFinite(i)?Math.max(0,Math.floor(i)):e}catch{return e}},Bm=(n,e)=>{try{localStorage.setItem(n,String(Math.floor(e)))}catch{}},S1=()=>{if(document.querySelector("[data-slopestyle-styles]"))return;let n=document.createElement("style");n.dataset.slopestyleStyles="true",n.textContent=`
    * { box-sizing: border-box; }
    html, body { margin: 0; min-height: 100%; overflow: hidden; background: #8baab9; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    #game-root { position: relative; width: 100vw; height: 100vh; overflow: hidden; color: #f2f6f5; }
    #world-canvas, #game-canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; }
    #game-canvas { pointer-events: none; }
    #hud-root { position: absolute; inset: 22px 26px auto 26px; display: flex; justify-content: space-between; pointer-events: none; }
    .hud-card { min-width: 122px; border: 1px solid rgba(237, 249, 251, 0.18); border-radius: 5px; padding: 10px 14px; background: rgba(15, 34, 43, 0.42); box-shadow: 0 8px 28px rgba(28, 56, 67, 0.12); backdrop-filter: blur(12px); }
    .hud-label { display: block; color: rgba(238, 248, 249, 0.68); font-size: 0.66rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; }
    .hud-value { display: block; margin-top: 4px; color: #f7faf9; font-size: clamp(1.25rem, 2.3vw, 1.8rem); font-weight: 650; line-height: 1; font-variant-numeric: tabular-nums; }
    .hud-unit { margin-left: 3px; font-size: 0.75rem; font-weight: 600; opacity: 0.68; }
    .high-score-guide { position: fixed; left: 50%; bottom: max(18px, env(safe-area-inset-bottom)); width: min(480px, 54vw); transform: translateX(-50%); color: #f7faf9; }
    .high-score-guide[hidden] { display: none; }
    .high-score-guide-label { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.1em; text-shadow: 0 2px 8px #172b36; text-transform: uppercase; }
    .high-score-guide-track { position: relative; height: 4px; border-radius: 4px; background: rgba(247, 250, 249, 0.5); box-shadow: 0 1px 7px #172b36; }
    .high-score-guide-fill { display: block; width: var(--progress); height: 100%; border-radius: inherit; background: #fff0a4; }
    .high-score-guide-marker { position: absolute; top: 50%; right: 0; width: 4px; height: 18px; transform: translateY(-50%); border-radius: 2px; background: #fff0a4; box-shadow: 0 0 8px #fff0a4; }
    .high-score-guide.is-passed .high-score-guide-track { background: #fff0a4; box-shadow: 0 0 12px #fff0a4; }
    .high-score-celebration { position: fixed; inset: 0; overflow: hidden; }
    .high-score-banner { position: absolute; top: 24%; left: 0; right: 0; text-align: center; color: #fff0a4; font-size: clamp(2rem, 8vw, 5rem); font-weight: 800; text-shadow: 0 2px 12px #172b36; animation: high-score-flash 500ms ease-in-out 3; }
    .high-score-confetti { position: absolute; top: -16px; left: var(--left); width: 8px; height: 13px; background: var(--color); animation: confetti-fall var(--duration) var(--delay) ease-in both; }
    @keyframes high-score-flash { 50% { opacity: 0.5; } }
    @keyframes confetti-fall { to { transform: translate(var(--drift), 105vh) rotate(var(--spin)); } }
    @media (prefers-reduced-motion: reduce) {
      .high-score-banner { animation: none; }
      .high-score-confetti { display: none; }
    }
    #overlay-root { position: absolute; inset: 0; display: grid; place-items: center; padding: 24px; pointer-events: none; }
    .overlay-panel { width: min(540px, 92vw); border: 1px solid rgba(234, 247, 248, 0.16); border-radius: 6px; padding: clamp(26px, 4vw, 42px); background: rgba(18, 39, 49, 0.82); box-shadow: 0 22px 75px rgba(17, 36, 46, 0.28); backdrop-filter: blur(18px); text-align: left; pointer-events: auto; }
    .overlay-panel h1 { margin: 0 0 12px; font-size: clamp(2.6rem, 6vw, 4.2rem); font-weight: 680; line-height: 0.96; letter-spacing: -0.055em; color: #f5f8f6; }
    .overlay-panel p { margin: 12px 0 0; color: #cedfdf; line-height: 1.48; }
    .overlay-kicker { margin: 0 0 12px !important; color: #a6c7cf !important; font-size: 0.72rem; font-weight: 750; letter-spacing: 0.2em; text-transform: uppercase; }
    .primary-action { min-width: 170px; margin-top: 25px; border: 0; border-radius: 4px; padding: 13px 23px; background: #e9f0ed; color: #203d46; cursor: pointer; font: inherit; font-size: 0.88rem; font-weight: 750; letter-spacing: 0.06em; text-transform: uppercase; }
    .primary-action:hover { background: #ffffff; }
    .primary-action:focus-visible { outline: 3px solid #b5dce3; outline-offset: 3px; }
    .run-note { margin-top: 23px !important; color: #a7c0c4 !important; font-size: 0.78rem; }
    .run-stat { margin-top: 22px !important; color: #f6faf9 !important; font-size: 2.4rem; font-weight: 650; line-height: 1; font-variant-numeric: tabular-nums; }
    .trick-callout { position: absolute; left: 50%; top: 75px; transform: translateX(-50%); color: #fff7e8; font-size: clamp(0.8rem, 1.6vw, 1rem); font-weight: 800; letter-spacing: 0.11em; text-align: center; text-shadow: 0 2px 12px #1d3946; white-space: nowrap; }
    .trick-callout strong { display: block; margin-top: 3px; font-size: clamp(1.4rem, 3vw, 2.2rem); letter-spacing: 0; }
    .fall-callout { border: 0; background: transparent; box-shadow: none; color: white; text-align: center; animation: fallaway 1.35s ease-in forwards; }
    .fall-callout h1 { font-size: clamp(2.6rem, 7vw, 5rem); }
    .is-hidden { display: none !important; }
    @media (max-width: 560px) { #hud-root { inset: 12px 12px auto 12px; } .hud-card { min-width: 90px; padding: 8px 10px; } .high-score-guide { width: calc(100vw - 32px); } .overlay-panel { padding: 25px; } }
    @keyframes fallaway {
      0% { opacity: 1; transform: translateY(-8vh) scale(1); }
      100% { opacity: 0; transform: translateY(28vh) scale(0.34); }
    }
  `,document.head.append(n)},b1=()=>{let n,e,t,i=0,s=0,r=()=>(n||(n=new(window.AudioContext||window.webkitAudioContext)),n.state==="suspended"&&n.resume(),n),o=c=>{if(t)return t;let h=Math.floor(c.sampleRate*2);t=c.createBuffer(1,h,c.sampleRate);let u=t.getChannelData(0),d=19341;for(let f=0;f<h;f+=1)d=Math.imul(d,1664525)+1013904223|0,u[f]=d/2147483648*.5;return t},a=(c,h,u)=>{let d=r(),f=d.createBufferSource(),p=d.createBiquadFilter(),y=d.createGain();f.buffer=o(d),p.type="bandpass",p.frequency.value=h,p.Q.value=.5,y.gain.setValueAtTime(.001,d.currentTime),y.gain.linearRampToValueAtTime(u,d.currentTime+.012),y.gain.exponentialRampToValueAtTime(.001,d.currentTime+c),f.connect(p),p.connect(y),y.connect(d.destination),f.start(d.currentTime,0,c)},l=()=>{if(e)return;let c=r(),h=c.createBufferSource();h.buffer=o(c),h.loop=!0;let u=(d,f)=>{let p=c.createBiquadFilter();p.type=d,p.frequency.value=f;let y=c.createGain();return y.gain.value=0,h.connect(p),p.connect(y),y.connect(c.destination),{filter:p,gain:y}};e={source:h,snow:u("highpass",1600),skid:u("bandpass",900),wind:u("lowpass",420)},h.start()};return Object.freeze({startRide(){l(),i=0,s=0},stopRide(){if(!e)return;let c=r();if(e){for(let h of[e.snow,e.skid,e.wind])h.gain.gain.setTargetAtTime(1e-4,c.currentTime,.06);e.source.stop(c.currentTime+.2),e=void 0}},ride(c){if(!e)return;let h=r(),u=Ks(c.speed/g1,0,1),d=c.air<=0&&!c.crashed?1:0,f={groomed:.034,powder:.014,ice:.048,slush:.036,chop:.042,rail:.02}[c.surface]??.03,p=c.surface==="ice"?2500:c.surface==="powder"?900:1600;e.snow.filter.frequency.setTargetAtTime(p+u*700,h.currentTime,.07),e.snow.gain.gain.setTargetAtTime(d*f*(.25+u*.75),h.currentTime,.04),e.skid.gain.gain.setTargetAtTime(d*(c.skid*.046+c.slash*.016),h.currentTime,.035),e.wind.gain.gain.setTargetAtTime((.005+u*u*.045)*(1-(c.crouchAmount??0)*.2),h.currentTime,.09),c.slash>.42&&i<=.42&&a(.14,750,.02),c.landingImpact>1.5&&s<=1.5&&a(.2,280,.04),i=c.slash,s=c.landingImpact},jump(){a(.09,1200,.015)},crash(){a(.32,220,.09)},fall(){a(.3,330,.035)}})},w1=n=>{n.innerHTML=`
    <div class="hud-card" aria-live="polite">
      <span class="hud-label">Distance</span>
      <strong class="hud-value" data-distance>0 m</strong>
    </div>
    <div class="hud-card" aria-live="polite">
      <span class="hud-label">Speed</span>
      <strong class="hud-value" data-speed>0<span class="hud-unit">km/h</span></strong>
    </div>
    <div class="hud-card" aria-live="polite">
      <span class="hud-label">Score</span>
      <strong class="hud-value" data-score>0</strong>
    </div>
    <div class="trick-callout is-hidden" data-trick></div>
    <div class="high-score-guide" data-high-score-guide hidden>
      <div class="high-score-guide-label"><span data-high-score-label>High score</span><span data-high-score></span></div>
      <div class="high-score-guide-track" aria-hidden="true">
        <span class="high-score-guide-fill"></span><span class="high-score-guide-marker"></span>
      </div>
    </div>
    <div class="high-score-celebration" data-celebration></div>
  `;let e=n.querySelector("[data-high-score-guide]"),t=n.querySelector("[data-high-score-label]"),i=n.querySelector("[data-high-score]"),s=n.querySelector("[data-celebration]"),r;return Object.freeze({celebrateHighScore(){let o=["#fff0a4","#ff9e80","#a4e8e0","#c3b5ff"];s.innerHTML=`<div class="high-score-banner" role="status">HIGH SCORE</div>
        ${Array.from({length:32},(a,l)=>{let c=l*37%100,h=l*53%181-90,u=l%2?540:-420;return`<span aria-hidden="true" class="high-score-confetti" style="--left:${c}%;--drift:${h}px;--spin:${u}deg;--color:${o[l%o.length]};--duration:${1.5+l%7*.1}s;--delay:${l%9*.05}s"></span>`}).join("")}`,window.clearTimeout(r),r=window.setTimeout(()=>{s.replaceChildren()},2600)},update({distance:o,phase:a,runHighScore:l,score:c,speed:h,trickNotice:u,trickNoticeTimer:d}){n.querySelector("[data-distance]").textContent=`${Math.floor(o)} m`,n.querySelector("[data-speed]").innerHTML=`${Math.round(h*3.6)}<span class="hud-unit">km/h</span>`,n.querySelector("[data-score]").textContent=String(Math.floor(c)),e.hidden=a!=="running"||l===null;let f=l!==null&&c>l,p=String(l??0);t.textContent=f?"New high score":"High score",i.textContent!==p&&(i.textContent=p),e.style.setProperty("--progress",`${l>0?Math.min(100,c/l*100):f?100:0}%`),e.classList.toggle("is-passed",f);let y=n.querySelector("[data-trick]");if(y.classList.toggle("is-hidden",!u||d<=0),u&&d>0){y.textContent=u.label;let m=document.createElement("strong");m.textContent=`+${u.points}`,y.append(m)}}})},E1=Object.freeze([-.81,-.54,-.27,0,.27,.54,.81]),T1=7,A1=16,R1=(n,e,t)=>{let i=n.map(({x:r})=>1/(1+((r-e)/T1)**2)),s=t()*i.reduce((r,o)=>r+o,0);for(let r=0;r<n.length;r+=1)if(s-=i[r],s<=0)return n[r];return n.at(-1)},C1=(n,e,t,i=0,s=Math.random)=>{let r=et.halfWidth,o=([v,M])=>v+s()*(M-v),a=e+et.spawnDistance,l={id:n.nextHazardId,passed:!1,worldDownhill:a,z:et.spawnDistance};if(n.nextHazardId===n.nextBoulderId){n.nextBoulderId+=5+Math.floor(s()*3);let v=s()<.5?1:-1,M=Ks(Number(i)||0,-r+3,r-3)+v*o([.15,1.5]),S=Ks(M-v*A1,-r*.86,r*.86);return{...l,kind:"steer",variant:"rolling-boulder",radius:_1,acrossSpeed:(M-S)*t/et.spawnDistance,roll:0,x:S}}let c=Js(Math.max(0,Math.round((a-Xi)/qi))),h=a>=c.start-4&&a<=c.lip+42;if(!h&&n.nextHazardId>=n.nextLongLogId){let v=n.nextLongLogKind;return n.nextLongLogId=n.nextHazardId+8+Math.floor(s()*5),n.nextLongLogKind=v==="jump"?"duck":"jump",{...l,kind:v,variant:"full-width-log",radius:r+.75,x:0}}let u=s(),d="steer";n.dodged>4&&u>.82?d="duck":n.dodged>2&&u>.64&&(d="jump");let f=d==="jump"?{variant:"fallen-tree",radius:o(Jo.halfLength),rootEnd:s()<.5?-1:1}:d==="duck"?{variant:"snapped-tree",radius:o(Mc.halfLength),stumpEnd:s()<.5?-1:1}:s()>.38?{variant:"tree-island",radius:o(Eu.radius),clearance:Eu.clearance}:{variant:"rock-garden",radius:o(Tu.radius),clearance:Tu.clearance},p=r-f.radius-1.5,y=h?0:1.2,m=E1.map((v,M)=>({lane:M,x:Ks(v*r+(s()*2-1)*y,-p,p)})).filter(({lane:v,x:M})=>v!==n.lastLane&&(!h||Math.abs(M-c.centerX)>=f.radius+3.9)),g=R1(m,Number(i)||0,s);return n.lastLane=g.lane,{...l,kind:d,...f,x:g.x}},I1=n=>M1(Ks(40-n*.25,28,40),Ks(58-n*.35,37,55)),zm=(n,e)=>({best:n,bestScore:e,runHighScore:e,celebratedHighScore:!1,crashFx:0,distance:0,score:0,trickPoints:0,trickNotice:null,trickNoticeTimer:0,dodged:0,fallTimer:0,finalDistance:0,hazards:[],lastLane:-1,lastRiderDownhill:0,nextBoulderId:4+Math.floor(Math.random()*3),nextHazardId:1,nextLongLogId:6+Math.floor(Math.random()*3),nextLongLogKind:Math.random()<.5?"jump":"duck",phase:"idle",spawnLeft:12,speed:0});async function ed(n){S1();let e=b1(),t=w1(n.hudRoot),i=zm(Um(Nm),Um(Dm,null)),s,r=0,o,a=ju(),l=()=>{let M=n.canvas.getBoundingClientRect(),S=Math.min(window.devicePixelRatio||1,2);n.canvas.width=Math.max(1,Math.floor(M.width*S)),n.canvas.height=Math.max(1,Math.floor(M.height*S))},c=()=>{n.events.dispatchEvent(new CustomEvent("course:update",{detail:Object.freeze({crashFx:i.crashFx,distance:i.distance,hazards:Object.freeze(i.hazards.map(M=>Object.freeze({...M}))),phase:i.phase})}))},h=()=>{n.overlayRoot.innerHTML=`
      <div class="overlay-panel">
        <p class="overlay-kicker">An endless descent</p>
        <h1>Slopestyle</h1>
        <p>Read the terrain, set an edge, and find a line through the mountain. Cut toward the flagged side hits, grab or spin, and land clean for trick points. The pace builds as you descend.</p>
        <button class="primary-action" type="button" data-start>Drop in</button>
        <p class="run-note">A/D carve \xB7 \u2190/\u2192 flick or skid \xB7 \u2193 crouch or grab \xB7 W/S shift weight \xB7 Space or \u2191 jump<br>Best run: ${Math.floor(i.best)} m \xB7 Best score: ${Math.floor(i.bestScore)}</p>
      </div>
    `,n.overlayRoot.querySelector("[data-start]").addEventListener("click",f,{once:!0})},u=()=>{n.overlayRoot.innerHTML=`
      <div class="overlay-panel">
        <p class="overlay-kicker">Run ended</p>
        <h1>Back to the top</h1>
        <p class="run-stat">${Math.floor(i.score)} points</p>
        <p>${Math.floor(i.finalDistance)} m ridden \xB7 Best run: ${Math.floor(i.best)} m \xB7 Best score: ${Math.floor(i.bestScore)}</p>
        <button class="primary-action" type="button" data-restart>Ride again</button>
      </div>
    `,n.overlayRoot.querySelector("[data-restart]").addEventListener("click",f,{once:!0})},d=()=>{n.overlayRoot.innerHTML=`
      <div class="overlay-panel fall-callout">
        <h1>Off the mountain</h1>
      </div>
    `},f=()=>{i={...zm(i.best,i.bestScore),phase:"running",spawnLeft:4,speed:Fm},s=void 0,r=0,o=void 0,a=ju(),n.overlayRoot.innerHTML="",n.events.dispatchEvent(new CustomEvent("rider:reset",{detail:{speed:Fm}})),c(),e.startRide()},p=()=>{i.score<=(i.bestScore??0)||(i.bestScore=i.score,!i.celebratedHighScore&&(i.celebratedHighScore=!0,t.celebrateHighScore()))},y=(M,S)=>{if(i.finalDistance=i.distance,i.crashFx=.8,i.best=Math.max(i.best,Math.floor(i.distance)),p(),i.bestScore??(i.bestScore=i.score),Bm(Nm,i.best),Bm(Dm,i.bestScore),e.stopRide(),M==="cliff"){n.events.dispatchEvent(new CustomEvent("rider:impact",{detail:S})),i.phase="falling",i.fallTimer=1.35,e.fall(),d();return}i.phase="crashed",M==="hazard"&&n.events.dispatchEvent(new CustomEvent("rider:impact",{detail:S})),e.crash(),u()},m=()=>{i.dodged+=1},g=(M,S)=>{let{input:T,state:x}=M,_=x1(x),E=Number.isFinite(x.position.downhill)?x.position.downhill:i.lastRiderDownhill,C=Math.max(0,E-i.lastRiderDownhill);if(i.lastRiderDownhill=E,e.ride(x),y1(x)){y("cliff",{kind:"course-edge",x:x.position.across});return}if(T.jump>0&&r<=0&&e.jump(),r=T.jump,i.speed=x.speed,i.distance+=Math.max(C,_*S),i.score=Math.floor(i.distance)+i.trickPoints,i.trickNoticeTimer=Math.max(0,i.trickNoticeTimer-S),i.spawnLeft-=C,i.hazards=Om(i.hazards,E,S),i.spawnLeft<=0){let R=C1(i,E,_,x.position.across);R&&(i.hazards.push(R),i.nextHazardId+=1),i.spawnLeft=I1(i.speed)}for(let R of i.hazards){if(v1(R,x,T)){y("hazard",R);return}!R.passed&&R.z<-km&&(R.passed=!0,m())}i.hazards=i.hazards.filter(R=>R.z>-5);let I=Lm(a,o??x,x,M.pose);a=I.tracker,o=x,I.award&&(i.trickPoints+=I.award.points,i.score=Math.floor(i.distance)+i.trickPoints,i.trickNotice=I.award,i.trickNoticeTimer=1.9),i.bestScore!==null&&p()},v=M=>{i.fallTimer-=M,i.fallTimer<=0&&(i.phase="crashed",e.crash(),u())};n.events.addEventListener("rider:update",M=>{let S=performance.now(),T=s===void 0?0:Ks((S-s)/1e3,0,.05);s=S,i.crashFx=Math.max(0,i.crashFx-T),i.phase==="running"?g(M.detail,T):i.phase==="falling"&&v(T),i.phase!=="running"&&(i.hazards=Om(i.hazards,Number(M.detail?.state?.position?.downhill)||0)),t.update(i),c()}),window.addEventListener("resize",l),l(),t.update(i),c(),h()}Pu();qo();_u();var P1=(n,e,t)=>Math.min(t,Math.max(e,n)),jo=n=>Math.sin(Math.PI*P1(n,0,1))**2;function td({airborne:n=0,airOpen:e=0,airStyle:t=0,collapse:i=0,crouch:s=.3,drift:r=0,elapsed:o=0,float:a=0,lead:l,lift:c=0,speed:h=0,stumble:u=0,sway:d=0,swing:f=0,switchRiding:p=!1,tilt:y=0,trail:m}={}){let g={...xs[0]},v={...xs[1]},M=Math.max(0,s-.3),S=Math.max(0,y),T=Math.max(0,-y),x=M*(1-n*.7);for(let _ of[g,v])_.x+=x*.16+T*.22-d*.3,_.y+=x*.18+n*.12+e*.08+c*.1+i*.3,_.out+=x*.07+n*.07+e*.1-h*.03+i*.3;g.y+=a,v.y+=a*.85,v.x+=S*.12-h*.06,v.y-=S*.2+T*.05,v.out+=S*.1+T*.12,g.x+=n*.1,g.y+=S*.12+T*.08,v.x-=n*.08,g.out+=S*.08,g.x+=t*.12,g.y-=t*.06,v.x-=t*.12,v.y+=t*.12,v.out+=t*.08,g.x+=r*.012,g.y+=r*.02,v.y-=r*.016,g.x-=u*.05,g.y+=u*(.3+Math.sin(o*13)*.1),g.out+=u*.22,v.x-=u*.12,v.y+=u*(.24+Math.sin(o*13+2.1)*.1),v.out+=u*.26;for(let[_,E]of[[g,l],[v,m]])E&&(_.x+=E.x??0,_.y+=E.y??0,_.out+=E.out??0);if(f){let _=Math.cos(f),E=Math.sin(f);for(let[C,I]of p?[[g,1],[v,-1]]:[[g,-1],[v,1]]){let R=I*(.258+C.out),P=C.x*_-R*E;C.out=I*(C.x*E+R*_)-.258,C.x=P}}return Object.freeze(p?[Object.freeze(v),Object.freeze(g)]:[Object.freeze(g),Object.freeze(v)])}var nd=Object.freeze({shimmy:Object.freeze({seconds:.9,at(n){let e=Math.sin(2*Math.PI*n)*Math.sin(Math.PI*n);return{styleYaw:e*.22,styleRoll:e*.06,crouch:jo(n)*.03}}}),pump:Object.freeze({seconds:.85,at(n){let e=jo((n-.5)/.5);return{crouch:jo(n/.62)*.13-e*.05,stylePitch:e*.04}}}),press:Object.freeze({seconds:.95,at(n){let e=jo(n);return{stylePitch:e*.09,foreAft:-e*.5,spineSide:e*.09,crouch:e*.05}}}),reach:Object.freeze({seconds:1.2,at(n){let e=jo(n);return{crouch:e*.1,spineSide:e*.1,headLook:e*.12,trail:{x:-e*.1,y:-e*.17,out:e*.1}}}})}),Hm=Object.freeze(["shimmy","pump","reach","press","pump","shimmy","press","reach"]),Gm=n=>Hm[n%Hm.length],id=n=>{let e=Math.sin(n*127.1+311.7)*43758.5453;return 2.2+(e-Math.floor(e))*2.1};var be=(n,e,t)=>Math.min(t,Math.max(e,n)),je=(n,e=0)=>Number.isFinite(n)?n:e,zr=n=>Math.atan2(Math.sin(n),Math.cos(n));function L1(n,e={}){let t=Math.abs(n.edge),i=be((je(n.speed,8)-8)/22,0,1),s=Math.sign(n.edge||n.lean||1),r=je(n.elapsed),o=n.surface!=="rail"&&t<.12&&(n.air??0)<=0?(Math.sin(r*1.8+.15)*.05+Math.sin(r*.77+.8)*.02)*(1-t/.12):0,a=(Math.sin(r*1.3)+Math.sin(r*.47+.8)*.35)*.022*(1-i*.65)*(1-t),l=be((n.air??0)/.25,0,1),c=be((n.verticalVelocity??0)/7.8,-1,1),h=l*Math.max(0,c),u=l*(1-Math.abs(c)),d=c<0?l*be((.8-je(n.air))/.8,0,1):0,f=be(n.compression??0,0,1),p=be(n.gForce??0,0,1.6),y=be(n.skid??0,0,1),m=be(n.slash??0,0,1),g=be(n.bumpImpact??0,0,1),v=be(n.chatter??0,0,1),M=be((je(n.impactMeter)-70)/30,0,1),S=Math.sin(r*11.5)*M*.055,T=be(Number.isFinite(e.crouch)?e.crouch:0,0,1),x=be(Number.isFinite(e.stretch)?e.stretch:0,0,1),_=Number.isFinite(n.terrainHeight)?n.terrainHeight:0,E=n.elapsed*n.speed*1.7,C=be(n.boardLightness??0,0,1),I=m*(1-C),R=be(n.crouchAmount??0,0,1),P=be((je(n.landingImpact)-1.5)/8,0,1)*(1-l),B=be(je(n.lean,n.edge)*(.18+i*.48)*(1-l*.6)+s*p*.08+a+S,-.8,.8),L=zr(je(n.boardRotation,je(n.boardYaw,n.heading))-je(n.torsoRotation,je(n.torsoYaw,n.heading)))+l*je(n.tweak)*1.35,G=1+Math.sin(r*17.3+.4)*.08*m,X=n.air>0?be(1-je(n.airtime)/.18,0,1):0,V=(n.edge??0)*(n.stance==="goofy"?-1:1)>=0,ne=l?0:_*1.35+Math.sin(E)*v*.045-C*.075,W=l?0:(Number.isFinite(n.bodyHeave)?n.bodyHeave:_)*1.35-C*.035,j=n.crashed&&je(n.crashTimer)<=0?2:je(n.crashTimer),te=n.crashed?be(2-j,0,2):0,Ie=Math.max(0,je(n.crashSpeed,je(n.speed))),Ue=be((Ie-5)/25,0,1),Q=n.crashed?be(te/.12,0,1)*(1-be((te-1.15)/.85,0,1)):0,Ee=n.crashed?be((te-.55)/.4,0,1)*(1-be((te-1.35)/.5,0,1)):0,ve=A=>{let b=be(A,0,1);return b*b*(3-2*b)},U=n.crashed?te<.32?ve(te/.32):te<1.28?1:te<1.7?1-ve((te-1.28)/.42)*.5:(1-ve((te-1.7)/.3))*.5:0,Y=n.crashed?ve((te-.14)/.26)*(1-be((te-1.05)/.35,0,1)):0,ee=n.crashed?ve((te-1.28)/.72):0,Z=n.switchRiding?-1:1,K=Math.sign(je(n.crashSpin))||1,le=Math.abs(je(n.crashAngularVelocity))>.01?je(n.crashAngularVelocity):K*(.65+Ue*2.4),xe=n.crashReason==="impact-overload"&&Ie>=11,ge=n.crashed?n.crashReason==="impact-overload"&&!xe?"sit":n.crashReason==="hazard"||K===Z?"front":"back":"",Le=.56+Ue*.54,we=n.crashed?te<.12?ve(te/.12):te<Le?1-ve((te-.12)/Math.max(.01,Le-.12)):0:0,We=be((te-.1)/Math.max(.01,Le-.1),0,1),Se=Math.sin(Math.PI*We)*Math.sign(le||K)*(ge==="sit"?.08+Ue*.18:.22+Ue*.82+be(Math.abs(le)/4.2,0,1)*.46)*we,_e=n.crashed?U*be((te-.34)/.2,0,1)*(1-we*.35):0,Ye=n.crashed?ve((te-.06)/.3)*(1-ee*.65):0,Ke=(ge==="sit"?.05+Ue*.14:.18+Ue*.45)*we*(1-ee*.8),st=je(n.heading),ft=je(n.boardYaw,st),D=["edge-catch","landing-edge","rail-edge"].includes(n.crashReason),pt=Math.cos(zr(st-ft))>=0?ft:zr(ft+Math.PI),tt=n.crashed&&D?zr(ft-K*Math.PI/2):n.crashed?pt:st,rt=te<.4?1.1+te/.4*1.1:te<1.28?2.2:2.2*(1-ve((te-1.28)/.72)),fe=Math.max(R,T*.9),bt=be(.26+i*.015+t*(.11+i*.06)+fe*.56+l*.18+u*.16-d*.12-h*.1+g*.1+p*.05+P*.12+I*.14-y*.04,.2,.86),k=Math.sin(r*1.09)+Math.sin(r*.73+.8)*.4,qe=be(Q+je(n.washout)*.2+be(je(n.stumble)/wc,0,1)*.6+Math.max(0,je(n.landingImpact)-3)*.1+je(n.bumpImpact)*.05+M*.28,0,1);return Object.freeze({arms:td({airborne:l,airOpen:d,collapse:Q,crouch:bt,drift:k,elapsed:r,lift:h,speed:i,stumble:qe,switchRiding:!!n.switchRiding,tilt:B*Z}),boardRoll:be(je(n.edge)*(.26+i*.86)*(n.surface==="rail"?.1:1-l*.7)+o+je(n.terrainRoll)*.18+Math.sin(E*3.1)*v*.012+S*.5,-1.2,1.2),bodyTilt:B,boardSwing:L*G,boardFlex:be(Math.abs(je(n.pressAmount))*.55+p*.22+je(n.popCharge)*.35+f*.45+g*.16,0,1),snowResponse:be(f*.55+g*.5+v*.12,0,1),boardYaw:n.crashed?ft:n.boardYaw??n.heading,hipCountershift:be(t*(.03+i*.14)*(1-y*.45)*(1-l),0,.2),bodyYaw:n.torsoYaw??n.heading,bodySpin:(n.torsoRotation??n.torsoYaw??n.heading)-(n.heading??0)-(n.switchRiding?Math.PI:0),boardBodyRotation:(n.boardRotation??n.boardYaw??n.heading)-(n.torsoRotation??n.torsoYaw??n.heading),bob:W,boardBob:ne,airborne:l,airOpen:d,flickBite:I,boardPitch:l*c*.18+X*.34+(n.terrainPitch??0)*.1+(n.noseFloat??0)*.12+(n.pressAmount??0)*.15,boardSlip:be(n.slipAngle??0,-.75,.75),boardTweak:be(n.tweak??0,-1,1)*1.35,butter:be(n.butter??0,0,1),press:be((n.pressAmount??0)+(n.butter??0)*.7,-1,1),crouch:bt,fall:U,fallBrace:Y,fallHeading:tt,fallYawCarry:n.crashed?be(.96+Ue*.03+Math.abs(je(n.boardOffset))*.02,.96,.99):0,fallKind:ge,fallSide:K,fallSlide:_e,fallThrow:Ye,fallTumble:Se,fallAngularVelocity:le,fallBoardLift:Ke,fallRotation:n.crashed?(Math.sign(n.crashSpin)||1)*rt:0,crashCollapse:Q,crashSit:Ee,crashRecovery:ee,foreAft:be(((n.frontFootPressure??.5)-.5)*2-(n.noseFloat??0)*.24,-1,1),handDrag:be((Math.abs(n.lean??0)-.62)*1.4+T*.5+(n.washout??0)*.15,0,1),grab:l*T,jumpStretch:be(h+X*.58+d*.33+l*x*.32+C*.14*(1-l),0,1),lean:be(B/.78,-1.04,1.04),legOffset:be(je(n.legOffset),-xn,Wn),spray:l?0:be((n.crashed?1:0)+m*.92+y*.24+t*.025+g*(n.surface==="powder"?.24:.08)+be((n.landingImpact??0)/9,0,.35),0,1),scarfFlutter:be((n.speed??0)/34,0,1)*Math.sin((Number(n.elapsed)||0)*(5+(n.speed??0)*.18)),stance:n.stance??"regular",switchRiding:!!n.switchRiding,toeSide:V,headLook:be(je(e.carve)*.7+je(n.turnRate)*.08+Math.sin(r*.43+Math.sin(r*.19))*.05*(1-t),-1,1),handDrift:k,clothFlutter:be(je(n.speed)/34,0,1)*(Math.sin(r*je(n.speed)*1.7)*.6+Math.sin(r*je(n.speed)*2.63+.5)*.25),breath:Math.sin(r*1.67)*.5,hipTwist:be(L*.68,-1,1),shoulderTwist:be(-L*.16-je(n.edge)*.045,-.4,.4),armLag:0,clothLag:0,stumble:qe,airStyle:0,flourish:"",spineHinge:0,spineSide:0,spineTwist:0,stylePitch:0,styleRoll:0,styleYaw:0,upperBodyTwist:n.edge*-.22-Math.sign(n.edge)*y*.08+be(e.steer??0,-1,1)*.025})}var Dc=(n=0)=>({value:n,velocity:0}),At=(n,e,t,i,s=.74)=>{let r=Math.max(1,Math.ceil(i*120)),o=i/r,a=t*Math.PI*2;for(let l=0;l<r;l+=1){let c=(e-n.value)*a**2-2*s*a*n.velocity;n.velocity+=c*o,n.value+=n.velocity*o}return n.value},N1=(n,e,t,i,s)=>{let r=Math.max(1,Math.ceil(i*120)),o=i/r,a=t*Math.PI*2;for(let l=0;l<r;l+=1){let c=-e-n.value*a**2-2*s*a*n.velocity;n.velocity+=c*o,n.value+=n.velocity*o}return n.value},sd=(n,e,t,i)=>{let s=zr(e-n.value);return n.value=zr(n.value+s*(1-Math.exp(-t*i))),n.value},D1=["airStyle","airOpen","arm","boardTweak","cloth","crouch","drag","airborne","boardPitch","boardRoll","crashCollapse","crashSit","fall","fallBoard","fallBrace","fallHeading","fallThrow","fallTumble","float","foreAft","grab","head","hinge","hips","jump","lean","recovery","boardSwing","boardYaw","bodyYaw","shoulders","side","stumble","sway","swing","twist"],Vm=()=>Object.fromEntries(D1.map(n=>[n,Dc()])),Wm=()=>({active:"",age:0,calm:0,count:0,ease:0,gap:id(0),grabLock:0,grabReleaseAge:0,jumps:0,armPose:null,rising:void 0,wasAirborne:!1});function Xm(){let n=Vm(),e=Wm(),t=!1;return Object.freeze({reset(){n=Vm(),e=Wm(),t=!1},step(i,s={},r=0){let o=L1(i,s),a=be(je(r),0,.1),l=be(je(s.steer),-1,1),c=be(je(s.carve),-1,1),h=be(je(s.crouch),0,1),u=je(i.elapsed),d=je(i.speed),f=be((d-8)/22,0,1),p=o.boardSwing;t||(n.airOpen.value=o.airOpen,n.airborne.value=o.airborne,n.boardPitch.value=o.boardPitch,n.boardRoll.value=o.boardRoll,n.boardTweak.value=o.boardTweak,n.crouch.value=o.crouch,n.drag.value=o.handDrag,n.foreAft.value=o.foreAft,n.fall.value=o.fall,n.fallBoard.value=o.fallBoardLift,n.fallBrace.value=o.fallBrace,n.fallHeading.value=o.fallHeading,n.fallThrow.value=o.fallThrow,n.fallTumble.value=o.fallTumble,n.boardSwing.value=o.boardSwing,n.jump.value=o.jumpStretch,n.lean.value=o.bodyTilt,n.recovery.value=o.crashRecovery,n.crashCollapse.value=o.crashCollapse,n.crashSit.value=o.crashSit,n.boardYaw.value=o.boardYaw,n.bodyYaw.value=o.bodyYaw,n.sway.value=o.bodyTilt,t=!0);let y=At(n.boardSwing,p,4.8,a,.45),m=je(i.air)<.3&&!i.crashed&&d>6&&Math.abs(l)<.1&&Math.abs(c)<.15&&h<.1&&Math.abs(je(i.edge))<.22&&je(i.slash)<.1&&o.stumble<.25;e.ease+=(Number(m)-e.ease)*(1-Math.exp(-a*(m?2.5:3.6)));let g=e.ease*(1-f*.45);e.calm=m?e.calm+a:0,!e.active&&e.calm>=e.gap&&o.airborne<=0&&(e.active=Gm(e.count),e.age=0);let v={};if(e.active){e.age+=a;let ue=e.age/nd[e.active].seconds;ue<1?v=nd[e.active].at(ue):(e.active="",e.calm=0,e.count+=1,e.gap=id(e.count))}let M=ue=>je(v[ue])*g;o.airborne>0&&!e.wasAirborne&&(e.jumps+=1),e.wasAirborne=o.airborne>0;let S=je(i.verticalVelocity)<0,T=S?be(1-(je(i.air)-.25)/.7,0,1):0;i.crashed||o.airborne<.05?(e.grabLock=0,e.grabReleaseAge=0):h>.25?(e.grabLock=1,e.grabReleaseAge=0):e.grabLock>0&&(e.grabReleaseAge+=a);let x=S?Math.max(0,je(i.air))/Math.max(.5,-je(i.verticalVelocity)):1/0,_=S?be(x/.12,0,1):1,E=e.grabLock*(1-be(e.grabReleaseAge/.18,0,1)),C=o.airborne*Math.max(h,E)*_,I=(1-be(Math.abs(je(i.tweak))*3,0,1))*(1-h)*(1-Math.abs(l))*(1-be(Math.abs(je(i.spinVelocity))/2.5,0,1))*(1-C),R=be(At(n.airStyle,i.crashed?0:o.airborne*I*(1-T)*be((je(i.airtime)-.1)/.25,0,1),3.2,a,.85),0,1),P=e.jumps%2===0?-1:1,B=M("styleYaw")+P*R*.24,L=M("styleRoll")-P*R*.07,G=M("stylePitch")-R*.05,X=Math.sin(u*1.8+.15)**2*.03*e.ease,V=o.headLook*(1-o.airborne*.88)+M("headLook")*(1-o.airborne*.65),ne=At(n.head,V,o.airborne>.1?8:5.5,a,.9),W=At(n.hips,(y+B)*.68,2.7,a,.88),j=At(n.shoulders,o.shoulderTwist+W*.12,1.45,a,.92),te=At(n.arm,-y*.23-j*.4,1.7,a,.92),Ie=At(n.cloth,-y*.9-W*.22,2.2,a,.9),Ue=At(n.lean,o.bodyTilt,3.4,a,.92),Q=be(o.crouch+X+M("crouch")+R*.07,0,1),Ee=be(At(n.crouch,Q,Q>n.crouch.value?6.5:1.9,a,.7),0,1),ve=At(n.stumble,o.stumble,2.4,a),U=At(n.grab,C,C>n.grab.value?6.4:9,a,.9);h<=.25&&e.grabReleaseAge>0&&(U=Math.min(U,C),n.grab.value=U);let Y=be(At(n.jump,o.jumpStretch,o.jumpStretch>n.jump.value?4.8:3.2,a,.86),0,1),ee=be(At(n.airOpen,o.airOpen,o.airOpen>n.airOpen.value?3.4:4.5,a,.84),0,1),Z=be(At(n.boardTweak,o.boardTweak,5.8,a,.82),-1.35,1.35),K=be(At(n.airborne,o.airborne,o.airborne>n.airborne.value?10:8,a,.92),0,1),le=be(At(n.boardRoll,o.boardRoll,9.5,a,.92),-1.08,1.08),xe=be(At(n.boardPitch,o.boardPitch,8,a,.92),-.6,.6),ge=be(At(n.foreAft,be(o.foreAft+M("foreAft"),-1,1),4.2,a,.84),-1,1),Le=be(At(n.drag,o.handDrag,o.handDrag>n.drag.value?3.8:4.6,a,.86),0,1),we=sd(n.boardYaw,o.boardYaw,i.crashed?9:o.airborne>0?22:18,a),We=sd(n.bodyYaw,o.bodyYaw,i.crashed?8:14,a),Se=i.crashed?be(At(n.fall,o.fall,7.8,a,.9),0,1):0;i.crashed||(n.fall.value=0,n.fall.velocity=0);let _e=be(At(n.fallThrow,o.fallThrow,4.5,a,.9),0,1),Ye=be(At(n.fallTumble,o.fallTumble,6.2,a,.84),-.75,.75),Ke=be(At(n.fallBoard,o.fallBoardLift,6.8,a,.88),0,.72),st=be(At(n.recovery,o.crashRecovery,3.2,a,.9),0,1),ft=be(At(n.fallBrace,o.fallBrace,5.2,a,.9),0,1),D=be(At(n.crashCollapse,o.crashCollapse,5.8,a,.9),0,1),pt=be(At(n.crashSit,o.crashSit,4.2,a,.9),0,1),tt=sd(n.fallHeading,o.fallHeading,2.6,a,.96),rt=At(n.twist,be(c*.2-y*.18-P*R*.2,-.6,.6),2.4,a,.8),fe=At(n.hinge,be(je(i.compression),0,1)*.2+be(je(i.bumpImpact),0,1)*.12+o.flickBite*.1+f*.05+o.breath*.012*e.ease+M("spineHinge"),3.4,a,.7),bt=At(n.side,Math.max(0,Ue)*.12+Math.min(0,Ue)*.06+o.press*.14+P*R*.08+M("spineSide"),2.6,a,.8),k=je(i.worldVerticalVelocity,je(i.verticalVelocity))-n.crouch.velocity*.8,qe=a>0&&e.rising!==void 0?be((k-e.rising)/a,-35,35):0;a>0&&(e.rising=k);let A=be(N1(n.float,qe,2,a,.45),-.28,.28),b=Ue-At(n.sway,Ue,1.9,a,.5),z=be(-n.boardSwing.velocity*.045,-.4,.4),ce=At(n.swing,-(y+B)*(.5-K*.34)+z,2.2,a,.88),oe=[...td({airborne:K,airOpen:ee,airStyle:R,collapse:D,crouch:Ee,drift:o.handDrift*e.ease,elapsed:u,float:A,lead:v.lead&&{x:v.lead.x*g,y:v.lead.y*g,out:v.lead.out*g},lift:Y,speed:f,stumble:be(ve,0,1),sway:b,swing:ce,switchRiding:!!i.switchRiding,tilt:Ue*(i.switchRiding?-1:1),trail:v.trail&&{x:v.trail.x*g,y:v.trail.y*g,out:v.trail.out*g}})];if(U>0){let ue=oe[0];oe[0]=Object.freeze({x:ue.x-U*.12,y:ue.y-U*.16,out:ue.out-U*.03})}e.armPose||(e.armPose=oe.map(ue=>({x:Dc(ue.x),y:Dc(ue.y),out:Dc(ue.out)})));let Te=oe.map((ue,se)=>{let re=e.armPose[se],Me=U>.05||o.handDrag>.45||o.stumble>.35,N=Me?4.8:3.25;return Object.freeze({x:At(re.x,ue.x,N,a,Me?.88:.56),y:At(re.y,ue.y,Me?4.3:3.1,a,Me?.88:.56),out:At(re.out,ue.out,N,a,Me?.88:.56)})});return Object.freeze({...o,airStyle:R,armLag:te,arms:Te,bodyTilt:Ue,boardTweak:Z,boardPitch:xe,boardRoll:le,crashRecovery:st,crashCollapse:D,crashSit:pt,boardSwing:y,clothLag:Ie,crouch:Ee,fall:Se,fallBoardLift:Ke,fallBrace:ft,renderFallHeading:tt,fallThrow:_e,fallTumble:Ye,flourish:g>.5?e.active:"",foreAft:ge,grab:be(U,0,1),headLook:ne,handDrag:Le,hipTwist:W,lean:be(Ue/.78,-1.04,1.04),shoulderTwist:j,spineHinge:fe,spineSide:bt,spineTwist:rt,stumble:ve,jumpStretch:Y,renderAirborne:K,renderBoardYaw:we,renderBodyYaw:We,stylePitch:G,styleRoll:L,styleYaw:B,upperBodyTwist:j})}})}qo();var F1=1/20,O1=4.6,U1=3.4,B1=.58,z1=.22,k1=.065,H1=.8,qm=8,G1=6.2,V1=2.3,W1=1.3,X1=2.55,q1=3.8,Y1=1,Z1=.25,J1=15,K1=20,$1=3,j1=5.8,Q1=3.7,eb=.96,tb=2.5,nb=5.7,ib=1.15,sb=8.7,rb=2.8,ob=3.1,ab=2.9,lb=.92,cb=.42,hb=.35,Gt=(n,e,t)=>Math.min(t,Math.max(e,n)),lt=(n,e=0)=>Number.isFinite(n)?n:e,Ym=n=>Math.atan2(Math.sin(n),Math.cos(n)),Zm=(n,e=0,t=1,i=0,s=60,r=0,o=0,a=void 0)=>Object.freeze({action:o,dip:i,fov:s,framing:r,position:Object.freeze(n),roll:e,travelHeading:Number.isFinite(a)?a:void 0,zoom:t});function rd(n={}){let e=n.position??{};return Zm({across:lt(e.across),downhill:lt(e.downhill)},lt(n.roll),lt(n.zoom,1),lt(n.dip),Gt(lt(n.fov,60),58,74),Gt(lt(n.framing),-1,1),Gt(lt(n.action),0,1),Number.isFinite(n.travelHeading)?n.travelHeading:void 0)}function Jm(n,e,t=0,i=void 0){let s=Gt(lt(t),0,F1),r=1-Math.exp(-O1*s),o=lt(e.heading),a=Math.max(0,lt(e.speed)),l=Gt((a-20)/14,0,1),c=Gt(lt(e.edge,e.lean),-1,1),h=Gt(lt(e.turnRate)/1.8,-1,1),u=lt(e.velocity?.across),d=lt(e.velocity?.downhill),f=Number.isFinite(e.velocity?.across)||Number.isFinite(e.velocity?.downhill),p=u/Math.max(a,1),y=Math.hypot(u,d)>.2?Math.atan2(u,d):o,m=Gt(Math.max(lt(e.landingImpact)/12,lt(e.stumble)/.55),0,1),g=Number.isFinite(n.travelHeading)?n.travelHeading:y,v=1-Math.exp(-U1*(1-m*B1)*s),M=Ym(g+Ym(y-g)*v),S=Gt(c*.72+h*.45+p*.22,-1,1),T=Gt(lt(e.air)/2,0,1),x=Gt(lt(e.slash),0,1),_=Gt(lt(e.tweak),-1,1),E=Gt(lt(e.steer),-1,1),C=Gt(lt(e.verticalVelocity)/6,-1,1),I=Gt(lt(e.gForce)/1.6,0,1),R=Math.sign(E||_||S||1),P=Gt(S+R*x*.28+_*T*.22,-1,1),B=Gt(Math.abs(S)*.52+x*.55+Math.abs(_)*T*.3+Math.max(0,C)*T*.54+I*.17+Gt(lt(e.landingImpact)/12,0,1)*.32,0,1),L=lt(e.position?.across)+Math.sin(M)*H1+u*k1,G=lt(e.position?.downhill)+qm+d*z1,X=Zm({across:n.position.across+(L-n.position.across)*r,downhill:n.position.downhill+(G+Gt(lt(e.air),0,2)*1.5-n.position.downhill)*r},lt(n.roll)+(Gt(c*(.03+l*.043)+h*.011+Math.sign(S||c||1)*I*.008+p*.012,-.08,.08)-lt(n.roll))*(1-Math.exp(-2.9*s)),lt(n.zoom,1)+(1-Gt(lt(e.speed)/34,0,1)*.14-lt(n.zoom,1))*(1-Math.exp(-2*s)),lt(n.dip)+(Gt(lt(e.landingImpact)/9,0,1)-lt(n.dip))*(1-Math.exp(-8*s)),lt(n.fov,60)+(60+l*sb+T*rb+lt(n.action)*ob-lt(n.fov,60))*(1-Math.exp(-2.4*s)),lt(n.framing)+(P-lt(n.framing))*(1-Math.exp(-3.35*s)),lt(n.action)+(B-lt(n.action))*(1-Math.exp(-3.3*s)),M);if(typeof i?.height!="function")return X;let V=lt(e.position?.across),ne=lt(e.position?.downhill),W=(we,We)=>i.height(we,We),j=Vi(W,V,ne),te=Gt(lt(X.framing),-1,1),Ie=Gt(lt(X.action),0,1),Ue=X.position.across-W1-te*eb,Ee=(f?X.position.downhill-qm:ne)-G1-T*V1-l*ib-Ie*lb,ve=V+$1+Math.sin(M)*j1+te*tb,U=ne+J1+l*nb+T*K1+Ie*ab,Y=lt(e.worldHeight,j+lt(e.air)),ee=Math.max(Vi(W,Ue,Ee)+X1,Y+T*q1)-j+Ie*cb,Z=Vi(W,ve,U)+Q1-j,K=1-Math.exp(-s/hb),le=Number.isFinite(n.rise)?n.rise+(ee-n.rise)*K:ee,xe=Number.isFinite(n.lookRise)?n.lookRise+(Z-n.lookRise)*K:Z,ge=Math.max(j+le-Gt(X.dip,0,1)*Z1,i.height(Ue,Ee)+Y1),Le=j+xe+C*T*.28-Gt(X.dip,0,1)*.08;return Object.freeze({...X,height:ge,lookHeight:Le,lookRise:xe,rig:Object.freeze({position:Object.freeze({x:Ue,y:ge,z:-Ee}),target:Object.freeze({x:ve,y:Le,z:-U})}),rise:le})}var Km=new Set(["ArrowDown","ArrowLeft","ArrowRight","ArrowUp","KeyA","KeyD","KeyS","KeyW","Space"]),ub=new Set(["ArrowUp","Space"]);function $m(n=window){let e=new Set,t=!1,i=o=>{Km.has(o.code)&&(o.preventDefault(),ub.has(o.code)&&!e.has(o.code)&&(t=!0),e.add(o.code))},s=o=>{Km.has(o.code)&&(o.preventDefault(),e.delete(o.code))},r=()=>{t=!1,e.clear()};return n.addEventListener("keydown",i),n.addEventListener("keyup",s),n.addEventListener("blur",r),Object.freeze({destroy(){t=!1,e.clear(),n.removeEventListener("keydown",i),n.removeEventListener("keyup",s),n.removeEventListener("blur",r)},read(){let o=e.has("ArrowLeft"),a=e.has("ArrowRight"),l=e.has("KeyA"),c=e.has("KeyD"),h=e.has("ArrowDown"),u=e.has("KeyW"),d=e.has("KeyS"),f=e.has("ArrowUp"),p=t;return t=!1,Object.freeze({carve:Number(c)-Number(l),crouch:Number(h),jump:Number(p),press:Number(d)-Number(u),steer:Number(a)-Number(o),stretch:Number(f)})}})}Rc();var Nt=(n,e,t)=>Math.min(t,Math.max(e,n)),Ct=(n,e=0)=>Number.isFinite(n)?n:e,ie=(n,e)=>Object.freeze({x:n,y:e}),dt=(n,e,t)=>Object.freeze({part:n,points:Object.freeze(t),tone:e}),Ei=(n,e,t,i,s)=>{let r=Math.cos(s),o=Math.sin(s);return[[-t/2,-i/2],[t/2,-i/2],[t/2,i/2],[-t/2,i/2]].map(([a,l])=>ie(n+a*r-l*o,e+a*o+l*r))},jm=(n,e,t,i)=>[ie(n.x-i,n.y),ie(e.x-i,e.y),ie(t.x-i,t.y),ie(t.x+i,t.y),ie(e.x+i,e.y),ie(n.x+i,n.y)],Qm=(n,e,t)=>[ie(n.x-10,n.y),ie(n.x-12,n.y-6),ie(e.x-15,e.y+5),ie(e.x-14,e.y-6),ie(t.x-12,t.y-4),ie(t.x+12,t.y-4),ie(e.x+14,e.y-6),ie(e.x+15,e.y+5),ie(n.x+12,n.y-6),ie(n.x+10,n.y)],e0=(n,e,t,i)=>[ie(n.x-t,n.y-2),ie(n.x+t,n.y-2),ie(e.x+i,e.y+2),ie(e.x-i,e.y+2)],t0=(n,e,t)=>ie(n.x+(e.x-n.x)*t,n.y+(e.y-n.y)*t),db=(n,e,t)=>{let i=n.x-e.x,s=n.y-e.y,r=Math.cos(t),o=Math.sin(t);return ie(e.x+i*r-s*o,e.y+i*o+s*r)},n0=(n,e,t,i)=>{let s=e.x-n.x,r=e.y-n.y,o=Math.max(.001,Math.hypot(s,r)),a=Math.min(34,o),l=Math.sqrt(Math.max(0,18**2-(a/2)**2))*(.7+t*.13)*i;return ie((n.x+e.x)/2-r/o*l,(n.y+e.y)/2+s/o*l)};function i0(n={}){let e=Nt(Ct(n.crouch),0,1),t=Nt(Ct(n.airborne),0,1),i=Nt(Ct(n.foreAft),-1,1),s=Nt(Ct(n.jumpStretch),0,1),r=Nt(Ct(n.lean),-1,1),o=n.toeSide!==!1,a=Nt(Ct(n.upperBodyTwist),-1,1),l=Nt(Ct(n.fall),0,1),c=Math.sign(Ct(n.fallSide))||1,h=Nt(Ct(n.fallTumble),-1,1),u=Nt(Ct(n.crashBoardLift,n.fallBoardLift),0,.72),d=Nt(u/.28,0,1),f=Nt(Ct(n.boardRoll)+c*d*.5+h*.18,-.78,.78),p=Nt(Ct(n.boardSwing)+c*d*.2+h*.22,-1.2,1.2),y=Nt(Ct(n.bodyTilt),-.8,.8),m=Nt(Ct(n.hipTwist),-1.2,1.2),g=Nt(Ct(n.shoulderTwist,a),-.7,.7),v=Nt(Ct(n.headLook),-1,1),M=Nt(Ct(n.armLag),-1,1),S=Nt(Ct(n.clothLag),-1.5,1.5),T=Nt(Ct(n.clothFlutter),-1,1),x=Nt(Ct(n.handDrift),-1.5,1.5),_=Nt(Ct(n.breath),-1,1),E=Nt(Ct(n.stumble),0,1),C=Nt(Ct(n.crashCollapse),0,1),I=Nt(Ct(n.crashSit),0,1),R=Nt(Ct(n.boardFlex),0,1),P=Nt(Ct(n.boardPitch),-.6,.6),B=Nt(Ct(n.butter),0,1),L=Nt(Ct(n.press),-1,1),G=Math.max(0,L)*18,X=Math.max(0,-L)*18,V=Nt(Ct(n.handDrag),0,1),ne=Nt(Ct(n.grab),0,1),W=Nt(Ct(n.scarfFlutter),-1,1),j=Ct(n.bob)*20,te=Ct(n.boardBob,Ct(n.bob))*20-u*72,Ie=Math.sign(f)||1,Ue=Ie*13,Q=Math.cos(Math.abs(f)),Ee=t>.1?0:B>.5?L>=0?43:-43:n.switchRiding?24:-23,ve=ie(Ue+(0-Ue)*Q,Ee+te),U=(qe,A)=>{let b=Ue+(qe-Ue)*Q,z=A<0?G*(-A/58):X*(A/55),ce=Math.sin((A+58)/113*Math.PI)*R*2,oe=ie(b,A+P*A*.28-z+ce+te);return db(oe,ve,p)},Y=Math.sin(Math.abs(f))*9,ee=-Ie,Z=(n.stance==="goofy"?-1:1)*(n.switchRiding?-1:1),K=Z,le=ie(r*(o?16:11)+y*4+m*2,-2+e*14-s*5-i*5+B*4+(o?0:Math.abs(r)*3)+j+C*12+I*7),xe=U(-6,-23),ge=U(2,31),Le=ie(le.x-7+m*2,le.y-2-m*3),we=ie(le.x+7+m*2,le.y+2+m*3),We=n0(xe,Le,e,o?1.08:.92),Se=n0(ge,we,e,o?.94:1.12),_e=ie(le.x+r*(o?13:7)+g*5,le.y-29+e*14-s*8+(o?Math.abs(r)*2:0)+C*9+_),Ye=ie(_e.x-15,_e.y+3-g*5),Ke=ie(_e.x+15,_e.y-3+g*5),st=r<0?V:0,ft=r>=0?V:0,D=ie(le.x-21+g*8+M*8-I*11+x,le.y+12+e*9-t*3+st*22-E*21+I*9+x*.6),pt=ie(le.x+21+g*8+M*11-ne*10+I*5-x*.7,le.y+12+e*9-t*3+ft*22+ne*9-E*28-I*4-x*.4),tt=ie((Ye.x+D.x)/2-3,(Ye.y+D.y)/2-2),rt=ie((Ke.x+pt.x)/2+4,(Ke.y+pt.y)/2-1),fe=t0(Ye,tt,.68),bt=t0(Ke,rt,.68),k=ie(_e.x+r*4+v*5-y*2,_e.y-15-s*3+C*4);return Object.freeze([dt("board","board",[U(-8,-58),U(8,-58),U(12,-52),U(13,44),U(9,54),U(-9,54),U(-13,44),U(-12,-52)]),dt("board-side","boardSide",[U(8,-58),ie(U(8,-58).x+4,U(8,-58).y+4),ie(U(13,44).x+4,U(13,44).y+4),U(13,44)]),dt("board-tail-side","boardBase",[U(-9,54),U(9,54),ie(U(9,54).x+3,U(9,54).y+4),ie(U(-9,54).x+3,U(-9,54).y+4)]),dt("board-underside","boardBase",[U(ee*(11+Y/Q),-49),U(ee*11,-49),U(ee*13,45),U(ee*(13+Y/Q),45)]),dt("board-edge","boardEdge",[U(Ie*12.2,-48),U(Ie*13.2,-45),U(Ie*13.2,42),U(Ie*12.2,45)]),dt("board-inset","boardShadow",[U(0,-46),U(5,-41),U(6,41),U(-6,41),U(-5,-41)]),dt("board-nose-graphic","boardAccent",[U(-9,-47),U(6,-38),U(7,-34),U(-9,-43)]),dt("board-tail-graphic","boardAccent",[U(9,38),U(-7,47),U(-9,51),U(9,42)]),dt("board-mark","board",[U(-3,-15),U(3,-11),U(3,12),U(-3,16)]),dt("left-leg","pantsShadow",Qm(xe,We,Le)),dt("left-pant-side","pantsSide",[ie(We.x-14,We.y-6),ie(We.x-15,We.y+5),ie(xe.x-10,xe.y),ie(xe.x-4,xe.y-6)]),dt("left-pant-fold","pantsFold",[ie(We.x-9,We.y-4),ie(We.x+4,We.y+2),ie(xe.x-5,xe.y-8)]),dt("right-leg","pants",Qm(ge,Se,we)),dt("right-pant-side","pantsSide",[ie(Se.x+14,Se.y-6),ie(Se.x+15,Se.y+5),ie(ge.x+10,ge.y),ie(ge.x+4,ge.y-6)]),dt("right-pant-fold","pantsFold",[ie(Se.x+9,Se.y-5),ie(Se.x-2,Se.y+3),ie(ge.x+6,ge.y-8)]),dt("left-boot","boots",Ei(xe.x,xe.y,29,9,-.28*Z+p)),dt("right-boot","boots",Ei(ge.x,ge.y,29,9,.28*Z+p)),dt("left-boot-top","bootsTop",Ei(xe.x,xe.y-2,24,4,-.28*Z+p)),dt("right-boot-top","bootsTop",Ei(ge.x,ge.y-2,24,4,.28*Z+p)),dt("left-pant-cuff","pantCuff",Ei(xe.x,xe.y-5,25,7,-.28*Z+p)),dt("right-pant-cuff","pantCuff",Ei(ge.x,ge.y-5,25,7,.28*Z+p)),dt("torso","tee",[ie(Ye.x-4,Ye.y-2),ie(Ke.x+4,Ke.y-2),ie(we.x+9,we.y+2),ie(Le.x-9,Le.y+2)]),dt("shirt-light-panel","teeLight",[ie(Ye.x-4,Ye.y-2),ie(_e.x+2,_e.y-3),ie(le.x-2,le.y+2),ie(Le.x-9,Le.y+2)]),dt("shirt-side-panel","teeShadow",[ie(_e.x+7,_e.y),ie(Ke.x+4,Ke.y-1),ie(we.x+9,we.y+2),ie(le.x+8,le.y+2)]),dt("shirt-hem","tee",[ie(Le.x-9,Le.y),ie(we.x+9,we.y),ie(we.x+11+S*7,we.y+5+T*3),ie(le.x+S*8,le.y+7+T*3),ie(Le.x-10+S*5,Le.y+5+T*2)]),dt("shirt-graphic","board",[ie(_e.x-8,_e.y+14),ie(_e.x-1,_e.y+7),ie(_e.x+6,_e.y+14),ie(_e.x+2,_e.y+14),ie(_e.x-1,_e.y+11),ie(_e.x-5,_e.y+16)]),dt("left-arm","sleeveShadow",jm(D,tt,Ye,5)),dt("right-arm","sleeve",jm(pt,rt,Ke,5)),dt("right-sleeve-light","sleeveLight",[ie(rt.x-2,rt.y-1),ie(rt.x+2,rt.y-1),ie(pt.x+2,pt.y-5),ie(pt.x-1,pt.y-5)]),dt("left-tee-sleeve","teeShadow",e0(Ye,fe,8,7)),dt("right-tee-sleeve","tee",e0(Ke,bt,8,7)),dt("left-sleeve-cuff","sleeve",Ei(D.x,D.y-5,11,5,-.2)),dt("right-sleeve-cuff","sleeveShadow",Ei(pt.x,pt.y-5,11,5,.2)),dt("left-mitt","mitts",Ei(D.x,D.y,8,10,-.18)),dt("right-mitt","mitts",Ei(pt.x,pt.y,8,10,.18)),dt("head","helmet",[ie(k.x-9,k.y-5),ie(k.x-5,k.y-10),ie(k.x+5,k.y-10),ie(k.x+10,k.y-5),ie(k.x+10,k.y+5),ie(k.x+5,k.y+9),ie(k.x-5,k.y+9),ie(k.x-10,k.y+5)]),dt("helmet-side","helmetSide",[ie(k.x+5,k.y-10),ie(k.x+10,k.y-5),ie(k.x+10,k.y+5),ie(k.x+5,k.y+9),ie(k.x+4,k.y+2)]),dt("helmet-panel","helmetShadow",[ie(k.x-8,k.y-5),ie(k.x-4,k.y-9),ie(k.x+5,k.y-9),ie(k.x+8,k.y-5),ie(k.x+3,k.y-1),ie(k.x-5,k.y-1)]),dt("helmet-highlight","helmetHighlight",[ie(k.x-5,k.y-5),ie(k.x,k.y-9),ie(k.x+1,k.y-6),ie(k.x-2,k.y-3)]),dt("face","skin",[ie(k.x-6,k.y+2),ie(k.x+6,k.y+2),ie(k.x+5,k.y+8),ie(k.x,k.y+10),ie(k.x-5,k.y+8)]),dt("helmet-band","helmetBand",[ie(k.x-9,k.y-2),ie(k.x+9,k.y-2),ie(k.x+9,k.y+1),ie(k.x-9,k.y+1)]),dt("goggles","goggles",[ie(k.x+K*1+v*2,k.y-3),ie(k.x+K*8+v*2,k.y-2),ie(k.x+K*8+v*2,k.y+3),ie(k.x+K*1+v*2,k.y+3)]),dt("goggle-lens","goggleLens",[ie(k.x+K*3+v*2,k.y-2),ie(k.x+K*7+v*2,k.y-1),ie(k.x+K*7+v*2,k.y+1),ie(k.x+K*3+v*2,k.y+1)]),dt("goggle-strap","goggleStrap",[ie(k.x-9,k.y-1),ie(k.x+9,k.y-1),ie(k.x+8,k.y+3),ie(k.x-8,k.y+3)]),dt("goggle-lens","goggleLens",[ie(k.x-6,k.y-2),ie(k.x+7,k.y-2),ie(k.x+5,k.y+2),ie(k.x-5,k.y+2)]),dt("scarf","scarf",[ie(_e.x+7,_e.y-10),ie(_e.x+15,_e.y-8),ie(_e.x+21+r*4+W*5,_e.y+10-t*5-Math.abs(W)*4),ie(_e.x+11,_e.y+2)])])}var Qo=Object.freeze({board:"#f16e50",boardAccent:"#f4e9d8",boardBase:"#a8453f",boardEdge:"#f8fafc",boardSide:"#a94b40",boardShadow:"#29354e",boots:"#202a40",bootsTop:"#46536d",carveTrace:"rgba(71, 125, 148, 0.58)",flatTrace:"rgba(116, 174, 194, 0.18)",goggles:"#182438",goggleLens:"#8ed4d9",goggleStrap:"#29354e",helmet:"#f16e50",helmetBand:"#29354e",helmetHighlight:"#ff9b78",helmetSide:"#d75b49",helmetShadow:"#b74840",mitts:"#202a40",pantCuff:"#26324b",pants:"#657391",pantsFold:"#35415c",pantsSide:"#3c4967",pantsShadow:"#4c5a78",powderTrace:"rgba(85, 159, 185, 0.24)",pressTrace:"rgba(71, 125, 148, 0.32)",scarf:"#f6cd75",shadow:"rgba(15, 42, 58, 0.24)",skidTrace:"rgba(116, 174, 194, 0.3)",skin:"#dca67f",sleeve:"#f16e50",sleeveLight:"#ff9d77",sleeveShadow:"#bc4d42",snowSpray:"#b9e9f5",tee:"#f4e9d8",teeLight:"#fff9ec",teeShadow:"#d7c8b9"}),Qn=(n,e,t)=>Math.min(t,Math.max(e,n)),fb=n=>Math.atan2(Math.sin(n),Math.cos(n));function pb(n,e=0){let t=n.getBoundingClientRect?.().height||n.height,i=Qn(n.height/Math.max(1,t),1,2);return Math.max(0,e)*42*i}function mb(n=1500){let e=[],t=-1,i=-1/0,s=0;return Object.freeze({points(){return Object.freeze([...e])},reset(){e=[],t=-1,i=-1/0,s=0},update(r){let o=Number(r?.elapsed)||0,a=Number(r?.position?.downhill)||0;(o<t||a<i-1)&&(e=[],s=0),t=o,i=a;let l=Number(r?.edge)||0,c=Qn(Number(r?.skid)||0,0,1),h=Number(r?.landingImpact)||0;if(r?.air>0||r?.crashed){s=h;return}let u=Number(r?.boardYaw)||0,d=Math.sign(l||r?.slipAngle||1),f=(Number(r?.position?.across)||0)+Math.cos(u)*d*.12,p=e.at(-1),y=h>1.5&&s<=1.5;if(s=h,p&&Math.hypot(f-p.across,a-p.downhill)<.1&&!y)return;let m=Qn(Number(r?.carveQuality)||0,0,1),g=y?"landing":(Number(r?.butter)||0)>.55?"butter":Math.abs(Number(r?.pressAmount)||0)>.45&&c<.2?"press":m>=.45&&c<.36?"carve":c>=.12||Math.abs(l)>=.08?"skid":r?.surface==="powder"?"powder":"flat";e.push(Object.freeze({across:f,downhill:a,kind:g,width:g==="carve"?.9:g==="press"?.85:g==="flat"?1.5:g==="powder"?2.5:g==="landing"?4+h*.5:2.2+c*5.8})),e.length>n&&(e=e.slice(-n))}})}function gb(n,e,t={}){let{cameraAcross:i=0,currentDownhill:s=0,groundY:r=0,palette:o=Qo,scale:a=1,viewportCenter:l=0}=t;if(!Array.isArray(e)||e.length<2)return;let c=h=>({x:l+(h.across-i)*14,y:r+(s-h.downhill)*10*a});n.save(),n.lineCap="round";for(let h=1;h<e.length;h+=1){let u=e[h-1],d=e[h],f=s-u.downhill,p=s-d.downhill;if(f<-.2||p<-.2||f>22||p>22)continue;let y=c(u),m=c(d),g=1-Qn(Math.max(f,p)/22,0,.82);if(n.globalAlpha=g,n.strokeStyle=d.kind==="carve"?o.carveTrace:d.kind==="flat"?o.flatTrace:d.kind==="powder"?o.powderTrace??o.flatTrace:d.kind==="press"?o.pressTrace??o.flatTrace:o.skidTrace,d.kind==="landing"){n.fillStyle=o.skidTrace,n.beginPath(),n.ellipse(m.x,m.y,d.width*a,d.width*a*.35,0,0,Math.PI*2),n.fill();continue}n.lineWidth=Math.max(.8,d.width*a),n.beginPath(),n.moveTo(y.x,y.y),n.lineTo(m.x,m.y),n.stroke()}n.restore()}function _b(n,e={}){let{direction:t=1,intensity:i=0,palette:s=Qo,scale:r=1,surface:o="groomed",x:a=0,y:l=0}=e;if(i<.05)return;n.save(),n.translate(a,l),n.scale(r,r),n.fillStyle=s.snowSpray;let c=o==="powder"?12:o==="ice"?4:7,h=o==="powder"?1.65:o==="slush"?1.3:1;for(let u=0;u<c;u+=1){let d=(u+1)/c,f=(7+u*5)*t;n.globalAlpha=i*(.72-d*.42),n.beginPath(),n.ellipse(f,8+u*2.4,(2.5+i*4*(1-d*.45))*h,(1.6+i*2.5*(1-d*.5))*h,t*-.28,0,Math.PI*2),n.fill()}n.restore()}function xb(n,e={}){let{edge:t=0,palette:i=Qo,quality:s=0,scale:r=1,x:o=0,y:a=0}=e;if(Math.abs(t)<.12||s<.35)return;let l=Math.sign(t)||1;n.save(),n.globalAlpha=Qn(s,0,1)*.82,n.strokeStyle=i.carveTrace,n.lineWidth=Math.max(1,r*.9),n.beginPath(),n.moveTo(o-l*4*r,a+7*r),n.lineTo(o-l*15*r,a+54*r),n.stroke(),n.restore()}function yb(n,e,t={}){let{boardTweak:i=0,palette:s=Qo,rotation:r=0,scale:o=1,x:a=0,y:l=0}=t;n.save(),n.translate(a,l),n.rotate(r),n.scale(o,o);for(let c of e){let h=c.part.startsWith("board")||c.part.endsWith("boot"),u=c.part.endsWith("leg"),d=h?i:u?i*.45:0,[f,...p]=c.points;n.save(),n.rotate(d),n.beginPath(),n.moveTo(f.x,f.y);for(let y of p)n.lineTo(y.x,y.y);n.closePath(),n.fillStyle=s[c.tone]??s.board,n.fill(),n.restore()}n.restore()}function s0(n,e=Qo){let t=n.getContext("2d");if(!t)throw new Error("Rider rendering requires a 2D canvas context");let i=mb();return Object.freeze({beginFrame(){t.clearRect(0,0,n.width,n.height)},draw({camera:s,pose:r,state:o}){let a=Qn(Number(s.zoom)||1,.82,1),l=Qn(Math.min(n.width/700,n.height/500),1.1,2.4)*a,c=(o.position.across-s.position.across)*14*a,h=pb(n,o.air),u=n.width/2+c,d=n.height*.78+(Number(s.dip)||0)*9,f=1-Qn((o.air??0)/3.5,0,.55);if(t.save(),t.translate(n.width/2,n.height/2),t.rotate(-(Number(s.roll)||0)),t.translate(-n.width/2,-n.height/2),i.update(o),gb(t,i.points(),{cameraAcross:s.position.across,currentDownhill:o.position.downhill,groundY:d,palette:e,scale:l,surface:o.surface,viewportCenter:n.width/2}),r.handDrag>.55){let g=Math.sign(r.lean||o.edge||1);xb(t,{edge:g,palette:e,quality:r.handDrag,scale:l,x:u+g*28*l,y:d+5*l})}_b(t,{direction:-Math.sign(o.slipAngle||o.edge||1),intensity:r.spray,palette:e,scale:l,surface:o.surface,x:u,y:d+4*l}),t.save(),t.translate(u+9*l,d+11*l),t.rotate((Number(r.boardSwing)||0)*.7),t.scale(l*f,l*f),t.fillStyle="rgba(26, 65, 83, 0.13)",t.beginPath(),t.moveTo(-8,-51),t.lineTo(8,-51),t.lineTo(12,-44),t.lineTo(12,43),t.lineTo(8,51),t.lineTo(-8,51),t.lineTo(-12,43),t.lineTo(-12,-44),t.closePath(),t.fill(),t.restore(),t.save(),t.fillStyle=e.shadow,t.beginPath(),t.ellipse(u+9*l,d+14*l,28*l*f,9*l*f,0,0,Math.PI*2),t.fill(),t.restore();let p=o.crashed?Qn(((Number(o.crashTimer)||0)-.35)/1.55,0,1)*(1-Qn(Number(r.crashRecovery)||0,0,1)):0,y=o.crashed?Math.max(Number(r.fallBoardLift)||0,Qn(Number(r.fall)||0,0,1)*(.08+.16*p)):0,m=o.crashed?{...r,crashBoardLift:y}:r;yb(t,i0(m),{palette:e,rotation:(r.airborne>0?r.bodySpin:Qn(fb(r.bodyYaw)*.12+r.lean*.08,-.4,.4))+r.fallRotation,scale:l,x:u,y:d-h}),t.restore()}})}Ko();var vb=1/120,Mb=1,ei=(n,e,t)=>Math.min(t,Math.max(e,n)),Sb=n=>{if(!(n>0))return Object.freeze({count:0,step:0});let e=Math.ceil(n/vb-1e-6);return Object.freeze({count:e,step:n/e})},r0=(n,e)=>{if(!Number.isFinite(e)||e<=0||n.crashed)return n;let t=Xs(n.position.downhill),i=ei(e,t.min,t.max),s=Math.hypot(n.velocity.across,n.velocity.downhill),r=i/Math.max(s,.001),o=n.grounded&&Number.isFinite(n.hillRate);return qs({...n,hillRate:o?n.hillRate*r:null,worldVerticalVelocity:o?n.worldVerticalVelocity+n.hillRate*(r-1):n.worldVerticalVelocity,velocity:{across:n.velocity.across*r,downhill:n.velocity.downhill*r}})};async function od(n){let e=$m(window),t=n.runtime?.world3d?{beginFrame(){},draw(){}}:s0(n.canvas),i=Xm(),s=Object.freeze({surface:"powder",surfaceHeight:Ht}),r=Object.freeze({height:(M,S)=>Ht(M,S,s.surface)}),o="regular",a=rd(),l=Object.freeze({carve:0,crouch:0,press:0,steer:0,stretch:0}),c=!1,h=0,u,d=0,f=0,p,y=qs({surface:s.surface}),m,g=0;n.events.addEventListener("course:update",M=>{m=M.detail?.phase}),n.events.addEventListener("rider:input",M=>{Number(M.detail?.jump)>0&&(c=!0),l=Object.freeze({carve:ei(Number(M.detail?.carve)||0,-1,1),crouch:ei(Number(M.detail?.crouch)||0,0,1),press:ei(Number(M.detail?.press)||0,-1,1),steer:ei(Number(M.detail?.steer)||0,-1,1),stretch:ei(Number(M.detail?.stretch)||0,0,1)})}),n.events.addEventListener("rider:surface",M=>{s=Object.freeze({slopeGrade:Number.isFinite(M.detail?.slopeGrade)?M.detail.slopeGrade:void 0,surface:M.detail?.surface??s.surface,surfaceHeight:Ht})}),n.events.addEventListener("rider:pace",M=>{if(!Number.isFinite(M.detail?.targetSpeed))return;let S=Xs(y.position.downhill);u={holdSeconds:Math.max(0,Number(M.detail?.holdSeconds)||0),targetSpeed:ei(M.detail.targetSpeed,S.min,S.max)}}),n.events.addEventListener("rider:stance",M=>{o=M.detail?.stance==="goofy"?"goofy":"regular",y=qs({...y,stance:o})}),n.events.addEventListener("rider:reset",M=>{i.reset(),a=rd(),p=void 0,c=!1,h=0,u=void 0,d=0,f=0,y=qs({speed:Number(M.detail?.speed)||16,stance:o,surface:s.surface})}),n.events.addEventListener("rider:impact",M=>{y=mm(y,M.detail),h=0,c=!1});let v=M=>{let S=e.read(),T=Object.freeze({carve:ei(S.carve+l.carve,-1,1),crouch:Math.max(S.crouch,l.crouch),jump:Math.max(S.jump,Number(c)),press:ei(S.press+l.press,-1,1),steer:ei(S.steer+l.steer,-1,1),stretch:Math.max(S.stretch,l.stretch)});c=!1;let x=p===void 0?0:ei((M-p)/1e3,0,.1);p=M,u&&y.air<=.08&&(y=r0(y,u.targetSpeed),f=u.targetSpeed,d=u.holdSeconds,u=void 0);let _=y.crashed,E=m==="idle",C=m==="crashed"&&(!y.crashed||y.crashTimer<=Mb);g=E?g+x:0,h=E||C?0:Math.max(h,T.jump);let I=E||C?Object.freeze({count:0,step:0}):Sb(x),R=0;for(let ne=0;ne<I.count;ne+=1)R=Math.max(R,h),y=_m(y,{...T,jump:h},I.step,{...s,lipDistance:xm(y.position.across,y.position.downhill)}),d>0&&y.speed>f&&(y=r0(y,f)),d=Math.max(0,d-I.step),h=0;let P=Object.freeze({...T,jump:R});!_&&y.crashed&&(n.events.dispatchEvent(new CustomEvent("rider:crash",{detail:y})),y.crashReason==="edge-catch"&&n.events.dispatchEvent(new CustomEvent("rider:edge-catch",{detail:y})));let B=()=>E?qs({...y,elapsed:y.elapsed+g,speed:0,velocity:{across:0,downhill:0}}):y;a=Jm(a,y,x,r);let L=i.step(B(),P,x),G=ei((y.impactMeter-70)/30,0,1),X=G>0?`saturate(${1-G*.78}) contrast(${1+G*.08})`:"";n.worldCanvas?.style&&(n.worldCanvas.style.filter=X),n.canvas?.style&&(n.canvas.style.filter=X),t.beginFrame();let V=y;n.events.dispatchEvent(new CustomEvent("rider:update",{detail:Object.freeze({camera:a,input:P,pose:L,state:B()})})),y!==V&&(L=i.step(B(),P,0)),t.draw({camera:a,pose:L,state:B()}),requestAnimationFrame(v)};n.events.addEventListener("ready",()=>requestAnimationFrame(v),{once:!0})}var Fc=n=>{let e=document.querySelector(n);if(!e)throw new Error(`Shared game mount is missing: ${n}`);return e},o0=Object.freeze({canvas:Fc("#game-canvas"),worldCanvas:Fc("#world-canvas"),runtime:{world3d:null},events:new EventTarget,hudRoot:Fc("#hud-root"),overlayRoot:Fc("#overlay-root")}),bb=async()=>{for(let n of[ed,$u,od])await n(o0);o0.events.dispatchEvent(new Event("ready"))};bb();})();
