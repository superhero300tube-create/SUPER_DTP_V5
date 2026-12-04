/* SUPER DTP V5 enhancements — progressive browser-side utilities */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const addPanel = (target, id, html) => {
    const host=$(target); if(!host || $(id)) return;
    const node=document.createElement('div'); node.className='card v5Panel'; node.id=id; node.innerHTML=html; host.appendChild(node);
  };
  addPanel('intake','v5OcrPanel',`
    <h2>V5 · PDF Text & Image OCR</h2>
    <p class="muted">PDF मधील निवडता येणारा मजकूर काढा किंवा प्रतिमेतील मजकूर OCR ने वाचा. पहिल्या वापरासाठी इंटरनेट आवश्यक आहे.</p>
    <label>PDF / Image निवडा <input id="v5OcrFile" type="file" accept=".pdf,image/*"></label>
    <div class="row"><button id="v5ExtractPdf" class="primary">PDF मजकूर काढा</button><button id="v5RunOcr">Image OCR चालवा</button></div>
    <textarea id="v5OcrOutput" rows="6" placeholder="काढलेला मजकूर येथे दिसेल; संपादित करूनच वापरा."></textarea>
    <div class="row"><button id="v5AddOcrText">मजकूर इनपुटमध्ये जोडा</button></div><div id="v5OcrStatus" class="muted">OCR सुरू केलेले नाही.</div>
  `);
  addPanel('studio','v5LayersPanel',`
    <h2>V5 · Layers & Vector Snapshot</h2>
    <p class="muted">सध्याच्या पानावरील निवडता येणारे घटक. घटक निवडण्यासाठी यादीतील नावावर क्लिक करा.</p>
    <div id="v5LayerList" class="v5LayerList">पान निवडल्यानंतर layers दिसतील.</div>
    <div class="row"><button id="v5RefreshLayers">Layers Refresh</button><button id="v5ExportSvg" class="primary">SVG Snapshot Export</button></div>
    <p class="muted">SVG हा वर्तमान canvas चा snapshot आहे; तो पूर्ण native vector document किंवा CDR नाही.</p>
  `);
  function toast(msg){const t=$('toast');if(t){t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}}
  async function loadScript(src, test){
    if(test()) return;
    await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>reject(new Error('Library load failed'));document.head.appendChild(s)});
    if(!test()) throw new Error('Library unavailable');
  }
  $('v5ExtractPdf')?.addEventListener('click',async()=>{
    const f=$('v5OcrFile')?.files?.[0]; if(!f||!f.name.toLowerCase().endsWith('.pdf')) return toast('PDF फाइल निवडा.');
    const status=$('v5OcrStatus'),out=$('v5OcrOutput'); status.textContent='PDF library लोड होत आहे…';out.value='';
    try{
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',()=>!!window.pdfjsLib);
      window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const pdf=await window.pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise; let all='';
      for(let n=1;n<=pdf.numPages;n++){status.textContent='पान '+n+'/'+pdf.numPages+' वाचत आहे…';const page=await pdf.getPage(n);const c=await page.getTextContent();all+='\n\n--- पान '+n+' ---\n'+c.items.map(x=>x.str).join(' ')}
      out.value=all.trim();status.textContent='PDF मधील उपलब्ध text layer काढला. स्कॅन PDF असल्यास Image OCR वापरा.';
    }catch(e){status.textContent='PDF extraction अयशस्वी: '+e.message}
  });
  $('v5RunOcr')?.addEventListener('click',async()=>{
    const f=$('v5OcrFile')?.files?.[0];if(!f||f.type==='application/pdf'||!f.type.startsWith('image/'))return toast('Image फाइल निवडा.');
    const status=$('v5OcrStatus'),out=$('v5OcrOutput');status.textContent='OCR engine व Marathi language data लोड होत आहे…';out.value='';
    try{await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js',()=>!!window.Tesseract);
      const worker=await Tesseract.createWorker('mar+eng',1,{logger:m=>{if(m.status)status.textContent=m.status+(m.progress?' '+Math.round(m.progress*100)+'%':'')}});
      const result=await worker.recognize(f);out.value=result.data.text||'';await worker.terminate();status.textContent='OCR पूर्ण. मजकूर तपासून मग वापरा.';
    }catch(e){status.textContent='OCR अयशस्वी: '+e.message}
  });
  $('v5AddOcrText')?.addEventListener('click',()=>{const text=$('v5OcrOutput')?.value||'';if(!text.trim())return toast('आधी मजकूर काढा.');const box=$('inputText');if(box)box.value+=(box.value?'\n\n':'')+text;const title=$('inputTitle');if(title&&!title.value)title.value='OCR मधून काढलेला मजकूर';toast('मजकूर इनपुट फॉर्ममध्ये जोडला.')});
  function layers(){
    const list=$('v5LayerList');if(!list)return;list.innerHTML='';
    const canvas=$('pageCanvas');const els=canvas?[...canvas.querySelectorAll('.pageElement')]:[];
    if(!els.length){list.textContent='या पानावर स्वतंत्र page elements नाहीत.';return}
    els.forEach((el,i)=>{const b=document.createElement('button');b.className='v5Layer';b.textContent=(el.classList.contains('photoFrame')?'Image ':'Text ')+(i+1)+' · '+(el.innerText||'Photo').slice(0,28);b.onclick=()=>{els.forEach(x=>x.classList.remove('selected'));el.classList.add('selected');el.scrollIntoView({block:'nearest'})};list.appendChild(b)});
  }
  $('v5RefreshLayers')?.addEventListener('click',layers);
  $('tabs')?.addEventListener('click',e=>{if(e.target.closest('[data-tab="studio"]'))setTimeout(layers,80)});
  $('v5ExportSvg')?.addEventListener('click',()=>{
    const el=$('pageCanvas');if(!el)return;const clone=el.cloneNode(true);clone.querySelectorAll('.guide,.selected').forEach(x=>x.classList.remove('guide','selected'));
    const w=el.offsetWidth||700,h=el.offsetHeight||990;const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+clone.outerHTML+'</body></html>';
    const blob=new Blob([html],{type:'text/html'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='super-dtp-v5-page-snapshot.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1200);
    toast('HTML canvas snapshot export केला. हा SVG/ CDR नाही.');
  });
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();$('saveProject')?.click()}});
})();
