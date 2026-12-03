(()=> {
  const app=document.getElementById('app');
  const cfg=window.CROWRULES_STUDIO_CONFIG;
  const configured=cfg&&cfg.supabaseUrl.startsWith('https://')&&cfg.publishableKey&&cfg.publishableKey.startsWith('sb_publishable_');
  app.innerHTML=`
  <div class="ops-layout">
    <header class="ops-top"><a class="brand" href="index.html"><img class="raven-mark" src="assets/raven-mark.svg" alt=""><span><b>CROW<span>RULES</span></b><small>STUDIO OPERATIONS</small></span></a><a class="minor" href="index.html">← PUBLIC WEBSITE</a></header>
    <main class="ops-main">
      <section id="login" class="ops-login"><div class="eyebrow">RESTRICTED ACCESS</div><h1>STUDIO<br>OPERATIONS.</h1><p class="muted">Authorized CrowRules administrators only.</p>
        <form id="login-form"><label>EMAIL ADDRESS<input name="email" type="email" autocomplete="username" required></label><label>PASSWORD<input name="password" type="password" autocomplete="current-password" required></label><button class="btn" type="submit">SIGN IN SECURELY ↗</button><p id="login-status" class="ops-status" role="status"></p></form>
      </section>
      <section id="dashboard" hidden>
        <div class="headrow"><div><div class="eyebrow">PRIVATE STUDIO WORKSPACE</div><h1 style="font-size:clamp(42px,6vw,72px)">CONTROL ROOM.</h1><p class="muted" id="admin-email"></p></div><button class="btn" id="signout">SIGN OUT</button></div>
        <div class="phase2-kpis"><div class="phase2-kpi"><strong id="project-count">—</strong><span>PROJECTS</span></div><div class="phase2-kpi"><strong id="inquiry-count">—</strong><span>PROJECT INQUIRIES</span></div><div class="phase2-kpi"><strong id="published-count">—</strong><span>PUBLIC PROJECTS</span></div></div>
        <div class="phase2-panel"><div class="eyebrow">PROJECT MANAGEMENT</div><h2 style="font-size:36px">ADD A PROJECT</h2>
          <form id="project-form" class="ops-form">
            <label>PROJECT TITLE<input name="title" required maxlength="140"></label>
            <label>PROJECT KEY / SLUG<input name="slug" required pattern="[a-z0-9-]+" placeholder="project-name"></label>
            <label>FORMAT<select name="project_type"><option value="film">Film</option><option value="live_series">Television / Series</option><option value="documentary">Documentary</option><option value="original_series">Original Series</option><option value="digital">Digital</option><option value="audiovisual">Other Production</option></select></label>
            <label>STATUS<select name="status"><option value="development">Development</option><option value="pre_production">Pre-Production</option><option value="production">Production</option><option value="post_production">Post-Production</option><option value="released">Released</option><option value="on_hold">On Hold</option><option value="archived">Archived</option></select></label>
            <label class="wide">SHORT DESCRIPTION<input name="short_description" maxlength="260"></label>
            <label class="wide">PROJECT DESCRIPTION<textarea name="description"></textarea></label>
            <label class="wide">IMAGE URL<input name="image_url" type="url" placeholder="https://..."></label>
            <label class="wide">PROJECT / TRAILER URL<input name="project_url" type="url" placeholder="https://..."></label>
            <label>VISIBILITY<select name="is_public"><option value="false">Private</option><option value="true">Public listing</option></select></label>
            <label>FEATURED<select name="is_featured"><option value="false">Standard</option><option value="true">Featured</option></select></label>
            <div class="wide"><button class="btn" type="submit">SAVE PROJECT ↗</button><p id="project-status" class="ops-status" role="status"></p></div>
          </form>
        </div>
        <div class="phase2-panel" style="margin-top:20px"><div class="eyebrow">CURRENT SLATE</div><h2 style="font-size:36px">PROJECT REGISTER</h2><div style="overflow-x:auto"><table class="ops-table"><thead><tr><th>PROJECT</th><th>FORMAT</th><th>STATUS</th><th>VISIBILITY</th></tr></thead><tbody id="project-rows"><tr><td colspan="4">Loading…</td></tr></tbody></table></div><p id="dashboard-status" class="ops-status" role="status"></p></div>
      </section>
    </main><div class="phase2-footer">PRIVATE STUDIO SYSTEM • CROW RULES ENTERTAINMENT</div>
  </div>`;
  if(!configured||!window.supabase){document.querySelector('#login-status').textContent='Supabase configuration is missing. Check assets/js/studio-config.js.';document.querySelector('#login-form button').disabled=true;return}
  const client=window.supabase.createClient(cfg.supabaseUrl,cfg.publishableKey);
  const $=s=>document.querySelector(s);
  const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function enter(user){
    const {data:admin,error}=await client.from('cr_admins').select('user_id,role,is_active').eq('user_id',user.id).eq('is_active',true).maybeSingle();
    if(error||!admin){await client.auth.signOut();$('#login-status').textContent='This account is not listed as an active CrowRules administrator.';return}
    $('#login').hidden=true;$('#dashboard').hidden=false;$('#admin-email').textContent='SIGNED IN: '+user.email+' • ROLE: '+safe(admin.role);await refresh();
  }
  async function refresh(){
    const [projects,inquiries]=await Promise.all([
      client.from('studio_projects').select('id,project_key,title,project_type,status,is_public,is_featured,created_at').order('created_at',{ascending:false}),
      client.from('studio_project_inquiries').select('id',{count:'exact',head:true})
    ]);
    if(projects.error){$('#dashboard-status').textContent=projects.error.message;return}
    const rows=projects.data||[];$('#project-count').textContent=rows.length;
    $('#published-count').textContent=rows.filter(x=>x.is_public&&x.status==='released').length;
    $('#inquiry-count').textContent=inquiries.error?'—':(inquiries.count??0);
    $('#project-rows').innerHTML=rows.length?rows.map(p=>'<tr><td>'+safe(p.title)+'</td><td>'+safe(p.project_type.replaceAll('_',' '))+'</td><td>'+safe(p.status.replaceAll('_',' '))+'</td><td>'+((p.is_public&&p.status!=='archived')?'Public':'Private')+'</td></tr>').join(''):'<tr><td colspan="4">No projects have been entered yet.</td></tr>';
    if(inquiries.error)$('#dashboard-status').textContent='Projects loaded. Inquiry count is not available yet: '+inquiries.error.message;
  }
  $('#login-form').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget);$('#login-status').textContent='Signing in…';const {data,error}=await client.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});if(error){$('#login-status').textContent=error.message;return}await enter(data.user)});
  $('#project-form').addEventListener('submit',async e=>{
    e.preventDefault();const f=new FormData(e.currentTarget),slug=String(f.get('slug')).trim();
    const record={project_key:slug,slug,title:String(f.get('title')).trim(),project_type:f.get('project_type'),status:f.get('status'),short_description:f.get('short_description')||null,description:f.get('description')||null,image_url:f.get('image_url')||null,project_url:f.get('project_url')||null,is_public:f.get('is_public')==='true',is_featured:f.get('is_featured')==='true'};
    $('#project-status').textContent='Saving…';const {error}=await client.from('studio_projects').insert(record);
    $('#project-status').textContent=error?error.message:'Project saved to the existing CrowRules studio catalogue.';
    if(!error){e.currentTarget.reset();await refresh()}
  });
  $('#signout').addEventListener('click',async()=>{await client.auth.signOut();location.reload()});
  client.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT')location.reload()});
  client.auth.getSession().then(({data})=>{if(data.session)enter(data.session.user)});
})();