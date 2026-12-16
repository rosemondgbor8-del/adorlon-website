/* Discovery Hub: public search over approved, published records only. */
const searchInput=document.querySelector("#discovery-search");
const divisionFilter=document.querySelector("#division-filter");
const typeFilter=document.querySelector("#type-filter");
const results=document.querySelector("#discovery-results");
const count=document.querySelector("#results-count");
let discoveries=[];
const escapeHTML=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
function renderDiscoveries(){
 if(!results)return;
 const query=(searchInput?.value||"").trim().toLowerCase();
 const division=divisionFilter?.value||"all";
 const type=typeFilter?.value||"all";
 const matches=discoveries.filter(item=>{
  const searchable=[item.title,item.summary,item.division,item.category,item.type,...(item.tags||[])].join(" ").toLowerCase();
  return (!query||searchable.includes(query))&&(division==="all"||item.division===division)&&(type==="all"||item.type===type);
 });
 count.textContent=discoveries.length?matches.length+" discovery item"+(matches.length===1?"":"s")+" found": "The discovery library is being prepared.";
 if(!discoveries.length){
  results.innerHTML='<div class="empty-state"><span class="empty-mark">01</span><h3>Good discoveries begin with good questions.</h3><p>Our research library is being prepared. Verified discoveries and a.Dorlon Signals will appear here as they are researched and published.</p></div>';
  return;
 }
 if(!matches.length){results.innerHTML='<div class="empty-state"><span class="empty-mark">⌕</span><h3>No matching discoveries yet.</h3><p>Try another keyword or change the filters.</p></div>';return;}
 results.innerHTML='<div class="discover-card-grid">'+matches.map(item=>'<article class="discover-card"><div class="discover-card-meta"><span>'+escapeHTML(item.division)+'</span><span>'+escapeHTML(item.status||"Current")+'</span></div><h3>'+escapeHTML(item.title)+'</h3><p>'+escapeHTML(item.summary)+'</p><a href="'+escapeHTML(item.url||"#")+'">Explore discovery ↗</a></article>').join("")+'</div>';
}
[searchInput,divisionFilter,typeFilter].forEach(control=>control?.addEventListener(control===searchInput?"input":"change",renderDiscoveries));
fetch("../discoveries/index.json").then(response=>{if(!response.ok)throw new Error("Index unavailable");return response.json();}).then(data=>{discoveries=Array.isArray(data.items)?data.items.filter(item=>item.published===true):[];renderDiscoveries();}).catch(()=>{renderDiscoveries();});


/* Observe cards after asynchronous search results are rendered. */
(function adorlonRevealRefresh(){
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const observe = (root) => {
    const cards = root.querySelectorAll ? root.querySelectorAll("#discovery-results .discover-card:not(.reveal)") : [];
    cards.forEach(card => {
      card.classList.add("reveal");
      if (reduced || !("IntersectionObserver" in window)) {
        card.classList.add("is-visible");
      } else {
        revealObserver.observe(card);
      }
    });
  };
  const revealObserver = "IntersectionObserver" in window && !reduced
    ? new IntersectionObserver((entries, activeObserver) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            activeObserver.unobserve(entry.target);
          }
        });
      }, {threshold:0.12})
    : null;
  if (results && "MutationObserver" in window) {
    const mutationObserver = new MutationObserver(() => observe(results));
    mutationObserver.observe(results, {childList:true,subtree:true});
  }
  observe(document);
})();
