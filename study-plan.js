/* V2.4 · Knowledge-point aligned 60-day first-round plan */
(() => {
  const START_DATE = '2026-12-03';
  const DAYS = 60;
  const DAY_KEY = 'gaokao_math_v23_completed_days';
  const SELECT_KEY = 'gaokao_math_v23_selected_day';
  const LOG_KEY = 'math_practice_log';
  const $ = id => document.getElementById(id);
  let topicItems = [];
  let schedule = [];
  let questionBank = [];
  let mapCountByTopic = {};

  const safeRead = (key, fallback=[]) => {
    try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
    catch (_) { return fallback; }
  };
  const readDone = () => safeRead(DAY_KEY, []);
  const dayDate = day => {
    const d = new Date(START_DATE + 'T12:00:00');
    d.setDate(d.getDate()+day-1);
    return d;
  };
  const fmtDate = d => `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
  const selectedDay = () => Math.max(1,Math.min(DAYS,Number($('plan-day')?.value||1)));
  const escapeHtml = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function updateProgress() {
    const logs=safeRead(LOG_KEY,[]), qMap={};
    questionBank.forEach(q=>qMap[q.id]=q);
    const byTopic={};
    logs.forEach(r=>{
      const q=qMap[r.qid];if(!q||!q.knowledgePointId)return;
      const id=q.knowledgePointId;
      if(!byTopic[id])byTopic[id]={total:0,correct:0};
      byTopic[id].total++;if(r.correct)byTopic[id].correct++;
    });
    const mastered=topicItems.filter(t=>{
      const s=byTopic[t.id];return s&&s.total>=5&&Math.round(s.correct/s.total*100)>=80;
    }).length;
    const pct=topicItems.length?Math.round(mastered/topicItems.length*100):0;
    if($('plan-progress-percent')) $('plan-progress-percent').textContent=`${pct}%`;
    const ring=$('plan-progress-ring');
    if(ring) ring.style.background=`conic-gradient(#c58eaa ${pct*3.6}deg,#ead7e2 ${pct*3.6}deg)`;
    const track=document.querySelector('.timeline-track span');
    if(track) track.style.width=`${pct}%`;
  }
  function makeSchedule(items) {
    const res=[]; let cursor=0;
    // 77 draft topics distributed in order across 60 days (17 two-topic days).
    for(let day=1;day<=DAYS;day++){
      const count=day<=17?2:1;
      res.push(items.slice(cursor,cursor+count));
      cursor+=count;
    }
    return res;
  }
  function topicMastery(topicId) {
    const logs=safeRead(LOG_KEY,[]);
    const qids=new Set(questionBank.filter(q=>q.knowledgePointId===topicId).map(q=>q.id));
    const attempts=logs.filter(r=>qids.has(r.qid));
    if(!attempts.length) return {label:'未检测',detail:'尚无该知识点答题记录'};
    const correct=attempts.filter(r=>r.correct).length;
    const pct=Math.round(correct/attempts.length*100);
    return {label:pct>=80?'初步掌握':pct>=60?'需要巩固':'重点复习',detail:`已练 ${attempts.length} 题 · 正确率 ${pct}%`};
  }
  function renderDay(day) {
    const topics=schedule[day-1]||[];
    const count=topics.reduce((sum,t)=>sum+(mapCountByTopic[t.id]||0),0);
    $('today-topic-count').textContent=topics.length||'—';
    $('today-question-target').textContent=count?`${count} 道对应题 / 目标 25–35`:'0 道对应题 / 待补题';
    const list=$('today-topic-list');
    if(!topics.length){list.innerHTML='<p class="muted">知识点目录读取失败或没有分配内容。</p>';return;}
    list.innerHTML=topics.map((t,i)=>{
      const qn=mapCountByTopic[t.id]||0, mastery=topicMastery(t.id);
      return `<article class="today-topic">
        <span class="topic-index">${String(i+1).padStart(2,'0')}</span>
        <div>
          <div class="topic-module">${escapeHtml(t.module)}</div>
          <strong>${escapeHtml(t.name)}</strong>
          <p>${qn?`当前映射 ${qn} 道可交互题；全日目标 25–35 题，题量仍需扩充。`:'题库暂无该子知识点的直接练习题，需补题后才能完成专项检测。' } ${escapeHtml(mastery.detail)}</p>
          <p><b>复习步骤：</b>概念公式回忆 → 代表例题 → 对应题独立练习 → 闭卷检测。</p>
        </div>
      </article>`;
    }).join('');
    const done=readDone().includes(day);
    $('today-completion-note').textContent=done?`第 ${day} 天已标记完成。完成标记是学习者自评，不等于所有知识点已掌握。`:`第 ${day} 天未完成。完成复习、对应题练习和检测后再标记。`;
    $('mark-today-complete').textContent=done?'取消完成标记':'标记今日复习完成';
  }
  async function init(){
    const select=$('plan-day'); if(!select)return;
    for(let d=1;d<=DAYS;d++){const op=document.createElement('option');op.value=d;op.textContent=d;select.appendChild(op);}
    const saved=Math.max(1,Math.min(DAYS,Number(localStorage.getItem(SELECT_KEY)||1)));
    select.value=saved;
    $('plan-date-range').textContent=`${fmtDate(dayDate(1))} — ${fmtDate(dayDate(DAYS))}（建议起始日期）`;
    try{
      const [tr,qr]=await Promise.all([fetch('topic-tree.json'),fetch('questions.json')]);
      const tree=await tr.json(); questionBank=await qr.json();
      topicItems=tree.flatMap(group=>(group.children||[]).map((name,index)=>({
        module:group.name,name,id:`${group.id}-${String(index+1).padStart(2,'0')}`
      })));
      mapCountByTopic={};
      questionBank.forEach(q=>{if(q.knowledgePointId)mapCountByTopic[q.knowledgePointId]=(mapCountByTopic[q.knowledgePointId]||0)+1;});
      $('draft-topic-count').textContent=topicItems.length;
      $('syllabus-count').textContent='待校验';
    }catch(e){
      $('today-topic-list').innerHTML='<p class="muted">知识点或题库数据未能读取，请检查部署文件。</p>';
    }
    schedule=makeSchedule(topicItems);
    renderDay(saved);updateProgress();
    select.addEventListener('change',()=>{const day=selectedDay();localStorage.setItem(SELECT_KEY,String(day));renderDay(day);});
    $('mark-today-complete').addEventListener('click',()=>{
      const day=selectedDay(),done=readDone(),idx=done.indexOf(day);
      if(idx>=0)done.splice(idx,1);else done.push(day);
      localStorage.setItem(DAY_KEY,JSON.stringify(done));renderDay(day);updateProgress();
    });
    $('start-today-quiz').addEventListener('click',()=>{
      const topics=schedule[selectedDay()-1]||[];
      const ids=topics.map(t=>t.id);
      if(window.switchPage)window.switchPage('quiz');
      if(window.Quiz&&typeof window.Quiz.startTopicQuiz==='function')window.Quiz.startTopicQuiz(ids);
      else alert('题库练习模块尚未加载，请刷新页面后再试。');
    });
  }
  window.StudyPlan = {
    refresh: () => { updateProgress(); renderDay(selectedDay()); }
  };
  document.addEventListener('DOMContentLoaded',init);
})();