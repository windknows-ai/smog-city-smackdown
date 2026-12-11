'use strict';
self.onmessage=({data:{name,source}})=>{
 try{
  const w=source.width,h=source.height,canvas=new OffscreenCanvas(w,h),x=canvas.getContext('2d',{willReadFrequently:true});
  x.drawImage(source,0,0);source.close();
  const im=x.getImageData(0,0,w,h),d=im.data,mask=new Uint8Array(w*h);
  for(let i=0,j=0;i<d.length;i+=4,j++){
   const v=Math.max(d[i],d[i+2]),k=d[i+1]-v;
   if(k>60)d[i+3]=0;else if(k>20){d[i+3]=255*(60-k)/40;d[i+1]=v;}
   mask[j]=d[i+3]>140?1:0;
  }
  x.putImageData(im,0,0);const image=canvas.transferToImageBitmap();
  self.postMessage({name,image,mask},[image,mask.buffer]);
 }catch(_){self.postMessage({name});}
};
