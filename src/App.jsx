import { useEffect, useMemo, useState } from "react";
import { projects, scoreLabels } from "./projects.js";
import {
  opportunities,
  workModes,
  branches,
  expertStandards,
  firstPrinciples,
  mentalModels,
  risks,
  weekPlan,
  sources,
} from "./content.js";

const interviewOutline = `家庭服务机会访谈（30 分钟）\n\n1. 请讲最近一次发生这件事的经过，不要先讲看法。\n2. 当时谁发现问题、谁决定、谁付钱、谁承担后果？\n3. 你试过什么替代方案？在哪一步卡住？\n4. 这次实际花了多少时间、交通和金钱？\n5. 最担心发生什么？哪些信息绝不能被记录或上传？\n6. 如果没有这项服务，你现在会怎么解决？\n7. 什么结果值得付费？什么情况一定会退款或投诉？\n8. 能否看一份脱敏后的真实记录？\n9. 如果下次只帮你完成一个最小步骤，哪一步最有用？\n10. 还有什么证据会证明我们的假设是错的？\n\n记录：原话 / 行为证据 / 反例 / 待核实 / 不得收集的信息。`;

function Icon({ name, size = 18 }) {
  const paths = {
    arrow: <><path d="M5 12h14"/><path d="m14 6 6 6-6 6"/></>,
    external: <><path d="M14 5h5v5"/><path d="m10 14 9-9"/><path d="M19 13v6H5V5h6"/></>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    play: <path d="m9 6 9 6-9 6Z"/>,
    moon: <path d="M20 15.5A8 8 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M5 20h14"/></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name] || paths.arrow}</svg>;
}

function SectionHead({ kicker, title, children, number }) {
  return (
    <header className="section-head reveal">
      <div className="section-kicker">{number && <span>{number}</span>}{kicker}</div>
      <div className="section-title-row">
        <h2>{title}</h2>
        {children && <div className="section-intro">{children}</div>}
      </div>
    </header>
  );
}

function ExternalLink({ href, children, className = "" }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer">{children}<Icon name="external" size={14}/></a>;
}

function CopyButton({ text, label = "复制" }) {
  const [status, setStatus] = useState("idle");
  async function copy() {
    try {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const copied = document.execCommand("copy");
        area.remove();
        if (!copied) throw new Error("浏览器拒绝复制");
      }
      setStatus("copied");
    } catch {
      setStatus("error");
    }
    window.setTimeout(() => setStatus("idle"), 2200);
  }
  const copied = status === "copied";
  const labelText = copied ? "已复制" : status === "error" ? "复制失败，请手动选择" : label;
  return <button className="text-button" type="button" onClick={copy} aria-label={labelText} aria-live="polite"><Icon name={copied ? "check" : "copy"} size={15}/>{labelText}</button>;
}

function handleTabKey(event) {
  if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
  const tabs = Array.from(event.currentTarget.querySelectorAll('[role="tab"]'));
  const current = tabs.indexOf(document.activeElement);
  if (current < 0) return;
  event.preventDefault();
  const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : event.key === "ArrowRight" ? (current + 1) % tabs.length : (current - 1 + tabs.length) % tabs.length;
  tabs[next].focus();
  tabs[next].click();
}

function FlowDiagram({ nodes, compact = false }) {
  return (
    <div className={`flow-diagram ${compact ? "compact" : ""}`} aria-label={`机制示意：${nodes.join("到")}`}>
      {nodes.map((node, index) => (
        <div className="flow-fragment" key={`${node}-${index}`}>
          <div className="flow-node"><span>{String(index + 1).padStart(2, "0")}</span>{node}</div>
          {index < nodes.length - 1 && <div className="flow-arrow" aria-hidden="true">→</div>}
        </div>
      ))}
    </div>
  );
}

function ProjectCard({ project }) {
  const isTested = project.status.includes("通过");
  const [expanded, setExpanded] = useState(project.rank <= 3);
  const detailsId = `project-runtime-${project.rank}`;
  return (
    <article className="project-card" id={`project-${project.rank}`}>
      <div className="project-topline">
        <div className="project-rank">#{String(project.rank).padStart(2, "0")}</div>
        <div className="project-heading">
          <h3>{project.name}</h3>
          <ExternalLink href={project.url}>{project.repo}</ExternalLink>
        </div>
        <div className="project-total"><strong>{project.total}</strong><span>/100</span></div>
      </div>
      <div className="project-meta">
        <span>{project.version}</span>
        <span>commit {project.commit}</span>
        <span className={`status ${isTested ? "passed" : project.status.includes("受限") ? "limited" : ""}`}>{project.status}</span>
      </div>
      <p className="project-role">{project.role}</p>
      <FlowDiagram nodes={project.flow}/>
      <div className="project-card-toolbar">
        <p className="diagram-note">机制示意 · 中文讲解保留产品控件英文名</p>
        <button className="text-button" type="button" aria-expanded={expanded} aria-controls={detailsId} onClick={() => setExpanded(!expanded)}>{expanded ? "收起运行细节" : "查看运行细节与试跑"}</button>
      </div>
      <div className="project-expanded" id={detailsId} hidden={!expanded}>
      {project.screenshot && (
        <figure className="project-screenshot">
          <img src={project.screenshot} alt="Dify 官方 Human Input 工作流界面，包含 Approve、Regenerate、Apply Edit 与 Timeout 分支" width="3102" height="1388" loading="lazy"/>
          <figcaption>{project.screenshotSource}。这是官方文档界面，不是本机 1.21.0 实测截图。</figcaption>
        </figure>
      )}
      <div className="project-explanation">
        <p><strong>核心机制</strong>{project.mechanism}</p>
        <p><strong>最值得借用</strong>{project.borrow}</p>
      </div>
      <div className="runtime-grid">
        <div><span>客户端在哪</span>{project.client}</div>
        <div><span>推理在哪</span>{project.inference}</div>
        <div><span>如何交接</span>{project.handoff}</div>
        <div><span>数据与产物</span>{project.storage}</div>
      </div>
      <div className="score-grid" aria-label={`${project.name}评分明细`}>
        {project.scores.map((score, index) => <div key={scoreLabels[index]}><span>{scoreLabels[index]}</span><strong>{score}</strong></div>)}
      </div>
      <p className="license-line"><strong>许可：</strong>{project.license}</p>
      <details className="project-details">
        <summary>证据与可执行试跑 <span>展开</span></summary>
        <div className="details-body">
          <h4>一手证据</h4>
          <ul className="evidence-list">
            {project.evidence.map(([label, href]) => <li key={href}><ExternalLink href={href}>{label}</ExternalLink></li>)}
          </ul>
          <div className="command-heading"><h4>试跑指令</h4><CopyButton text={project.command} label="复制指令"/></div>
          <pre className="command-block"><code>{project.command}</code></pre>
          <p><strong>输入：</strong>{project.input}</p>
          <p><strong>通过条件 / 未验证边界：</strong>{project.pass}</p>
        </div>
      </details>
      </div>
    </article>
  );
}

function useLocalList(key) {
  const [list, setList] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* 隐私模式下仍可使用当前会话 */ }
  }, [key, list]);
  function toggle(value) {
    setList((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  }
  function clear() { setList([]); }
  return [list, toggle, clear];
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("family-theme") || "light"; } catch { return "light"; }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeOpportunity, setActiveOpportunity] = useState(opportunities[0].id);
  const [activeMode, setActiveMode] = useState(0);
  const [branch, setBranch] = useState("normal");
  const [branchStep, setBranchStep] = useState(0);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [completedDays, toggleDay, clearDays] = useLocalList("family-week-progress");
  const [checkedRisks, toggleRisk, clearRisks] = useLocalList("family-risk-checks");
  const [form, setForm] = useState({ payer: "", task: "", evidence: "", stop: "" });
  const [exported, setExported] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#171c19" : "#f2efe7");
    try { localStorage.setItem("family-theme", theme); } catch { /* 不阻断夜读模式 */ }
  }, [theme]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add("is-visible"); });
    }, { threshold: 0.06, rootMargin: "0px 0px -30px" });
    document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [query, filter]);

  useEffect(() => { setBranchStep(0); }, [branch]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => { if (event.key === "Escape") setMenuOpen(false); };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const opportunity = opportunities.find((item) => item.id === activeOpportunity);
  const currentBranch = branches[branch];
  const filteredProjects = useMemo(() => projects.filter((project) => {
    const matchesQuery = `${project.name} ${project.repo} ${project.role} ${project.mechanism}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === "all"
      || (filter === "tested" && project.status.includes("实测"))
      || (filter === "local" && project.scores[1] >= 28)
      || (filter === "hitl" && /Human|人工|审批|checkpoint|恢复| interrupt/i.test(`${project.mechanism} ${project.role}`));
    return matchesQuery && matchesFilter;
  }), [query, filter]);

  function updateForm(field, value) { setForm((current) => ({ ...current, [field]: value })); }

  function exportCard() {
    const content = `家事证据所 · 机会验证卡\n导出时间：${new Date().toLocaleString("zh-CN")}\n\n谁可能付费：${form.payer || "待填写"}\n要完成的具体任务：${form.task || "待填写"}\n下一步要取得的行为证据：${form.evidence || "待填写"}\n何时停止或修改：${form.stop || "待填写"}\n\n边界：没有真实支付，不宣布机会成立。医疗、心理、金融与法律事项转介专业人员。`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `家庭机会验证卡-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
  }

  const navItems = [["机会", "opportunities"], ["闭环", "workflow"], ["20 个项目", "projects"], ["行动", "action"]];

  return (
    <>
      <a className="skip-link" href="#main">跳到主要内容</a>
      <header className="site-header" onKeyDown={(event) => { if (event.key === "Escape") setMenuOpen(false); }}>
        <a className="brand" href="#top" aria-label="家事证据所首页">
          <span className="brand-mark">事</span>
          <span><strong>家事证据所</strong><small>FAMILY PROOF, NOT HYPE</small></span>
        </a>
        <nav className={menuOpen ? "main-nav open" : "main-nav"} aria-label="主导航">
          {navItems.map(([label, id]) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{label}</a>)}
        </nav>
        <div className="header-actions">
          <button className="icon-button" type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={theme === "light" ? "切换到夜读模式" : "切换到纸读模式"}>
            <Icon name={theme === "light" ? "moon" : "sun"}/>
          </button>
          <button className="icon-button menu-button" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="打开或关闭导航"><Icon name={menuOpen ? "close" : "menu"}/></button>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero" id="top">
          <div className="hero-copy">
            <p className="eyebrow">田野假设 001 · 成都 ⇄ 重庆</p>
            <h1>先别做平台。<br/>陪一位母亲，<br/><em>看完一次复诊。</em></h1>
            <p className="hero-lede">她独居在重庆，子女在成都。我们先把资料核对、路线提醒和家属回传走通一次；不谈颠覆，也不把人口数当成订单。<br/><strong>先确认有人需要、有人愿意付费，而且交付不会越界。</strong></p>
            <div className="hero-actions">
              <a className="primary-button" href="#opportunities">先看四个验证入口<Icon name="arrow"/></a>
              <a className="quiet-link" href="#workflow">查看真实试跑记录</a>
            </div>
            <div className="hero-footnote"><span>01</span>没有真实支付，不宣布机会成立。<span>02</span>没有人工审核，不自动执行高风险动作。</div>
          </div>
          <figure className="hero-visual">
            <div className="photo-index">FIELD NOTE / 001</div>
            <img src="./assets/mother-daughter-40227686.jpg" alt="成年女儿在家中为年长母亲梳理头发" width="933" height="1400" fetchPriority="high"/>
            <figcaption><span>照护不是市场报告里的名词。<br/>它发生在每一个具体日常里。</span><small>Tuti Isnawati / Pexels<br/>情境示意，非中国受访家庭</small></figcaption>
          </figure>
          <div className="hero-margin-note">研究日期<br/>2026.12.13<br/>成都 ⇄ 重庆</div>
        </section>

        <section className="manifesto page-section">
          <div className="manifesto-line reveal"><span>人口数</span><strong>不是订单</strong></div>
          <div className="manifesto-line reveal"><span>AI 摘要</span><strong>不是证据</strong></div>
          <div className="manifesto-line reveal"><span>工具数量</span><strong>不是壁垒</strong></div>
          <p className="manifesto-note reveal">先拿到行为证据，再决定做什么。先算清最坏情况，再决定不做什么。</p>
        </section>

        <section className="page-section" id="opportunities">
          <SectionHead kicker="四个具体入口" number="01" title="痛苦很大，切口要小。">
            <p>这些不是四个推荐赛道，而是四张待证伪的实验卡。点击切换，查看付费方假设、最小实验与停止信号。</p>
          </SectionHead>
          <div className="opportunity-tabs" role="tablist" aria-label="家庭痛点分类" onKeyDown={handleTabKey}>
            {opportunities.map((item) => <button key={item.id} id={`opportunity-tab-${item.id}`} type="button" role="tab" aria-selected={activeOpportunity === item.id} aria-controls="opportunity-panel" tabIndex={activeOpportunity === item.id ? 0 : -1} className={activeOpportunity === item.id ? "active" : ""} onClick={() => setActiveOpportunity(item.id)}><span>{item.index}</span>{item.label}</button>)}
          </div>
          <article className="opportunity-panel" id="opportunity-panel" role="tabpanel" aria-labelledby={`opportunity-tab-${opportunity.id}`} key={opportunity.id}>
            <div className="opportunity-story">
              <p className="mini-label">{opportunity.service}</p>
              <h3>{opportunity.title}</h3>
              <p className="payer-line">{opportunity.payer}</p>
              <div className="evidence-callout"><span>证据与边界</span><p>{opportunity.evidence}</p><ExternalLink href={opportunity.source}>查看原始来源</ExternalLink></div>
              <div className="experiment-columns">
                <div><h4>7 天最小实验</h4><ol>{opportunity.experiment.map((step) => <li key={step}>{step}</li>)}</ol></div>
                <div className="stop-box"><h4>何时停止或修改</h4><p>{opportunity.stop}</p></div>
              </div>
            </div>
            <div className="opportunity-evidence">
              <figure><img src={opportunity.image} alt={opportunity.imageAlt} width="1600" height="1067" loading="lazy"/><figcaption>{opportunity.credit}</figcaption></figure>
              <div className="big-stat"><strong>{opportunity.stat}</strong><span>{opportunity.statLabel}</span><small>{opportunity.statNote}</small></div>
            </div>
          </article>
        </section>

        <section className="video-section">
          <div className="video-copy reveal">
            <p className="eyebrow light">把现场放到桌上</p>
            <h2>服务不是流程图。<br/>是等待、搀扶、解释，<br/>和最后一句“已经好了”。</h2>
            <p>视频只用于理解照护情境，不是用户研究证据，也不代表中国受访家庭。默认不自动播放。</p>
            <ExternalLink href="https://www.pexels.com/video/a-woman-taking-care-of-the-elderly-6943483/" className="light-link">cottonbro studio / Pexels · 原片与许可</ExternalLink>
          </div>
          <div className="video-frame reveal">
            <video controls preload="metadata" poster="./assets/home-care-7551686.jpg" aria-label="居家照护情境视频，44 秒，原片无音轨">
              <source src="./assets/caregiver-cottonbro-6943483.mp4" type="video/mp4"/>
              你的浏览器不支持视频，请通过来源链接观看。
            </video>
            <span>00:44 · HOME CARE / FIELD FOOTAGE · 原片无音轨</span>
          </div>
        </section>

        <section className="page-section" id="standard">
          <SectionHead kicker="先把标准抬高" number="02" title="更深入，不是更长。">
            <p>顶尖研究者会先补齐证据、反例、合规和复核机制，再写需求。以下四组标准已经固化为本站的研究约束。</p>
          </SectionHead>
          <div className="standards-grid">
            {expertStandards.map((standard, index) => <article className="standard-item reveal" key={standard.title}><span>0{index + 1}</span><h3>{standard.title}</h3><ul>{standard.items.map((item) => <li key={item}>{item}</li>)}</ul></article>)}
          </div>
          <div className="rewritten-brief reveal">
            <p className="mini-label">重写后的任务书 / 可直接执行</p>
            <p>以成都/重庆为初始范围，只选择一个具体服务任务。取得 5 个付费相关家庭和 3 个交付方的一手材料，完成证据账本、服务蓝图、单位经济、合规清单、反例和停止线。AI 只做脱敏整理、候选假设、反方审查与留痕；医疗、心理、金融、法律决定由人和相应专业人员作出。最终必须能重放正常、超时和人工退回三条路径，并给出继续、修改或停止的明确结论。</p>
            <CopyButton text={interviewOutline} label="复制 30 分钟访谈提纲"/>
          </div>
        </section>

        <section className="page-section modes-section">
          <SectionHead kicker="AI 的四种用法" number="03" title="越往上，AI 越少替人决定。">
            <p>收入层级沿用你的思考框架，不当作薪酬研究。真正可迁移的是：从执行放大器，走向评估、反证与目标定义。</p>
          </SectionHead>
          <div className="mode-layout">
            <div className="mode-selector" role="tablist" aria-label="AI 工作方式分层" onKeyDown={handleTabKey}>
              {workModes.map((mode, index) => <button key={mode.level} id={`mode-tab-${index}`} className={activeMode === index ? "active" : ""} type="button" role="tab" aria-selected={activeMode === index} aria-controls="mode-panel" tabIndex={activeMode === index ? 0 : -1} onClick={() => setActiveMode(index)}><span>0{index + 1}</span><strong>{mode.level}</strong><small>{mode.title}</small></button>)}
            </div>
            <article className="mode-detail" id="mode-panel" role="tabpanel" aria-labelledby={`mode-tab-${activeMode}`}>
              <p className="mini-label">{workModes[activeMode].role}</p>
              <h3>{workModes[activeMode].title}</h3>
              <dl><div><dt>人守住什么</dt><dd>{workModes[activeMode].human}</dd></div><div><dt>留下什么产物</dt><dd>{workModes[activeMode].output}</dd></div></dl>
              <p className="mode-warning">{workModes[activeMode].warning}</p>
            </article>
          </div>
          <div className="advantage-strip reveal"><span>你的优势不应写成“会用 AI”</span><strong>访谈组织 × 服务蓝图 × 交互留痕 × 证据可视化 × 人审规则</strong></div>
        </section>

        <section className="page-section" id="workflow">
          <SectionHead kicker="一个可恢复的验证闭环" number="04" title="AI 负责生成，人负责设计裁判。">
            <p>统一样题：成都子女为重庆独居母亲寻找复诊陪同。输入已脱敏；只做资料核对、路线提醒、非诊断性记录与家属回传。</p>
          </SectionHead>
          <FlowDiagram nodes={["Intake", "Evidence", "Model Router", "Draft + Critic", "Human Input", "Publish"]}/>
          <div className="branch-shell">
            <div className="branch-tabs" role="tablist" aria-label="执行路径" onKeyDown={handleTabKey}>
              {Object.entries(branches).map(([key, value]) => <button key={key} id={`branch-tab-${key}`} type="button" role="tab" aria-selected={branch === key} aria-controls="branch-panel" tabIndex={branch === key ? 0 : -1} className={branch === key ? "active" : ""} onClick={() => setBranch(key)}>{value.label}</button>)}
            </div>
            <p className="branch-description">{currentBranch.description}</p>
            <div className="branch-player" id="branch-panel" role="tabpanel" aria-labelledby={`branch-tab-${branch}`}>
              <div className="branch-track" aria-label={`${currentBranch.label}分步演示`}>
                {currentBranch.steps.map(([title], index) => <button key={title} type="button" className={index === branchStep ? "current" : index < branchStep ? "done" : ""} onClick={() => setBranchStep(index)} aria-label={`查看步骤 ${index + 1}：${title}`}><span>{index < branchStep ? "✓" : index + 1}</span><small>{title}</small></button>)}
              </div>
              <div className="branch-console" aria-live="polite">
                <div><span>STEP {String(branchStep + 1).padStart(2, "0")} / {String(currentBranch.steps.length).padStart(2, "0")}</span><span>LangGraph 1.3.3 · SQLite</span></div>
                <h3>{currentBranch.steps[branchStep][0]}</h3>
                <p>{currentBranch.steps[branchStep][1]}</p>
              </div>
              <div className="player-controls">
                <button type="button" className="secondary-button" onClick={() => setBranchStep(Math.max(0, branchStep - 1))} disabled={branchStep === 0}>上一步</button>
                <button type="button" className="primary-button" onClick={() => setBranchStep((branchStep + 1) % currentBranch.steps.length)}>{branchStep === currentBranch.steps.length - 1 ? "重新播放" : "下一步"}<Icon name={branchStep === currentBranch.steps.length - 1 ? "copy" : "play"} size={16}/></button>
              </div>
            </div>
          </div>
          <div className="test-ledger">
            <article className="ledger-failure reveal"><span>失败也要留档</span><h3>qwen3:4b</h3><p>两次内容基线都未通过：复述要求、输出被截断。技术调通，但内容不合格。</p><strong>FAIL / 保留原始结果</strong></article>
            <article className="ledger-success reveal"><span>换模后复验</span><h3>qwen2.5-coder:7b</h3><p>单模型 5.361 秒通过三行基线；链路生成 4.701 秒。模拟远程超时后回退本地。</p><strong>PASS / 限定范围</strong></article>
            <article className="ledger-numbers reveal"><span>跨进程恢复</span><dl><div><dt>研究</dt><dd>1 次</dd></div><div><dt>修订</dt><dd>1 次</dd></div><div><dt>发布</dt><dd>1 次</dd></div></dl><p>start、return、approve 为三个独立进程。真实远程商业模型未验证。</p></article>
          </div>
          <div className="evidence-drawer reveal">
            <div className="evidence-drawer-intro"><span>原始记录，不只展示结论</span><h3>两次失败，一次通过，<br/>都留在桌面上。</h3><p>以下文件来自本机运行，没有补写“成功”。远程商业模型仍未验证。</p><a className="text-button" href="./evidence/langgraph_loop_test.py" download><Icon name="download" size={15}/>下载复跑脚本</a></div>
            <div className="evidence-files">
              <a href="./evidence/single-model-baseline.json" download><span>01 / FAIL</span><strong>qwen3:4b · 首次基线</strong><small>24.724 秒 · 输出截断 · JSON</small><Icon name="download"/></a>
              <a href="./evidence/single-model-baseline-v2.json" download><span>02 / FAIL</span><strong>收紧契约后复验</strong><small>89.031 秒 · 仍未通过 · JSON</small><Icon name="download"/></a>
              <a href="./evidence/single-model-baseline-v3.json" download><span>03 / PASS</span><strong>qwen2.5-coder:7b</strong><small>5.361 秒 · 三行契约通过 · JSON</small><Icon name="download"/></a>
              <a href="./evidence/langgraph-result.json" download><span>04 / TRACE</span><strong>跨进程人工退回记录</strong><small>研究 1 / 修订 1 / 发布 1 · JSON</small><Icon name="download"/></a>
              <details className="trace-details"><summary>展开最终 8 条运行轨迹</summary><ol><li>intake.saved</li><li>remote.timeout.simulated → local.fallback</li><li>local.ollama.qwen2.5-coder:7b · 4.701s</li><li>critic.boundaries.checked</li><li>human.return</li><li>revision.saved</li><li>human.approve</li><li>artifact.upserted.once</li></ol></details>
            </div>
          </div>
          <div className="transfer-note reveal"><span>最值得移植的一项机制</span><strong>Checkpointer + Human Input + 幂等产物写入</strong><p>检查点保存现场，人审决定能不能继续，幂等确保恢复不会重复创建订单、重复发送或重复扣费。</p></div>
        </section>

        <section className="page-section projects-section" id="projects">
          <SectionHead kicker="GitHub 工具解剖室" number="05" title="20 个项目，不按 Stars 排队。">
            <p>检索于 2026-12-13。业务适配 40% / 本地远程 30% / 追踪恢复 20% / 维护许可 10%。合并重复仓库；不足 20 才给实际数量，本次核验 20 个。</p>
          </SectionHead>
          <div className="research-query reveal"><span>主要查询</span><p>family service opportunity validation workflow · AI agent local remote models human in the loop checkpoint · 家庭服务 机会验证 AI 工作流</p></div>
          <div className="project-filters">
            <label className="search-field"><Icon name="search"/><span className="sr-only">搜索项目</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索项目、机制或用途…"/></label>
            <div className="filter-buttons" aria-label="项目筛选">
              {[["all", "全部 20"], ["tested", "本机试跑"], ["local", "本地协同 ≥28"], ["hitl", "人审 / 恢复"]].map(([key, label]) => <button key={key} type="button" className={filter === key ? "active" : ""} onClick={() => setFilter(key)}>{label}</button>)}
            </div>
          </div>
          <div className="ranking-wrap reveal">
            <table className="ranking-table" id="project-ranking">
              <caption>排名总表 · 点击项目跳转到中文机制图与试跑指令</caption>
              <thead><tr><th>排名</th><th>项目</th><th>业务 /40</th><th>协同 /30</th><th>追踪 /20</th><th>维护 /10</th><th>总分</th><th>证据状态</th></tr></thead>
              <tbody>{filteredProjects.map((project) => <tr key={project.name}><td>#{project.rank}</td><td><a href={`#project-${project.rank}`}>{project.name}</a><small>{project.version}</small></td>{project.scores.map((score, index) => <td key={scoreLabels[index]}>{score}</td>)}<td><strong>{project.total}</strong></td><td>{project.status}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="result-count" aria-live="polite">显示 {filteredProjects.length} / {projects.length} 个项目。前 3 名展开运行细节，其余项目可按需展开；真实截图仅在能确认出处时展示。</p>
          <div className="project-list">{filteredProjects.map((project) => <ProjectCard key={project.name} project={project}/>)}</div>
          {filteredProjects.length === 0 && <div className="empty-state" role="status"><h3>没有匹配项目</h3><p>试试清空搜索或切回“全部 20”。</p><button type="button" className="secondary-button" onClick={() => { setQuery(""); setFilter("all"); }}>重置筛选</button></div>}
        </section>

        <section className="page-section principles-section">
          <SectionHead kicker="第一性原理" number="06" title="从零重做，先删掉什么？">
            <p>问题不是“怎样做一个家庭服务平台”，而是“怎样在不先开发平台的情况下，验证一个具体任务”。</p>
          </SectionHead>
          <div className="principles-list">{firstPrinciples.map(([title, text], index) => <article key={title} className="principle-row reveal"><span>{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
          <div className="conclusion-line reveal"><strong>结论</strong><p>本月只做一个脱敏样题的证据闭环。先访谈和人工交付，达到预设证据线再工具化。</p></div>
        </section>

        <section className="page-section models-section">
          <SectionHead kicker="思维模型不是装饰" number="07" title="20 个核对，7 个补充。">
            <p>原 20 个模型保留；补充 JTBD、三方分离、服务蓝图、单位经济、证据等级、隐私设计和可证伪性，因为家庭服务不能只有通用商业思维。</p>
          </SectionHead>
          <div className="model-grid">{mentalModels.map(([name, question, application], index) => <details key={name} className="model-item reveal"><summary><span>{String(index + 1).padStart(2, "0")}</span><strong>{name}</strong><small>{question}</small></summary><p>{application}</p></details>)}</div>
        </section>

        <section className="page-section action-section" id="action">
          <SectionHead kicker="现在就开始，但别自动承诺" number="08" title="一张 7 天验证卡。">
            <p>这是候选行动计划，不会自动写入你的任务系统。勾选只保存在当前浏览器；你可以随时清空或修改。</p>
          </SectionHead>
          <div className="action-layout">
            <div className="week-list">
              <div className="progress-label"><span>本地进度</span><strong>{completedDays.length} / 7</strong><button type="button" onClick={clearDays} disabled={completedDays.length === 0}>清空</button></div>
              {weekPlan.map(([day, title, detail]) => <label className={completedDays.includes(day) ? "week-item done" : "week-item"} key={day}><input type="checkbox" checked={completedDays.includes(day)} onChange={() => toggleDay(day)}/><span className="day">{day}</span><span><strong>{title}</strong><small>{detail}</small></span></label>)}
            </div>
            <form className="validation-form" onSubmit={(event) => { event.preventDefault(); exportCard(); }}>
              <p className="mini-label">你的机会验证卡 · 仅本地导出</p>
              <h3>先写四句话。</h3>
              <label>谁可能付费？<input value={form.payer} onChange={(event) => updateForm("payer", event.target.value)} placeholder="例：异地工作的成年子女"/></label>
              <label>要完成什么具体任务？<textarea value={form.task} onChange={(event) => updateForm("task", event.target.value)} placeholder="例：一次复诊前资料核对与非诊断性回传" rows="3"/></label>
              <label>下一步取得什么行为证据？<textarea value={form.evidence} onChange={(event) => updateForm("evidence", event.target.value)} placeholder="例：5 次真实访谈 + 1 次合法低风险试用" rows="3"/></label>
              <label>出现什么就停止或修改？<textarea value={form.stop} onChange={(event) => updateForm("stop", event.target.value)} placeholder="例：无人愿意支付，或每单时间不可控" rows="3"/></label>
              <p className="privacy-note">不要填写姓名、身份证号、完整病历、账户或联系方式。内容不会上传；点击后仅下载 TXT。</p>
              <button className="primary-button" type="submit"><Icon name={exported ? "check" : "download"}/>{exported ? "已导出，可再次下载" : "导出验证卡"}</button>
              <span className="sr-only" role="status">{exported ? "验证卡 TXT 已开始下载" : ""}</span>
            </form>
          </div>
        </section>

        <section className="page-section risks-section">
          <SectionHead kicker="风险检测，而非自我鼓励" number="09" title="20 个偏航信号。">
            <p>这份清单同时约束家庭项目与你的职业转型：不让工具、焦虑和沉没成本替代真实行动。勾选表示“我已核对”，不代表问题已消失。</p>
          </SectionHead>
          <div className="risk-progress"><span>已核对 {checkedRisks.length} / 20</span><div><i style={{ width: `${checkedRisks.length * 5}%` }}/></div><button type="button" onClick={clearRisks} disabled={checkedRisks.length === 0}>清空核对</button></div>
          <div className="risk-table" role="table" aria-label="二十项风险检测">
            <div className="risk-header" role="row"><span>核对</span><span>风险</span><span>检测信号</span><span>控制动作</span></div>
            {risks.map(([risk, signal, action], index) => <label className={checkedRisks.includes(index) ? "risk-row checked" : "risk-row"} key={risk} role="row"><input type="checkbox" checked={checkedRisks.includes(index)} onChange={() => toggleRisk(index)} aria-label={`核对风险：${risk}`}/><strong>{String(index + 1).padStart(2, "0")} · {risk}</strong><span>{signal}</span><span>{action}</span></label>)}
          </div>
        </section>

        <section className="page-section performance-section">
          <SectionHead kicker="100 倍能力复核" number="10" title="先定义什么不能牺牲。">
            <p>不修改代码做性能承诺。只有可测指标、真实基线、收益评估和验证方法；“全面提升 100 倍”在数学与产品上都不可直接接受。</p>
          </SectionHead>
          <div className="performance-grid">
            <article><span>可自动化的部分</span><h3>批量预处理与回归测试</h3><p>可探索 100 倍吞吐：并行处理脱敏材料、缓存相同证据、批量跑断言。前提是不降低召回、引用正确性和人工抽检。</p><strong>候选口径：每小时完成且通过评估的证据卡数</strong></article>
            <article><span>不能强行的部分</span><h3>访谈、信任与专业判断</h3><p>真实访谈、老人授权、医疗/心理/金融判断不能压缩 100 倍。自动化不能替代建立信任，也不能把未读材料标成已审核。</p><strong>结论：不接受 blanket 100×</strong></article>
            <article><span>验证方案</span><h3>先基线，后单变量实验</h3><p>固定 100 份脱敏样本与同一评估集；测吞吐、P95、成本、失败率、人工修订率。每次只改并行度、缓存或模型路由一个变量。</p><strong>通过：质量不下降且成本/延迟有实测收益</strong></article>
          </div>
          <div className="performance-boundary reveal"><strong>当前状态：方案待评审，未为性能修改代码。</strong><p>构建与浏览器实测数据将在发布验收后写入 Release Report；没有运行数据时不填造假数字。</p></div>
        </section>

        <section className="page-section sources-section">
          <SectionHead kicker="来源与素材" number="11" title="每一个关键数字，都能回去。">
            <p>官方统计保留调查时点；GitHub 保留 release/commit；照片与视频只作情境示意。未验证项不以“实测通过”收尾。</p>
          </SectionHead>
          <div className="source-list">{sources.map(([title, note, href], index) => <ExternalLink key={href} href={href} className="source-row"><span>{String(index + 1).padStart(2, "0")}</span><strong>{title}</strong><small>{note}</small></ExternalLink>)}</div>
          <div className="design-credits reveal">
            <h3>设计不是“苹果白 + 大圆角”</h3>
            <p>本站采用暖纸色、宋体标题、编辑部网格与真实摄影。参考 Primer 的语义与无障碍、Carbon 的动效编排、Atlassian 的 reduced-motion，以及你既有 GitHub Top 50 快照中的 Radix / Motion / 组件 Token 规则；不复制皮肤，不使用无许可代码。</p>
            <ExternalLink href="https://github.com/wulinjun007/design-components-top50">查看既有 Top 50 研究快照</ExternalLink>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div><span className="brand-mark">事</span><strong>家事证据所</strong></div>
        <p>把宏观焦虑，拆成一次可验证的小任务。<br/>AI 辅助研究，人保留价值判断与最终决定权。</p>
        <div><span>研究版本 v1.0</span><span>2026-12-13</span><a href="#top">回到顶部 ↑</a></div>
      </footer>
    </>
  );
}
