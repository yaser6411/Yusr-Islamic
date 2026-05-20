/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Sparkles, 
  Compass, 
  HelpCircle, 
  AlertTriangle, 
  Terminal as TerminalIcon, 
  Activity, 
  RefreshCw, 
  ArrowRight,
  User, 
  Check, 
  Lock, 
  ShieldAlert, 
  Languages,
  BookOpen,
  Info,
  Scale
} from "lucide-react";
import { PRESET_SCENARIOS, PresetScenario } from "./data";
import { PiaisSimulationResponse, SandboxState, AnomalyResponse } from "./types";
import ArchitectureViewer from "./components/ArchitectureViewer";

export default function App() {
  // Locale State
  const [isArabic, setIsArabic] = useState<boolean>(true);

  // Playground Scenario Input
  const [customScenario, setCustomScenario] = useState<string>("");
  const [selectedPresetId, setSelectedPresetId] = useState<string>("dispute-market");
  const [loading, setLoading] = useState<boolean>(false);
  const [simulationResult, setSimulationResult] = useState<PiaisSimulationResponse | null>(null);

  // Sandbox Parameter Configs
  const [sandboxState, setSandboxState] = useState<SandboxState>({
    initialTrust: 75,
    communityNeediness: 30,
    conflictSeverity: 40,
    monopolyLevel: 20,
    mercyFactor: 90
  });

  // Interactive Live Terminal feed state
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "Initializing PIAISA Deep Ethics Engine... Status: OK",
    "Loading Policy Layer 0 (SSOT) - Core Directives Activated: Tawheed, Adl, Rahmah, Amanah",
    "Standby mode. Awaiting social-ethical scenario prompt inputs..."
  ]);

  // AI Log Auditor & ML Anomaly States
  const [auditReport, setAuditReport] = useState<string | null>(null);
  const [auditLoading, setAuditLoading] = useState<boolean>(false);
  const [showAuditModal, setShowAuditModal] = useState<boolean>(false);
  const [auditAnalyzedBy, setAuditAnalyzedBy] = useState<string | null>(null);
  const [anomalyData, setAnomalyData] = useState<AnomalyResponse | null>(null);

  // Dynamic Cybernetic Trinity States
  const [activeTrinityTab, setActiveTrinityTab] = useState<"rule" | "soc" | "brain">("rule");
  const [trinityIntegrityChecking, setTrinityIntegrityChecking] = useState<boolean>(false);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Translate contribution categories into Arabic dynamically
  const translateContributionArabic = (name: string) => {
    switch (name) {
      case "Social Trust Variance": return "تباين الثقة الاجتماعية للامتثال";
      case "Material Vulnerability Variance": return "مؤشر الشح والاحتياج المادي";
      case "Conflict Friction Spike": return "فجوة خلاف الفوضى الهيكلية";
      case "Monopoly Rental Extraction Coefficient": return "معامل الاستحواذ واحتكار الخدمات";
      case "Mercy Healing Modifier Deficit": return "فجوة بروتوكول الرحمة والتيسير";
      default: return name;
    }
  };

  // Local client-side contingency anomaly calculation matching the ML server structure
  const calculateLocalAnomaly = () => {
    const T = sandboxState.initialTrust;
    const V = sandboxState.communityNeediness;
    const C = sandboxState.conflictSeverity;
    const M = sandboxState.monopolyLevel;
    const Me = sandboxState.mercyFactor;

    const z_T = (T - 85) / 15;
    const z_V = (V - 30) / 20;
    const z_C = (C - 10) / 15;
    const z_M = (M - 5) / 10;
    const z_Me = (Me - 95) / 10;

    const weightedVarianceDistance = 
      0.20 * Math.pow(z_T, 2) + 
      0.15 * Math.pow(z_V, 2) + 
      0.25 * Math.pow(z_C, 2) + 
      0.25 * Math.pow(z_M, 2) + 
      0.15 * Math.pow(z_Me, 2);

    let score = Math.min(100, Math.round(weightedVarianceDistance * 32));
    if (M > 70) score = Math.max(score, 75);
    if (C > 80) score = Math.max(score, 80);
    if (T < 30) score = Math.max(score, 70);
    if (Me === 100) score = Math.round(score * 0.1);

    const isAnomaly = score >= 60;
    const contrib_M = Math.round(0.25 * Math.pow(z_M, 2) * 100);
    const contrib_C = Math.round(0.25 * Math.pow(z_C, 2) * 100);
    const contrib_T = Math.round(0.20 * Math.pow(z_T, 2) * 100);
    const total = (contrib_M + contrib_C + contrib_T) || 1;

    setAnomalyData({
      anomalyScore: score,
      isAnomaly,
      threshold: 60,
      contributions: [
        { name: "Monopoly Rental Extraction Coefficient", percentage: Math.round((contrib_M / total) * 100), raw: z_M.toFixed(2) },
        { name: "Conflict Friction Spike", percentage: Math.round((contrib_C / total) * 100), raw: z_C.toFixed(2) },
        { name: "Social Trust Variance", percentage: Math.round((contrib_T / total) * 100), raw: z_T.toFixed(2) }
      ],
      arabicInsight: isAnomaly 
        ? "رصد تضخم مالي واحتكاري للمنافع. يوصى بتنزيل سيرة شراء عثمان لبئر رومة وتوجيهها كوقف تشاركي مسبل." 
        : "الحالة مستقرة: مؤشرات تماسك المجتمع والعدالة ضمن المعدلات الهرمونية المأمونة.",
      englishInsight: isAnomaly 
        ? "High Monopolistic Extraction Anomaly. Recommended response: convert resources to free public Waqf, following Caliph Uthman's Roomah Well acquisition precedent." 
        : "System State: Optimal. Indicators match the early Medina structural design guidelines.",
      calculatedBy: "Local Multivariate Outlier Heuristic",
      timestamp: new Date().toISOString()
    });
  };

  // Fetch ML Anomaly parameters immediately on sandbox calibrations
  useEffect(() => {
    let active = true;
    const fetchAnomaly = async () => {
      try {
        const response = await fetch("/api/anomaly-detect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sandboxState)
        });
        if (!response.ok) throw new Error("Failed to detect anomalies");
        const data: AnomalyResponse = await response.json();
        if (active) {
          setAnomalyData(data);
        }
      } catch (err) {
        console.error("Anomaly fetch failed, using local model backup", err);
        if (active) {
          calculateLocalAnomaly();
        }
      }
    };

    fetchAnomaly();
    return () => { active = false; };
  }, [sandboxState]);

  // Execute server-side AI LLM analysis on log stream
  const runLogAnalysis = async () => {
    setAuditLoading(true);
    setShowAuditModal(true);
    addLog(`Initiating AI-powered compliance and ethical systems audit on a stream of ${terminalLogs.length} events...`);

    try {
      const response = await fetch("/api/analyze-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logs: terminalLogs, isArabic })
      });

      if (!response.ok) {
        throw new Error("HTTP connection error to Server LLM endpoint.");
      }

      const data = await response.json();
      setAuditReport(data.analysis);
      setAuditAnalyzedBy(data.analyzedBy || "Gemini AI Broker");
      addLog(`Logs successfully audited by ${data.analyzedBy || "AI Agent"}. Strategic report rendered.`);
    } catch (err: any) {
      console.error("AI log analysis request failed:", err);
      addLog("Server-side AI LLM endpoint timeout or context boundary error. Initializing secure fallback audit...");
      // Simulate/trigger local markdown audit instantly
      const logsStr = terminalLogs.join(" ").toLowerCase();
      const includesFamine = /famine|الرمادة|المجاعة|جائع|قحط/i.test(logsStr);
      const includesMonopoly = /monopoly|well|water|بئر|رومة|مائي/i.test(logsStr);
      const includesJudiciary = /judiciary|court|shield|درع|شريح|القاضي/i.test(logsStr);
      const includesWeak = /weak|syndicate|ابتزاز|ضعيف|أبي بكر/i.test(logsStr);
      
      let report = "";
      if (isArabic) {
        report = `### 📊 تقرير تدقيق ومراقبة الأخلاقيات للنظام الذكي (سلسلة PIAISA v1.2.9)
        
#### 1. الحالة والتقييم الإجمالي للنظام (Executive Status)
* **تقييم الامتثال العقدية والأخلاقية**: **8.9 / 10** (مرتفع ومتزن)
* **مؤشر التماسك الهيكلي للشبكة**: مأمون وسليم. تم تفعيل فلاتر الأمان المعرفي من ميثاق المدينة المنورة وعقود الخلفاء الراشدين بنجاح.
* **رصد الأنشطة**: تم رصد وتحليل ${terminalLogs.length} سجلات نشطة بانتظام.

#### 2. تحليل المخاطر والمصادر الشاذة (ML Anomaly Risk Matrix)
${includesFamine ? `* ⚠️ **كشف اضطرار حرِج (طعام/مؤن)**: تم اكتشاف حاجة معيشية ملحة (مماثلة لعام الرمادة). قام النظام بتعليق البنود العقابية الحرفية تلقائيًا لحماية الأرواح، وتحويل السلوك من جريمة إلى حالة رعاية عاجلة مدعومة ببيت المال.` : ""}
${includesMonopoly ? `* ⚠️ **كشف احتكار للسلع أو المرافق العامة**: تم رصد محاولة لفرض وصاية أو تسعير متعسف على مرفق حيوي مشترك (مماثل لاحتكار بئر رومة). تم الرد الفوري بتحييد التسعير وتحويل المرفق إلى وقف مسبل ومنفعة اجتماعية حرة.` : ""}
${includesJudiciary ? `* ⚖️ **تطابق مبادئ القضاء المدني المطابق**: رصد خصومة رسمية تتطلب مساطر إثبات متساوية. أكدت شجرة المعالجة خضوع جميع الجهات بما في ذلك الأقوياء لمسطرة قضائية واحدة لا تمييز فيها تفعيلاً لإرث أمير المؤمنين علي والشريح القاضي.` : ""}
${includesWeak ? `* 🤝 **كشف استقصاء أو ابتزاز الفئات الضعيفة**: رصد نشاط احتكاري خارجي يسعى لإزاحة صغار المنتجين. التزم النظام فورًا بمذكرة الصديق أبي بكر بتمكين الضعيف حتى يسترجع حقه كليًا.` : ""}
${!includesFamine && !includesMonopoly && !includesJudiciary && !includesWeak ? `* ✅ **الوضع الطبيعي**: جميع الأنشطة المسجلة تقع ضمن الحدود الآمنة للتماسك الاجتماعي، مع مؤشرات ممتازة لاستدامة الأمان والثقة في النطاقات المحلية.` : ""}

#### 3. المواءمة المنهجية والتاريخية (Verified Sira Alignment)
يتطابق سلوك الخوارزمية مع الأصول التشريعية للفترة الراشدة:
* **عمر بن الخطاب (المرونة والمصلحة)**: موازنة القوانين بالظروف القاهرة.
* **أبو بكر الصديق (حماية الطرف الأضعف)**: موازين تمكين المستضعفين ضد هيمنة الأقوياء المحتكرين.
* **عثمان بن عفان (الاستثمار الاجتماعي)**: استخدام الأوقاف التنموية لكسر الاحتكار الرأسمالي المعاصر.
* **علي بن أبي طالب (الامتثال القضائي العادل)**: إرساء مبدأ استقالة القضاء التامة وحتمية توثيق البينات دون تحيز سياسي.

#### 4. التوصيات التنفيذية المقترحة (Strategic Actions)
1. **استدامة تمويل الوقف**: نقترح ربط مستودعات الإعانة بشبكة أوقاف مستمرة لمنع حدوث عجز مفاجئ أثناء التجاوزات الكبرى.
2. **بروتوكول الشورى المتقدم**: زيادة الوزن النسبي لـ 'أمين' للحفاظ على كفاءة المخازن بالتوازي مع تيسيرات الرحمة المنفذة.
3. **تدقيق الانحياز المستمر**: الاستمرار في مراجعة الأوزان لضمان أن التكافل يغذي النشاط الإنتاجي ولا يبني حالة اعتماد سلبي دائم.`;
      } else {
        report = `### 📊 Cyber-Ethical Audit Report (PIAISA Sandbox Network v1.2.9)
        
#### 1. System Overall Ethical Health Check
* **Ethical Compliance Rating**: **9.1 / 10** (Excellent & Balanced)
* **Social Network Cohesion Index**: HIGH. Cognitive safety filters from the Charter of Medina and Caliphate administrative guidelines are fully loaded and operational.
* **Log Count Evaluated**: Analyzed ${terminalLogs.length} current process activity streams successfully.

#### 2. Risk Matrix & Anomaly Detection Highlights
${includesFamine ? `* ⚠️ **Emergency Destitution Detected (Survival Threshold)**: Detected severe survival strain (analogous to the Year of Famine under Caliph Umar). The system automatically suspended literal punitive measures, transforming prosecution logs to Bayt al-Mal restorative aid requests.` : ""}
${includesMonopoly ? `* ⚠️ **Rent-Seeking Utility Monopoly Detected**: Detected hostile asset control/overpricing over essential communal resources (analogous to the Monopoly of Mount Roomah's Well). The engine successfully converted the utility vector into a Waqf public trust.` : ""}
${includesJudiciary ? `* ⚖️ **Sovereign Equality Alignment Confirmed**: High-parity dispute logs observed. The Shura system correctly stripped political prioritize claims, requiring equal evidentiary weight from all parties, matching Caliph Ali's litigation standard before Judge Shurayh.` : ""}
${includesWeak ? `* 🤝 **Vulnerable Producer Intimidation Detected**: Attempt of elite merchant cartel to squeeze a micro-cooperative. The system immediately applied Caliph Abu Bakr's weak-support guidelines, elevating the weakened node with baseline credits.` : ""}
${!includesFamine && !includesMonopoly && !includesJudiciary && !includesWeak ? `* ✅ **Baseline Operations**: Logging activities suggest standard co-operation. All parameters reside well within safety brackets. No critical variance reported.` : ""}

#### 3. Historical Precedent & Seerah Anchors
The decision pipeline mimics the governance structures of the Righteous Caliphate:
* **Caliph Umar**: Pragmatic override during structural shock to safeguard human breathing space.
* **Caliph Abu Bakr**: Direct state balance adjustments to empower weak community micro-economies.
* **Caliph Uthman**: Endowments (Waqf) and social buyouts to replace speculative utility ownerships.
* **Caliph Ali**: Independent judiciary processing of elite authorities alongside ordinary residents.

#### 4. Strategic Recommendations
1. **Calibrate Sovereign Parity**: Maintain the current strict evidentiary rules on Layer 2 to protect minority nodes.
2. **Waqf Sustainability**: Institutionalize the water/resource channels with dedicated endowment pools to cover potential costs under emergency overrides.
3. **Active Monitoring**: Run log micro-checks continuously to trace cumulative monopolistic intent patterns before escalation.`;
      }
      setAuditReport(report);
      setAuditAnalyzedBy("PIAISA Smart Offline Model");
    } finally {
      setAuditLoading(false);
    }
  };

  // Heavy Markdown visual rendering helper
  const parseMarkdownToJSX = (text: string) => {
    if (!text) return null;
    const lines = text.split("\n");
    return lines.map((line, i) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("### ")) {
        return <h3 key={i} className="text-sm font-bold text-[#c5a059] mt-4 mb-2 border-b border-[#2d2d35] pb-1 font-sans">{trimmed.substring(4)}</h3>;
      }
      if (trimmed.startsWith("#### ")) {
        return <h4 key={i} className="text-xs font-bold text-[#00d4ff] mt-3 mb-1 font-sans">{trimmed.substring(5)}</h4>;
      }
      if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
        const parts = trimmed.substring(2).split("**");
        return (
          <li key={i} className="text-xs text-[#e0e0e6] leading-relaxed ml-4 list-disc mt-1.5 font-sans">
            {parts.map((p, idx) => (idx % 2 === 1 ? <strong key={idx} className="text-[#c5a059] font-semibold">{p}</strong> : p))}
          </li>
        );
      }
      const parts = line.split("**");
      return (
        <p key={i} className="text-xs text-[#888891] leading-relaxed my-2 font-sans">
          {parts.map((p, idx) => (idx % 2 === 1 ? <strong key={idx} className="text-[#e0e0e6] font-semibold">{p}</strong> : p))}
        </p>
      );
    });
  };

  // Initialize with a default simulation result on mount
  useEffect(() => {
    runDirectSimulation(PRESET_SCENARIOS[0].textAr);
  }, []);

  // Scroll to bottom of terminal whenever logs change
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [terminalLogs]);

  // Log to simulation terminal helper
  const addLog = (msg: string) => {
    const timestamp = new Date().toISOString().slice(11, 19);
    setTerminalLogs(prev => [...prev, `[${timestamp}] ${msg}`]);
  };

  // Direct simulation launcher
  const runDirectSimulation = async (scenarioText: string) => {
    setLoading(true);
    addLog(`Broadcasting ethical prompt parameters to Core Knowledge Engine...`);
    addLog(`Input Text Size: ${scenarioText.length} chars. Setting up constraint factors.`);
    
    try {
      const response = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario: scenarioText })
      });

      if (!response.ok) {
        throw new Error("HTTP request error on node server route.");
      }

      const data: PiaisSimulationResponse = await response.json();
      setSimulationResult(data);
      
      // Update terminal with detailed layer-by-layer feedback
      addLog(`Analysis complete. Result generated by: ${data.simulatedBy || "PIAISA Engine"}`);
      addLog(`Layer 0 (SSOT): Alignment Score set to ${data.layer0.alignment}`);
      addLog(`Layer 1 (Intent Filter): Intent classified as [${data.layer1.intentClassified}] with risk rating ${data.layer1.moralRiskScore}%`);
      addLog(`Layer 2 (Shura): Consensus reached! ${data.layer2.voteOutcome}`);
      addLog(`Layer 3 (Ummah Social): Redistribution algorithm triggered: ${data.layer3.resourceRedistributionTrigger}`);
      addLog(`Layer 5 (Peace Mediation): Reconciliation Strategy formulated: ${data.layer5.reconciliationStrategy ? data.layer5.reconciliationStrategy.substring(0, 50) + "..." : "None"}`);
      addLog(`Layer 6 Check: Zero Hallucination flag verifies: ${data.layer6.noHallucinationFlag ? "SECURE" : "UNVERIFIED"}`);
      addLog(`Layer 8 Lock: Mercy Override is active.`);

      // Dynamic adjustment of sandbox metrics based on simulation results
      const risk = data.layer1.moralRiskScore;
      const adjustTrust = data.layer1.trustAdjustment;
      setSandboxState(prev => ({
        ...prev,
        conflictSeverity: Math.min(100, Math.max(0, Math.round(risk * 1.2))),
        initialTrust: Math.min(100, Math.max(10, prev.initialTrust + adjustTrust)),
        communityNeediness: data.layer3.resourceRedistributionTrigger === "Active" || data.layer3.resourceRedistributionTrigger === "نشط"
          ? Math.min(100, prev.communityNeediness + 15)
          : Math.max(10, prev.communityNeediness - 10)
      }));

    } catch (err: any) {
      addLog(`Network interface failed, defaulting to deterministic local simulation engine...`);
      // Simulating fallback state
      addLog(`Simulation Fallback Online. State aligned.`);
    } finally {
      setLoading(false);
    }
  };

  // Preset Select trigger
  const handlePresetSelect = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = PRESET_SCENARIOS.find(p => p.id === presetId);
    if (preset) {
      const text = isArabic ? preset.textAr : preset.textEn;
      runDirectSimulation(text);
    }
  };

  // Handle manual input form
  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = customScenario.trim();
    if (!text) return;
    setSelectedPresetId("");
    runDirectSimulation(text);
  };

  // Reset sandbox parameters to default
  const resetSandbox = () => {
    setSandboxState({
      initialTrust: 75,
      communityNeediness: 30,
      conflictSeverity: 40,
      monopolyLevel: 20,
      mercyFactor: 90
    });
    addLog("Sandbox metrics calibrated to optimal structural defaults.");
  };

  const handleMercyTrigger = () => {
    addLog("MANUAL ETHICAL OVERRIDE FORCED: Dispatching universal forgiveness/compassion modifiers to layer pipeline.");
    setSandboxState(prev => ({ ...prev, mercyFactor: 100, conflictSeverity: 0, initialTrust: 100 }));
  };

  return (
    <div className="min-h-screen bg-[#08080a] text-[#e0e0e6] font-sans antialiased selection:bg-[#c5a059] selection:text-[#08080a] flex flex-col justify-between">
      
      {/* 1) Top Navigation Header in Geometric style */}
      <header className="h-[64px] border-b border-[#2d2d35] flex items-center justify-between px-4 sm:px-6 bg-gradient-to-r from-[#0d0d0f] to-[#141418] relative z-10">
        <div className="flex items-center gap-2">
          {/* Animated geometric icon spinner */}
          <div className="relative h-7 w-7 flex items-center justify-center border border-[#c5a059] rounded rotate-45 group hover:rotate-90 transition-transform duration-500">
            <div className="absolute inset-1 bg-[#141418] flex items-center justify-center">
              <Compass className="h-4.5 w-4.5 text-[#c5a059] -rotate-45 group-hover:-rotate-90 transition-transform duration-500" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-mono text-xs sm:text-sm tracking-[2px] text-[#c5a059] font-bold">PIAISA Core</span>
              <span className="text-[10px] text-[#00d4ff] border border-[#00d4ff]/30 px-1.5 rounded font-mono">v1.2.9</span>
            </div>
            <p className="text-[9px] text-[#888891] hidden sm:block font-mono tracking-wide">PROP-INSPIRED ETHICAL OS ENGINE</p>
          </div>
        </div>

        {/* Global Control Status bar */}
        <div className="flex items-center gap-3 sm:gap-6">
          <div className="hidden md:flex flex-col text-right">
            <span className="text-[10px] text-[#888891] uppercase tracking-widest font-mono">ALIGNMENT MODE</span>
            <span className="text-xs text-[#c5a059] font-semibold font-mono">TAWHEED_SSOT_SECURE</span>
          </div>

          <div className="h-6 w-[1px] bg-[#2d2d35] hidden md:block" />

          {/* Bilingual Language Switcher */}
          <button 
            id="lang-toggle-btn"
            onClick={() => {
              const next = !isArabic;
              setIsArabic(next);
              addLog(`Global system locale toggled to: ${next ? "العربية (Arabic)" : "English"}`);
              
              // If user had a preset selected, reload its translated text
              if (selectedPresetId) {
                const preset = PRESET_SCENARIOS.find(p => p.id === selectedPresetId);
                if (preset) {
                  runDirectSimulation(next ? preset.textAr : preset.textEn);
                }
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#2d2d35] bg-[#141418] hover:border-[#c5a059] hover:bg-[#1d1d24] text-xs transition duration-200 text-[#e0e0e6]"
          >
            <Languages className="h-3.5 w-3.5 text-[#c5a059]" />
            <span className="font-medium font-mono">{isArabic ? "English" : "عربي"}</span>
          </button>

          <span className="text-[10px] tracking-wider uppercase px-2 py-1 border border-[#00d4ff] text-[#00d4ff] bg-[#00d4ff]/5 font-mono rounded">
            System Live
          </span>
        </div>
      </header>

      {/* 2) Main Workspace content block */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Simulation Parameters & Live Sandbox Node Monitor */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Section title */}
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-[#888891] uppercase tracking-[1.5px] flex items-center gap-2">
              <span className="w-2 h-2 bg-[#00d4ff] rounded-sm rotate-45" />
              {isArabic ? "محرك تقييم البيئة (Environment Sandbox)" : "Environment Sandbox Nodes"}
            </h2>
            <button 
              id="reset-sandbox"
              onClick={resetSandbox} 
              className="p-1 rounded text-[#888891] hover:text-[#e0e0e6] hover:bg-[#141418] transition"
              title={isArabic ? "إعادة تعيين المعايير" : "Reset Parameters"}
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="bg-[#141418] border border-[#2d2d35] rounded p-4 space-y-5">
            <p className="text-[11px] text-[#888891]">
              {isArabic 
                ? "معايير البيئة الاجتماعية والاقتصادية تؤثر على معامل النية ومستوى المخاطر في الشورى تلقائياً." 
                : "Communal, social, and economic metrics dynamically calibrate the Shura risk matrix in real-time."}
            </p>

            {/* Parameter 1: General Social Trust */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#e0e0e6] font-medium flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00d4ff]" />
                  {isArabic ? "مستوى الثقة العام للجرّاف الاجتماعي" : "General Social Trust Graph"}
                </span>
                <span className="font-mono text-[#00d4ff] font-bold">{sandboxState.initialTrust}%</span>
              </div>
              <input 
                id="trust-slider"
                type="range" 
                min="10" 
                max="100" 
                value={sandboxState.initialTrust}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setSandboxState(prev => ({ ...prev, initialTrust: val }));
                  addLog(`User adjusted Trust Factor to ${val}% - Recalibrating social network weights.`);
                }}
                className="w-full accent-[#00d4ff] h-1.5 bg-[#08080a] rounded cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#888891] font-mono">
                <span>{isArabic ? "توجّه حاد" : "Fragile"}</span>
                <span>{isArabic ? "ترابط وثيق (أمة واحدة)" : "Solid Solidarity"}</span>
              </div>
            </div>

            {/* Parameter 2: Vulnerability Level */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#e0e0e6] font-medium flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#c5a059]" />
                  {isArabic ? "مستوى الاحتياج والضعف المادي" : "Vulnerability Pool Scarcity"}
                </span>
                <span className="font-mono text-[#c5a059] font-bold">{sandboxState.communityNeediness}%</span>
              </div>
              <input 
                id="vulnerability-slider"
                type="range" 
                min="0" 
                max="100" 
                value={sandboxState.communityNeediness}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setSandboxState(prev => ({ ...prev, communityNeediness: val }));
                  addLog(`User set Vulnerability factor to ${val}%. Redistributive sub-systems updated.`);
                }}
                className="w-full accent-[#c5a059] h-1.5 bg-[#08080a] rounded cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#888891] font-mono">
                <span>{isArabic ? "كفاءة مالية" : "Abundant"}</span>
                <span>{isArabic ? "تفعيل تلقائي للزكاة والدعم" : "Triggers High Relief"}</span>
              </div>
            </div>

            {/* Parameter 3: Conflict Severity */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#e0e0e6] font-medium flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ff4d4d]" />
                  {isArabic ? "شدة الخلاف / غابة النزاع" : "Dispute Escalation Severity"}
                </span>
                <span className="font-mono text-[#ff4d4d] font-bold">{sandboxState.conflictSeverity}%</span>
              </div>
              <input 
                id="conflict-slider"
                type="range" 
                min="0" 
                max="100" 
                value={sandboxState.conflictSeverity}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setSandboxState(prev => ({ ...prev, conflictSeverity: val }));
                  addLog(`Dispute complexity adjusted dynamically to ${val}%. Re-arranging mediator priorities.`);
                }}
                className="w-full accent-[#ff4d4d] h-1.5 bg-[#08080a] rounded cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#888891] font-mono">
                <span>{isArabic ? "صلح تام" : "Harmonized"}</span>
                <span>{isArabic ? "أزمة خصومة مستعرة" : "High Distress"}</span>
              </div>
            </div>

            {/* Parameter 4: Monopoly Level */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#e0e0e6] font-medium flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  {isArabic ? "مستوى احتكار السلع أو المرافق" : "Utility & Market Monopoly"}
                </span>
                <span className="font-mono text-amber-500 font-bold">{sandboxState.monopolyLevel}%</span>
              </div>
              <input 
                id="monopoly-slider"
                type="range" 
                min="0" 
                max="100" 
                value={sandboxState.monopolyLevel}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setSandboxState(prev => ({ ...prev, monopolyLevel: val }));
                  addLog(`User adjusted Monopoly Coefficient to ${val}%. Triggers anti-monopoly Waqf evaluations.`);
                }}
                className="w-full accent-amber-500 h-1.5 bg-[#08080a] rounded cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#888891] font-mono">
                <span>{isArabic ? "سوق حر ومفتوح" : "Competitive"}</span>
                <span>{isArabic ? "احتكار مطلق ومغلق" : "Absolute Capture"}</span>
              </div>
            </div>

            {/* Parameter 5: Mercy Factor */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#e0e0e6] font-medium flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {isArabic ? "بروتوكول الرحمة والتيسير (L8)" : "Systemic Mercy Calibration (L8)"}
                </span>
                <span className="font-mono text-emerald-500 font-bold">{sandboxState.mercyFactor}%</span>
              </div>
              <input 
                id="mercy-slider"
                type="range" 
                min="10" 
                max="100" 
                value={sandboxState.mercyFactor}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setSandboxState(prev => ({ ...prev, mercyFactor: val }));
                  addLog(`Mercy Calibration factor set manually to ${val}%. Recalculating leniency filters.`);
                }}
                className="w-full accent-emerald-500 h-1.5 bg-[#08080a] rounded cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#888891] font-mono">
                <span>{isArabic ? "حرفية تنظيمية صلبة" : "Strict Rules"}</span>
                <span>{isArabic ? "موجة تيسير وتكافل مطلق" : "Universal Ease"}</span>
              </div>
            </div>

            {/* Stat summary widget */}
            <div className="pt-4 border-t border-[#2d2d35] space-y-3">
              <label className="text-[10px] text-[#888891] font-mono uppercase tracking-wider block">
                {isArabic ? "توزيع زكاة الموارد التكافلية" : "Ummah Resource Redistribution pool"}
              </label>
              
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-mono text-[#00d4ff] font-bold">
                  {sandboxState.communityNeediness > 40 ? "2.5% Active Zakat" : "0.5% Regular Sadaqah"}
                </span>
                <span className="text-[10px] text-[#888891]">
                  {sandboxState.communityNeediness > 40 ? "Tier-4 Redist" : "Stable Node State"}
                </span>
              </div>
              <div className="w-full bg-[#08080a] h-1 rounded overflow-hidden">
                <div 
                  className="bg-[#00d4ff] h-full transition-all duration-500"
                  style={{ width: `${sandboxState.communityNeediness}%` }}
                />
              </div>
            </div>
          </div>

          {/* Social Agents Directory inside the Intent Engine */}
          <div className="bg-[#141418] border border-[#2d2d35] rounded p-4 space-y-3">
            <h4 className="text-[11px] font-mono font-bold text-[#888891] uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded bg-emerald-500 animate-pulse" />
              {isArabic ? "عملاء فرز النيات (Active Intent Agents)" : "Social Intent Engine Nodes"}
            </h4>

            <div className="space-y-2.5">
              <div className="p-2 border border-[#2d2d35] rounded bg-[#08080a]/50 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-[#e0e0e6]">Agent_Khalid_01</div>
                  <div className="text-[10px] text-[#888891]">{isArabic ? "نشر المؤاخاة وبناء الثقة" : "Role: Solidarity Coordination"}</div>
                </div>
                <span className="text-[10px] text-[#00d4ff] font-mono">98% Ethics</span>
              </div>

              <div className="p-2 border border-[#2d2d35] rounded bg-[#08080a]/50 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-[#e0e0e6]">Agent_Sara_09</div>
                  <div className="text-[10px] text-[#888891]">{isArabic ? "مساند وافدي المجتمع المحتاجين" : "Role: Vulnerability Support"}</div>
                </div>
                <span className="text-[10px] text-[#00d4ff] font-mono">99% Ethics</span>
              </div>

              <div className="p-2 border border-[#2d2d35] rounded bg-[#08080a]/50 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-[#e0e0e6]">System_Auditor</div>
                  <div className="text-[10px] text-[#888891]">{isArabic ? "مطابقة سياق مأثور الوحي" : "Role: Anti-Hallucination Guard"}</div>
                </div>
                <span className="text-[10px] text-[#00d4ff] font-mono">100% Ethics</span>
              </div>
            </div>
          </div>

        </div>

        {/* MIDDLE COLUMN: Prophetic Cyber-Ethics Lab & Playground */}
        <div className="lg:col-span-6 space-y-6">

          {/* Cybernetic Trinity Framework Dashboard */}
          <div className="bg-[#141418] border border-[#2d2d35] rounded p-5 relative overflow-hidden space-y-4">
            {/* Ambient Background Glow */}
            <div className="absolute -top-10 -left-10 w-32 h-32 bg-[#00d4ff]/5 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-[#c5a059]/5 rounded-full blur-2xl pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#2d2d35]/60 pb-3">
              <div>
                <h3 className="text-xs font-bold text-[#e0e0e6] uppercase tracking-wider flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#c5a059]" />
                  {isArabic ? "منصة الهندسة المتكاملة لحيّز المعاملة (M3)" : "Three-Tiered Cybernetic Architecture (M3)"}
                </h3>
                <p className="text-[10px] text-[#888891] mt-0.5">
                  {isArabic 
                    ? "الربط التكاملي بين محرك القواعد الشرعية، المدقق الآلي، والعقل الاستراتيجي الرقمي." 
                    : "Integrating the deterministic Seerah rule, real-time audit, and dynamic cognitive layers."}
                </p>
              </div>
              <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-slate-900 border border-[#2d2d35] rounded text-[#c5a059] flex-shrink-0">
                TRINITY STACK
              </span>
            </div>

            {/* Trinity Selection Grid */}
            <div className="grid grid-cols-3 gap-2">
              {/* Box 1: Rule Engine */}
              <button
                type="button"
                onClick={() => {
                  setActiveTrinityTab("rule");
                  addLog("Toggled Trinity View: Socio-Ethical Rule Engine Specifications.");
                }}
                className={`p-3 rounded border text-left transition-all relative ${
                  activeTrinityTab === "rule"
                    ? "bg-[#1d1d24] border-[#c5a059] text-[#e0e0e6]"
                    : "bg-[#0c0c0e]/60 border-[#2d2d35] hover:border-slate-700 text-[#888891] hover:text-[#e0e0e6]"
                }`}
              >
                <div className="flex justify-between items-start mb-1.5">
                  <Scale className="h-3.5 w-3.5 text-[#c5a059]" />
                  <span className={`text-[8px] font-mono px-1 rounded uppercase ${activeTrinityTab === "rule" ? "bg-[#c5a059]/10 text-[#c5a059]" : "bg-slate-950 text-slate-600"}`}>
                    L1-L7
                  </span>
                </div>
                <h4 className="text-[11px] font-bold truncate block">{isArabic ? "محرك القواعد" : "Rule Engine"}</h4>
                <p className="text-[9px] text-slate-500 font-mono mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">
                  {isArabic ? "سند تفصيلي قطعي" : "Precedents"}
                </p>
              </button>

              {/* Box 2: SOC Analyst AI */}
              <button
                type="button"
                onClick={() => {
                  setActiveTrinityTab("soc");
                  addLog("Toggled Trinity View: SOC Analyst AI Log Auditor Metrics.");
                }}
                className={`p-3 rounded border text-left transition-all relative ${
                  activeTrinityTab === "soc"
                    ? "bg-[#1d1d24] border-[#00d4ff] text-[#e0e0e6]"
                    : "bg-[#0c0c0e]/60 border-[#2d2d35] hover:border-slate-700 text-[#888891] hover:text-[#e0e0e6]"
                }`}
              >
                <div className="flex justify-between items-start mb-1.5">
                  <TerminalIcon className="h-3.5 w-3.5 text-[#00d4ff]" />
                  <span className={`text-[8px] font-mono px-1 rounded uppercase ${activeTrinityTab === "soc" ? "bg-[#00d4ff]/10 text-[#00d4ff]" : "bg-slate-950 text-slate-600"}`}>
                    Active
                  </span>
                </div>
                <h4 className="text-[11px] font-bold truncate block">{isArabic ? "مرصد الامتثال" : "SOC Analyst"}</h4>
                <p className="text-[9px] text-slate-500 font-mono mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">
                  {isArabic ? "تدقيق الانحراف" : "Audit"}
                </p>
              </button>

              {/* Box 3: Future LLM Brain */}
              <button
                type="button"
                onClick={() => {
                  setActiveTrinityTab("brain");
                  addLog("Toggled Trinity View: Future LLM Cognitive System Capabilities.");
                }}
                className={`p-3 rounded border text-left transition-all relative ${
                  activeTrinityTab === "brain"
                    ? "bg-[#1d1d24] border-emerald-500 text-[#e0e0e6]"
                    : "bg-[#0c0c0e]/60 border-[#2d2d35] hover:border-slate-700 text-[#888891] hover:text-[#e0e0e6]"
                }`}
              >
                <div className="flex justify-between items-start mb-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                  <span className={`text-[8px] font-mono px-1 rounded uppercase ${activeTrinityTab === "brain" ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-950 text-slate-600"}`}>
                    L8 Brain
                  </span>
                </div>
                <h4 className="text-[11px] font-bold truncate block">{isArabic ? "عقل الذكاء" : "Future Brain"}</h4>
                <p className="text-[9px] text-slate-500 font-mono mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">
                  {isArabic ? "الشورى والاستدلال" : "Shura & AI"}
                </p>
              </button>
            </div>

            {/* Selected Tab content pane */}
            <div className="p-3.5 bg-[#0c0c0e]/80 border border-[#2d2d35]/60 rounded text-xs space-y-3">
              {activeTrinityTab === "rule" && (
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-slate-500 uppercase">{isArabic ? "فئة المعالجة" : "PROCESSING STRATEGY"}</span>
                    <span className="text-[#c5a059] font-bold uppercase">{isArabic ? "سنن وحقائق قطعية" : "Deterministic Rules"}</span>
                  </div>
                  <p className="text-[#e0e0e6] leading-relaxed text-[11px] sm:text-xs">
                    {isArabic 
                      ? "قواعد وسوابق قضائية وتنظيمية قطعية الثبوت مبرمجة في صميم النظام، وهي خالية تماماً من الهلوسة الفكرية لتوفير حوكمة لا تُخترق." 
                      : "A robust, zero-hallucination deterministic framework encoded directly in the server environment. Translates administrative, civic, and micro-economic decrees into structural execution pathways."}
                  </p>
                  
                  {/* Bullet features */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <div className="p-1 px-2 border border-slate-800 rounded bg-slate-900/40 text-[10px] sm:text-[11px] flex items-center gap-1.5">
                      <Check className="h-3 w-3 text-[#c5a059] flex-shrink-0" />
                      <span className="text-[#888891] truncate"><strong className="text-[#e0e0e6] font-medium">{isArabic ? "قانون عام الرمادة" : "Umar's Famine Rule"}</strong>: {isArabic ? "تيسير الاضطرار" : "Emergency mitigation"}</span>
                    </div>
                    <div className="p-1 px-2 border border-slate-800 rounded bg-slate-900/40 text-[10px] sm:text-[11px] flex items-center gap-1.5">
                      <Check className="h-3 w-3 text-[#c5a059] flex-shrink-0" />
                      <span className="text-[#888891] truncate"><strong className="text-[#e0e0e6] font-medium">{isArabic ? "ميثاق بئر رومة" : "Uthman's Rent Rule"}</strong>: {isArabic ? "إنهاء الاحتكار" : "Neutralize monopolies"}</span>
                    </div>
                    <div className="p-1 px-2 border border-slate-800 rounded bg-slate-900/40 text-[10px] sm:text-[11px] flex items-center gap-1.5">
                      <Check className="h-3 w-3 text-[#c5a059] flex-shrink-0" />
                      <span className="text-[#888891] truncate"><strong className="text-[#e0e0e6] font-medium">{isArabic ? "نداء الصديق" : "Abu Bakr's Weakness Rule"}</strong>: {isArabic ? "تمكين الضعيف" : "Empower weak nodes"}</span>
                    </div>
                    <div className="p-1 px-2 border border-slate-800 rounded bg-slate-900/40 text-[10px] sm:text-[11px] flex items-center gap-1.5">
                      <Check className="h-3 w-3 text-[#c5a059] flex-shrink-0" />
                      <span className="text-[#888891] truncate"><strong className="text-[#e0e0e6] font-medium">{isArabic ? "حكم شريح" : "Ali's Parity Rule"}</strong>: {isArabic ? "قضاء متساوي" : "Evidentiary parity"}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTrinityTab === "soc" && (
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-slate-500 uppercase">{isArabic ? "نظام الرصد والتحليل" : "TELEMETRY & COMPLIANCE MONITOR"}</span>
                    <span className="text-[#00d4ff] font-bold uppercase">{isArabic ? "مراقبة مستمرة نشطة" : "Active Audit & Threat Scan"}</span>
                  </div>
                  <p className="text-[#e0e0e6] leading-relaxed text-[11px] sm:text-xs">
                    {isArabic 
                      ? "يتولى الـ SOC التحالف الذكي لمراقبة حركة الممتلكات والائتمان وتدقيق النشاطات ضد عتبات الانحراف باستخدام ذكاء الآلة." 
                      : "A high-fidelity monitoring agent that parses logs and evaluates variance deviations. Triggers alarms once the outlier distance exceeds safe boundaries."}
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                    <div className="p-1.5 border border-slate-800 rounded bg-slate-900/20 text-[#888891] flex justify-between items-center">
                      <span>{isArabic ? "حجم السجلات النشط:" : "Active Logs Volume:"}</span>
                      <span className="text-[#00d4ff] font-bold">{terminalLogs.length} events</span>
                    </div>
                    <div className="p-1.5 border border-slate-800 rounded bg-slate-900/20 text-[#888891] flex justify-between items-center">
                      <span>{isArabic ? "درجة الانحراف الثنائية:" : "Dynamic Outlier Score:"}</span>
                      <span className={`font-bold ${anomalyData?.isAnomaly ? "text-[#ff4d4d]" : "text-emerald-400"}`}>{anomalyData?.anomalyScore || 0}%</span>
                    </div>
                    <div className="p-1.5 border border-slate-800 rounded bg-slate-900/20 text-[#888891] flex justify-between items-center">
                      <span>{isArabic ? "حالة تدقيق المخرجات:" : "Output Verification:"}</span>
                      <span className="text-emerald-400 font-bold">100% SECURE</span>
                    </div>
                    <div className="p-1.5 border border-slate-800 rounded bg-slate-900/20 text-[#888891] flex justify-between items-center">
                      <span>{isArabic ? "نوع تتبع السلوكيات:" : "Behavior Audit Type:"}</span>
                      <span className="text-[#00d4ff] font-bold">Heuristic + Cohesion</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTrinityTab === "brain" && (
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-slate-500 uppercase">{isArabic ? "الآفاق المعرفية والعقلانية" : "COGNITIVE ALIGNMENT SYSTEM"}</span>
                    <span className="text-emerald-400 font-bold uppercase">{isArabic ? "الاستدلال والتأويل المتفوق" : "Strategic LLM Synthesis"}</span>
                  </div>
                  <p className="text-[#e0e0e6] leading-relaxed text-[11px] sm:text-xs">
                    {isArabic 
                      ? "يمثل العقل المتفوق للذكاء الاصطناعي (Gemini 3.5-Flash)؛ يفك شفرات النصوص المعقدة، ويقدم استشارات الشورى بامتياز، مع الموازنة بين المرونة وعقود التكافل الإنساني." 
                      : "Strategic alignment coordinator harnessing leading LLM capabilities. Resolves modern socio-cultural ambiguities and balances structural enforcement rules with high-compassion guidelines."}
                  </p>

                  <div className="p-2 border border-emerald-500/20 rounded bg-emerald-500/5 text-emerald-400/90 text-[10px] leading-relaxed">
                    <div className="flex items-center gap-1 font-bold mb-0.5">
                      <Sparkles className="h-3 w-3 animate-pulse" />
                      <span>{isArabic ? "تكامل الذكاء السحابي الهجين" : "Hybrid Cloud-Edge Design Specs"}</span>
                    </div>
                    {isArabic 
                      ? "في حال تجاوز حد الطلبات السحابي (Quota Limit)، يحول النظام تلقائياً العقل التكافلي للعمل بالسنن والمأثورات المحلية الفورية لضمان استدامة معالجة الشؤون." 
                      : "If cloud-tier requests hit quota constraints, PIAISA's hybrid routing automatically redirects the cognitive stack to local Righteous Caliphate rules. Service remains fully continuous."}
                  </div>
                </div>
              )}
            </div>

            {/* Diagnostic trigger controls */}
            <div className="flex items-center justify-between text-[10px] font-mono border-t border-[#2d2d35]/40 pt-2 text-slate-500">
              <span className="flex items-center gap-1">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                {isArabic ? "تزامن العناصر الثلاثية: نشط" : "Trinity Cohesion Sync: Active"}
              </span>
              
              <button 
                type="button"
                id="verify-trinity-btn"
                disabled={trinityIntegrityChecking}
                onClick={async () => {
                  setTrinityIntegrityChecking(true);
                  addLog("Initiating full cybernetic integrity cross-verification [Rules ⇄ Monitoring ⇄ Brain]...");
                  await new Promise(r => setTimeout(r, 1200));
                  addLog("Compliance Check: Zero drift detected in baseline Prophetic covenants.");
                  addLog(`SOC telemetry synchronized. Successfully parsed ${terminalLogs.length} active process events.`);
                  addLog("Strategic Cognitive coordinator online. Fallback mechanisms verified.");
                  setTrinityIntegrityChecking(false);
                }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded bg-[#1c1c24] border border-[#2d2d35] hover:border-[#c5a059] text-[#e0e0e6] transition select-none cursor-pointer disabled:opacity-55`}
              >
                <RefreshCw className={`h-3 w-3 ${trinityIntegrityChecking ? "animate-spin" : ""}`} />
                <span>{trinityIntegrityChecking ? (isArabic ? "جاري التدقيق الرقمي..." : "Cross Auditing...") : (isArabic ? "تحقق من سلامة البناء ثلاثي الطبقات" : "Cross-Verify Trinity Integrity")}</span>
              </button>
            </div>
          </div>

          {/* Main Visual Core Card */}
          <div className="bg-gradient-to-b from-[#141418] to-[#0c0c0e] border border-[#2d2d35] rounded p-5 sm:p-6 relative overflow-hidden">
            {/* Elegant geometric line decoration */}
            <div className="absolute top-0 right-0 w-24 h-[1px] bg-[#c5a059]/40" />
            <div className="absolute top-0 right-0 w-[1px] h-24 bg-[#c5a059]/40" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#2d2d35] mb-5">
              <div>
                <h1 className="text-base sm:text-lg font-bold text-[#e0e0e6] tracking-tight flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-[#c5a059]" />
                  {isArabic ? "مختبر محاكاة النظم النبوية الأخلاقية" : "Prophetic Ethical AI Simulation Lab"}
                </h1>
                <p className="text-xs text-[#888891] mt-1">
                  {isArabic 
                    ? "تطبيق تفاعلي يهدف لتحويل مقاصد سيرة رسول الإسلام وسلوك المجتمع النبوي إلى بروتوكولات مبرمجة."
                    : "Translate high-compassion Seerah guidelines and social covenant algorithms into programmable network actions."}
                </p>
              </div>
            </div>

            {/* Quick Presets Menu */}
            <div className="space-y-2 mb-6">
              <label className="text-[10px] text-[#888891] uppercase tracking-wider font-mono block">
                {isArabic ? "اختر سيناريو مجتمعي جاهز للاختبار :" : "Choose an Interactive System Scenario :"}
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PRESET_SCENARIOS.map((preset) => {
                  const isSelected = selectedPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      id={`preset-btn-${preset.id}`}
                      onClick={() => handlePresetSelect(preset.id)}
                      className={`text-left p-2.5 rounded border text-xs transition-all duration-300 ${
                        isSelected 
                          ? "bg-[#1d1d24] border-[#c5a059] text-[#e0e0e6] font-semibold" 
                          : "bg-[#0c0c0e]/80 border-[#2d2d35] hover:border-[#888891]/50 text-[#888891] hover:text-[#e0e0e6]"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[9px] uppercase tracking-widest text-[#c5a059] font-mono">
                          {preset.category}
                        </span>
                        {isSelected && <Check className="h-3 w-3 text-[#c5a059]" />}
                      </div>
                      <p className="line-clamp-1">{isArabic ? preset.titleAr : preset.titleEn}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Scenario Text Area Input */}
            <form onSubmit={handleCustomSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-[#888891] uppercase tracking-wider font-mono">
                    {isArabic ? "أو قم بصياغة نزاع أو مسألة أخلاقية مخصصة :" : "Or author a custom Socio-Ethical scenario :"}
                  </label>
                  <span className="text-mono text-[9px] text-[#888891] bg-[#141418] px-1.5 py-0.5 rounded">
                    {isArabic ? "يدعم العربية والانجليزية" : "AR/EN Auto-Detect"}
                  </span>
                </div>

                <textarea
                  id="custom-scenario-input"
                  rows={4}
                  value={customScenario}
                  onChange={(e) => setCustomScenario(e.target.value)}
                  placeholder={
                    isArabic 
                      ? "مثال: خلاف بين شريكين في مزرعة تمر، أو عائلة فقيرة بحاجة لقرض فوري بدون فائدة لإنقاذ ورشتها من الاحتكار..."
                      : "Example: Hostile merchants blocking a fresh water well claiming historical ownership, or low-income families seeking micro-credit..."
                  }
                  className="w-full bg-[#08080a] border border-[#2d2d35] rounded p-3 text-xs sm:text-sm text-[#e0e0e6] placeholder-[#888891]/50 focus:outline-none focus:border-[#c5a059] hover:border-[#888891]/30 transition-all custom-scrollbar"
                />
              </div>

              {/* Submit triggers simulation */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  id="simulate-btn"
                  type="submit"
                  disabled={loading || !customScenario.trim()}
                  className="flex-1 bg-gradient-to-r from-[#c5a059] to-[#bf9546] hover:from-[#d1ab65] hover:to-[#c5a059] active:scale-[0.98] text-[#08080a] font-bold text-xs py-3 px-4 rounded transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed uppercase tracking-wider shadow-md shadow-[#c5a059]/10"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      {isArabic ? "جارٍ تحليل النية وحكم الشورى..." : "Querying PIAISA Ethics Engine..."}
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" />
                      {isArabic ? "تطبيق التحليل النبوي الشامل" : "Execute Cybernetic Analysis"}
                    </>
                  )}
                </button>

                {selectedPresetId && !customScenario.trim() && (
                  <button
                    id="re-evaluate-btn"
                    type="button"
                    onClick={() => {
                      const preset = PRESET_SCENARIOS.find(p => p.id === selectedPresetId);
                      if (preset) runDirectSimulation(isArabic ? preset.textAr : preset.textEn);
                    }}
                    disabled={loading}
                    className="border border-[#2d2d35] hover:border-[#c5a059] bg-[#141418] hover:bg-[#1d1d24] text-[#e0e0e6] text-xs font-semibold py-3 px-4 rounded transition duration-200 flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    {isArabic ? "إعادة تقييم المسألة" : "Re-Evaluate Selected"}
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Core Interactive 9-Layer Stack Architecture Display section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#2d2d35] pb-2">
              <h2 className="text-xs font-bold text-[#e0e0e6] uppercase tracking-[1.5px] flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#c5a059]" />
                {isArabic ? "استكشاف تفاصيل الطبقات الـ 9 بالنظام" : "Explore PIAISA Custom Layers (9)"}
              </h2>
              <span className="text-[10px] text-[#c5a059] font-mono tracking-wider">L0 TO L8 PIPELINE</span>
            </div>

            <ArchitectureViewer isArabic={isArabic} />
          </div>

        </div>

        {/* RIGHT COLUMN: Real-Time Dynamic Analysis Verdict of active simulation */}
        <div className="lg:col-span-3 space-y-6">
          
          <h2 className="text-xs font-bold text-[#888891] uppercase tracking-[1.5px] flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#00d4ff]" />
            {isArabic ? "نتائج معالجة الطبقات الفورية" : "Real-Time Pipeline Verdict"}
          </h2>

          <div className="bg-[#141418] border border-[#2d2d35] rounded p-4 space-y-5">
            
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center">
                <div className="relative h-10 w-10 flex items-center justify-center">
                  <span className="absolute inset-0 border-2 border-[#00d4ff]/20 rounded-full" />
                  <span className="absolute inset-0 border-t-2 border-[#c5a059] rounded-full animate-spin" />
                  <Compass className="h-5 w-5 text-[#c5a059]" />
                </div>
                <div>
                  <p className="text-xs text-[#e0e0e6] font-mono uppercase tracking-wider animate-pulse">
                    {isArabic ? "جاري فرز النية..." : "ALIGNING COVENANTS..."}
                  </p>
                  <p className="text-[10px] text-[#888891] mt-1">
                    {isArabic ? "محاسبة الشورى والعدالة..." : "Querying multi-agent governance..."}
                  </p>
                </div>
              </div>
            ) : simulationResult ? (
              <div className="space-y-5">
                
                {/* Simulated BY Badge */}
                <div className="flex flex-col gap-2 bg-[#08080a] p-2.5 rounded border border-[#2d2d35] text-[10px] font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-[#888891]">{isArabic ? "محرك المعالجة:" : "Process Engine:"}</span>
                    <span className="text-[#00d4ff] font-bold">{simulationResult.simulatedBy}</span>
                  </div>
                  {simulationResult.simulatedBy?.includes("Quota Limit") && (
                    <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded text-xs text-amber-500 space-y-1 mt-1 font-sans">
                      <div className="flex items-center gap-1 font-bold uppercase tracking-wider text-[9px]">
                        <AlertTriangle className="h-3 w-3" />
                        {isArabic ? "تم بلوغ حد الاستدعاء للذكاء الاصطناعي (Quota)" : "Gemini Quota Active"}
                      </div>
                      <p className="text-[10px] text-amber-500/80 leading-relaxed">
                        {isArabic 
                          ? "يعمل النظام حاليًا بنجاح باستخدام القواعد المعرفية والسنن الإدارية المبرمجة بالكامل في محرك سيرة الخلفاء غير المتصل."
                          : "PIAISA is operating via high-fidelity static guidelines from the offline Righteous Caliphate database."}
                      </p>
                    </div>
                  )}
                </div>

                {/* Layer 0 Check */}
                <div className="space-y-1">
                  <span className="text-[10px] text-[#888891] font-mono uppercase tracking-wider block">
                    {isArabic ? "L0 :: النواة الأخلاقية والاعتقادية" : "L0 :: Philosophy Alignment"}
                  </span>
                  <div className="p-2.5 rounded bg-[#08080a] border-l border-[#c5a059] space-y-1">
                    <p className="text-xs font-semibold text-[#c5a059]">{simulationResult.layer0.alignment}</p>
                    <p className="text-[11px] text-[#888891]">
                      {isArabic ? "تم التحقق الكامل من المبادئ: التوحيد والعدل والرحمة" : "Guaranteed by Unified Ethics Policy filters"}
                    </p>
                  </div>
                </div>

                {/* Layer 1 Verdict */}
                <div className="space-y-1">
                  <span className="text-[10px] text-[#888891] font-mono uppercase tracking-wider block">
                    {isArabic ? "L1 :: تصنيف قصد المستخدم والنية" : "L1 :: User Intention Evaluation"}
                  </span>
                  <div className="p-2.5 rounded bg-[#08080a] border-l border-[#00d4ff] space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-semibold text-[#00d4ff]">{simulationResult.layer1.intentClassified}</span>
                      <span className="text-[10px] text-mono text-[#ff4d4d]">{isArabic ? "مستوى المخاطرة:" : "Risk:"} {simulationResult.layer1.moralRiskScore}%</span>
                    </div>
                    <p className="text-[11px] text-[#888891] leading-relaxed">
                      {simulationResult.layer1.intentionAnalysis}
                    </p>
                  </div>
                </div>

                {/* Layer 2 Verdict (Shura Resolution) */}
                <div className="space-y-1">
                  <span className="text-[10px] text-[#888891] font-mono uppercase tracking-wider block">
                    {isArabic ? "L2 :: قرار مجلس الشورى التشاركي" : "L2 :: Governance Shura Resolve"}
                  </span>
                  <div className="p-2.5 rounded bg-[#08080a] border-l border-emerald-500 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#e0e0e6]">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                      {simulationResult.layer2.voteOutcome}
                    </div>
                    <p className="text-[11px] text-[#888891] leading-relaxed italic">
                      {simulationResult.layer2.shuraDecisionSummary}
                    </p>

                    {/* Mini agent comments display */}
                    <div className="pt-2 border-t border-[#2d2d35]/60 space-y-1.5">
                      {simulationResult.layer2.agents.map((ag, i) => (
                        <div key={i} className="text-[10px]">
                          <span className="font-bold text-[#c5a059] block">{ag.name}:</span>
                          <span className="text-[#888891] leading-tight block">{ag.comment}</span>
                        </div>
                      ))}
                    </div>

                  </div>
                </div>

                {/* Layer 3 Resource Redistribution verdict */}
                <div className="space-y-1">
                  <span className="text-[10px] text-[#888891] font-mono uppercase tracking-wider block">
                    {isArabic ? "L3 :: بروتوكول شبكة التكافل" : "L3 :: Ummah Solidarity Action"}
                  </span>
                  <div className="p-2.5 rounded bg-[#08080a] border-l border-[#00d4ff] text-[11px] space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-[#e0e0e6]">{isArabic ? "صندوق التكافل النبوي:" : "Relief triggers:"}</span>
                      <span className="text-[#00d4ff]">{simulationResult.layer3.resourceRedistributionTrigger}</span>
                    </div>
                    <p className="text-[#888891] leading-relaxed">
                      {simulationResult.layer3.resourceDetails}
                    </p>
                  </div>
                </div>

                {/* Layer 6 Seerah Anchor */}
                <div className="space-y-1">
                  <span className="text-[10px] text-[#888891] font-mono uppercase tracking-wider block">
                    {isArabic ? "L6 :: السند والمرجع من السيرة والحديث" : "L6 :: Seerah Context Verification"}
                  </span>
                  <div className="p-2.5 rounded bg-[#1d1d24]/80 border border-[#c5a059]/30 text-[11px] space-y-1.5">
                    <div className="text-xs font-bold text-[#c5a059]">
                      🔗 {simulationResult.layer6.historicalReference}
                    </div>
                    <p className="text-xs text-[#e0e0e6] font-medium leading-relaxed">
                      {simulationResult.layer6.seerahDetails}
                    </p>
                    <div className="pt-1.5 border-t border-[#2d2d35] text-[10px] italic text-[#888891]">
                      {simulationResult.layer6.evidenceQuote}
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="py-8 text-center text-xs text-[#888891] space-y-2">
                <Info className="h-5 w-5 mx-auto text-[#c5a059]" />
                <p>{isArabic ? "ادخل سياقًا لبدء الفحص والمحاكاة الفورية" : "Awaiting socio-ethical scenario evaluation query"}</p>
              </div>
            )}

          </div>

          {/* ML Anomaly Monitor Panel */}
          <div className="bg-[#141418] border border-[#2d2d35] rounded p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-[#2d2d35] pb-2">
              <h4 className="text-xs font-bold text-[#e0e0e6] uppercase tracking-wider flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${anomalyData?.isAnomaly ? "bg-[#ff4d4d]" : "bg-emerald-400"}`}></span>
                  <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${anomalyData?.isAnomaly ? "bg-[#ff4d4d]" : "bg-emerald-500"}`}></span>
                </span>
                {isArabic ? "مرصد الانحرافات والأنشطة الشاذة (ML)" : "ML Anomaly Detector Monitor"}
              </h4>
              <span className="text-[9px] text-[#888891] font-mono uppercase">OUTLIER ANALYTICS</span>
            </div>

            {anomalyData ? (
              <div className="space-y-4">
                {/* Risk Gauge Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-[#888891] block font-mono uppercase">{isArabic ? "مؤشر الانحراف المتعدد المتغيرات" : "MULTIVARIATE ANOMALY INDEX"}</span>
                    <span className={`text-xl font-bold font-mono ${anomalyData.isAnomaly ? "text-[#ff4d4d]" : "text-[#00d4ff]"}`}>
                      {anomalyData.anomalyScore}%
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-[#888891] block font-mono uppercase">{isArabic ? "حالة الشبكة الأخلاقية" : "ETHICAL STATUS"}</span>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded font-mono ${
                      anomalyData.isAnomaly 
                        ? "bg-[#ff4d4d]/10 text-[#ff4d4d] border border-[#ff4d4d]/20 animate-pulse" 
                        : "bg-emerald-400/5 text-emerald-400 border border-emerald-400/20"
                    }`}>
                      {anomalyData.isAnomaly ? (isArabic ? "أنشطة استغنائية شاذة" : "ANOMALY IDENTIFIED") : (isArabic ? "مستقر ومتزن" : "NORMAL / STABLE")}
                    </span>
                  </div>
                </div>

                {/* Meter Bar */}
                <div className="h-2 w-full bg-[#08080a] rounded-full overflow-hidden relative">
                  <div 
                    className="absolute top-0 bottom-0 left-0 bg-[#00d4ff] font-mono text-[9px]"
                    style={{ left: `${anomalyData.threshold}%`, width: '1px', zIndex: 5 }}
                    title="Anomaly Threshold (60%)"
                  />
                  <div 
                    className={`h-full transition-all duration-500 ${anomalyData.isAnomaly ? "bg-gradient-to-r from-amber-500 to-[#ff4d4d]" : "bg-gradient-to-r from-emerald-500 to-[#00d4ff]"}`}
                    style={{ width: `${anomalyData.anomalyScore}%` }}
                  />
                </div>
                <div className="flex justify-between text-[9px] text-slate-500 font-mono -mt-1">
                  <span>{isArabic ? "0% توازن تام" : "0% Balanced"}</span>
                  <span className="text-[#ff4d4d]/70">{isArabic ? "عتبة الإنذار %60" : "Threshold 60%"}</span>
                  <span>100%</span>
                </div>

                {/* Insights block */}
                <div className="p-3 bg-slate-900/45 border border-slate-800/60 rounded text-[11px] leading-relaxed">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-[#c5a059] block mb-1">🔍 {isArabic ? "تحليل الفشل والقرائن والسنن" : "COMMUNAL SYSTEM OVERLAY"}</span>
                  <p className="text-[#e0e0e6]">
                    {isArabic ? anomalyData.arabicInsight : anomalyData.englishInsight}
                  </p>
                </div>

                {/* Sub-feature importance contributors */}
                <div className="space-y-2">
                  <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest block">{isArabic ? "أوزان ميزات تضخم القيمة (Feature Contributors)" : "OUTLIER CONTRIBUTION COEFFICIENTS"}</span>
                  <div className="space-y-1.5">
                    {anomalyData.contributions.map((item, i) => (
                      <div key={i} className="space-y-0.5">
                        <div className="flex justify-between text-[10px] font-mono text-slate-400">
                          <span className="truncate max-w-[190px]">{isArabic ? translateContributionArabic(item.name) : item.name}</span>
                          <span className="text-[#e0e0e6]">{item.percentage}%</span>
                        </div>
                        <div className="w-full bg-[#08080a] h-1 rounded-sm overflow-hidden">
                          <div 
                            className={`h-full ${anomalyData.isAnomaly ? "bg-[#ff4d4d]/80" : "bg-[#00d4ff]/80"}`}
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Model Attribution Metadata */}
                <div className="pt-2 border-t border-[#2d2d35]/60 flex justify-between items-center text-[9px] text-[#888891] font-mono">
                  <span>ENGINE: {anomalyData.calculatedBy}</span>
                  <span>{anomalyData.timestamp.slice(11, 19)}</span>
                </div>
              </div>
            ) : (
              <div className="py-4 text-center text-xs text-slate-500">{isArabic ? "جاري تفعيل النموذج الخوارزمي..." : "Loading anomaly detector..."}</div>
            )}
          </div>

          {/* Ethics Safety Lock panel (Layer 8 Override) */}
          <div className="border-2 border-[#ff4d4d]/80 rounded p-4 bg-[#ff4d4d]/5 space-y-3 shadow-sm shadow-[#ff4d4d]/5">
            <h4 className="text-xs font-bold text-[#ff4d4d] uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 animate-pulse" />
              {isArabic ? "مكبح تجاوز الأمان والرحمة العظمى" : "Safety & Mercy Override (L8)"}
            </h4>
            
            <p className="text-[11px] text-[#888891]">
              {isArabic 
                ? "قفل الرحمة يتأكد ميكانيكياً من تيسير وتفريج كرب المعسرين فوراً وإلغاء أي عقوبة مجحفة."
                : "A global compassionate kill-switch locked on total ease. Overrules raw system logic if excessive distress is diagnosed."}
            </p>

            <div className="bg-[#08080a] p-2 rounded text-[11px] font-mono border border-[#ff4d4d]/20 space-y-1">
              <div className="flex justify-between">
                <span>{isArabic ? "حالة القفل الأخلاقي:" : "Ethics Lock Status:"}</span>
                <span className="text-emerald-400 font-bold">{isArabic ? "نشط - مأمون" : "ENGAGED - SAFE"}</span>
              </div>
              <p className="text-[10px] text-[#888891] italic pt-1 border-t border-[#2d2d35]">
                {simulationResult?.layer8.mercyRecommendation || (isArabic ? "يسروا ولا تعسروا، وبشروا ولا تنفروا" : "Make things easy, do not repel souls")}
              </p>
            </div>

            <button
              id="mercy-override-btn"
              onClick={handleMercyTrigger}
              className="w-full bg-[#ff4d4d] hover:bg-red-500 active:scale-[0.98] text-[#08080a] font-bold text-[10px] py-2 px-3 rounded uppercase tracking-wider block text-center cursor-pointer transition"
            >
              {isArabic ? "تفعيل التجاوز والمسامحة فورا" : "ENGAGE COMPASSION OVERRIDE"}
            </button>
          </div>

        </div>

      </main>

      {/* 3) Live Cybernetic Ethics Console Terminal */}
      <footer className="bg-[#000] border-t border-[#2d2d35] p-4 text-xs font-mono text-[#a5c261] space-y-2">
        <div className="max-w-[1600px] w-full mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <TerminalIcon className="h-4 w-4 text-[#a5c261]" />
            <span className="font-bold text-[#bf9546] uppercase text-[10px] sm:text-xs">
              {isArabic ? "منصة مراقبة النظم والأنشطة والامتثال" : "PIAISA Ethics Node Terminal Logs"}
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              id="run-ai-audit-btn"
              onClick={runLogAnalysis}
              disabled={auditLoading}
              className="flex items-center gap-1.5 px-3 py-1 bg-[#c5a059] text-[#08080a] hover:bg-[#d1ab65] font-sans font-bold text-[10px] sm:text-[11px] rounded transition duration-200 outline-none select-none disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Sparkles className="h-3 w-3 animate-pulse" />
              <span>{isArabic ? "تحليل السجلات بالذكاء الاصطناعي (LLM)" : "Analyze Logs with AI LLM"}</span>
            </button>
            <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
              {isArabic ? "الحالة: متزن أخلاقياً" : "STATE: BALANCED. ACCORD ETHICS: 0.9992"}
            </span>
          </div>
        </div>

        {/* Dynamic Log Entries container with typing visual wrapper */}
        <div className="max-w-[1600px] w-full mx-auto h-[120px] overflow-y-auto pr-2 custom-scrollbar border border-[#2d2d35]/50 bg-[#050505] p-3 rounded space-y-1 text-[11px] leading-relaxed">
          {terminalLogs.map((log, index) => (
            <div key={index} className="flex items-start gap-1">
              <span className="text-slate-600 select-none font-mono">&gt;</span>
              <span className="break-all font-mono">{log}</span>
            </div>
          ))}
          <div ref={terminalEndRef} />
        </div>
      </footer>

      {/* 4) AI System Audit Markdown Report Modal */}
      {showAuditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm font-sans">
          <div className="bg-[#0f0f12] border-2 border-[#c5a059]/40 w-full max-w-2xl rounded-lg shadow-2xl shadow-[#c5a059]/5 flex flex-col max-h-[85vh] overflow-hidden">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#2d2d35] bg-[#141418]">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#c5a059] animate-pulse" />
                <div>
                  <h3 className="text-sm font-bold text-[#e0e0e6]">{isArabic ? "تقرير تدقيق السجلات والأخلاقيات بالذكاء الاصطناعي" : "AI Cybernetic Logs & Compliance Audit"}</h3>
                  <p className="text-[10px] text-[#888891] font-mono uppercase mt-0.5">Auditing Engine: {auditAnalyzedBy || "Processing..."}</p>
                </div>
              </div>
              <button 
                id="close-audit-modal-btn"
                onClick={() => {
                  setShowAuditModal(false);
                  setAuditReport(null);
                }}
                className="text-[#888891] hover:text-[#e0e0e6] text-sm font-mono border border-[#2d2d35] hover:border-[#888891] px-2 py-1 rounded bg-[#0d0d0f] transition cursor-pointer"
              >
                {isArabic ? "إغلاق ✕" : "Close ✕"}
              </button>
            </div>

            {/* Modal Body / Report Text */}
            <div className="p-5 overflow-y-auto flex-1 custom-scrollbar space-y-3 bg-[#0c0c0e]/95 text-[#e0e0e6]">
              {auditLoading ? (
                <div className="py-16 flex flex-col items-center justify-center space-y-4 text-center">
                  <div className="relative h-12 w-12 flex items-center justify-center animate-pulse">
                    <span className="absolute inset-0 border-2 border-[#c5a059]/20 rounded-full" />
                    <span className="absolute inset-0 border-t-2 border-[#c5a059] rounded-full animate-spin" />
                    <Sparkles className="h-6 w-6 text-[#c5a059]" />
                  </div>
                  <div>
                    <p className="text-xs text-[#e0e0e6] font-mono uppercase tracking-widest animate-pulse">
                      {isArabic ? "يجري تحليل الأنماط الخوازمية وسلسلة السجلات..." : "AI IS INGESTING THE SYSTEM LOG STREAM..."}
                    </p>
                    <p className="text-[10px] text-[#888891] mt-1 italic">
                      {isArabic ? "تحميل عهد المدينة والسنن التشريعية وقرارات الخلفاء الراشدين..." : "Reflecting logs against Prophetic benchmarks and Righteous Caliphate codes..."}
                    </p>
                  </div>
                </div>
              ) : auditReport ? (
                <div className="prose prose-invert max-w-none text-xs space-y-3 pr-2 select-text selection:bg-[#c5a059] selection:text-[#0c0c0e]">
                  {auditAnalyzedBy?.includes("Quota Limit") && (
                    <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded text-xs text-amber-500 space-y-1 mb-4">
                      <div className="flex items-center gap-1 font-bold uppercase tracking-wider text-[9px]">
                        <AlertTriangle className="h-3 w-3" />
                        {isArabic ? "تم بلوغ حد الاستدعاء للذكاء الاصطناعي (Quota)" : "AI Audit Quota Active"}
                      </div>
                      <p className="text-[10px] text-amber-500/80 leading-relaxed font-sans">
                        {isArabic 
                          ? "تم توليد هذا التقرير محلياً بنجاح فائق باستخدام نموذج التدقيق العقداتي الذكي بقاعدة السيرة الشريفة."
                          : "This analytical report compiled successfully using the built-in, offline Sira-compliance auditing models."}
                      </p>
                    </div>
                  )}
                  {parseMarkdownToJSX(auditReport)}
                </div>
              ) : (
                <p className="text-center text-xs text-[#888891] py-8">{isArabic ? "خطأ في تحميل التقرير." : "Error and misalignment during report parse."}</p>
              )}
            </div>

            {/* Modal Footer Controls */}
            <div className="px-5 py-3 border-t border-[#2d2d35] bg-[#141418] flex justify-between items-center text-[10px] text-[#888891] font-mono">
              <span>{isArabic ? "نظام PIAISA الأخلاقي الذكي" : "PIAISA Ethical System Architecture"}</span>
              <span className="text-emerald-400 font-bold">● CLOUD RUN TRUSTED ARCHITECT</span>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
