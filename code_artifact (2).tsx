import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  GraduationCap,
  FileText,
  ClipboardCheck,
  Award,
  BrainCircuit,
  Sun,
  Send,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Copy,
  Check,
  Share2,
  Sparkles,
  LogOut,
  Search,
  Globe,
  Atom,
  FlaskConical,
  Layers,
  Menu,
  X,
  RefreshCw,
  Power
} from 'lucide-react';

// اسم المدرس المشرف المعتمد في منصة الأسطورة
const INSTRUCTOR_NAME = 'م. / أستاذ كيميائي محمود فكري';

// الجملة الصباحية الافتراضية القابلة للتعديل من المدرس
const INITIAL_MORNING_QUOTE = `صباح العلوم المتكاملة والإبداع مع ${INSTRUCTOR_NAME}! "كل تجربة تبدأ بسؤال، وكل سؤال يفتح باباً لفهم الكون والأرض."`;

// المراحل الدراسية الست المطلوبة
const SIX_GRADES = [
  { key: 'prep1', label: 'الأول الإعدادي', defaultCode: 'OST-PREP1' },
  { key: 'prep2', label: 'الثاني الإعدادي', defaultCode: 'OST-PREP2' },
  { key: 'prep3', label: 'الثالث الإعدادي', defaultCode: 'OST-PREP3' },
  { key: 'sec1', label: 'الأول الثانوي', defaultCode: 'OST-SEC1' },
  { key: 'sec2', label: 'الثاني الثانوي', defaultCode: 'OST-SEC2' },
  { key: 'sec3', label: 'الثالث الثانوي', defaultCode: 'OST-SEC3' }
];

// مفاتيح التخزين المحلي الموحدة والآمنة
const STORAGE_KEYS = {
  user: 'ostora_science_user_v3',
  quote: 'ostora_science_quote_v3',
  gradeCodes: 'ostora_science_grade_codes_v3',
  gradeEnabled: 'ostora_science_grade_enabled_v3',
  items: 'ostora_science_items_v3',
  solutions: 'ostora_science_solutions_v3'
};

// قراءة آمنة من localStorage دون إلقاء أخطاء
function safeReadStorage(key, fallbackValue) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallbackValue;
    }
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === undefined || raw === '') {
      return fallbackValue;
    }
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

// كتابة آمنة إلى localStorage دون إلقاء أخطاء
function safeWriteStorage(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// تهيئة رموز الانضمام للصفوف الستة
function getInitialGradeCodes() {
  const saved = safeReadStorage(STORAGE_KEYS.gradeCodes, null);
  const codes = {};
  SIX_GRADES.forEach((g) => {
    const candidate =
      saved && typeof saved[g.key] === 'string' ? saved[g.key].trim().toUpperCase() : '';
    codes[g.key] = candidate || g.defaultCode;
  });
  return codes;
}

// تهيئة حالة تفعيل الصفوف الستة
function getInitialGradeEnabled() {
  const saved = safeReadStorage(STORAGE_KEYS.gradeEnabled, null);
  const enabled = {};
  SIX_GRADES.forEach((g) => {
    enabled[g.key] = saved && typeof saved[g.key] === 'boolean' ? saved[g.key] : true;
  });
  return enabled;
}

// طبقة أمان شاملة (ErrorBoundary) لمنع الشاشة البيضاء تحت أي ظرف
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: ''
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage:
        (error && error.message) || 'حدث خطأ غير متوقع أثناء عرض واجهة منصة الأسطورة.'
    };
  }

  componentDidCatch(error, info) {
    if (typeof console !== 'undefined' && typeof console.error === 'function') {
      console.error('Ostora Science ErrorBoundary:', error, info);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  handleResetAllData = () => {
    Object.values(STORAGE_KEYS).forEach((storageKey) => {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.removeItem(storageKey);
        }
      } catch {
        // تجاهل أخطاء الحذف
      }
    });
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6"
          dir="rtl"
        >
          <div className="max-w-md w-full bg-slate-900 border border-rose-500/30 rounded-3xl p-8 text-center space-y-5 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/30">
              <AlertCircle className="w-9 h-9" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-black text-slate-100">تم تأمين الشاشة بنجاح</h2>
              <p className="text-xs text-slate-400 leading-relaxed">{this.state.errorMessage}</p>
              <p className="text-[11px] text-amber-400 font-bold">
                منصة الأسطورة — العلوم المتكاملة • {INSTRUCTOR_NAME}
              </p>
            </div>
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleRetry}
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all cursor-pointer"
              >
                إعادة المحاولة الآن
              </button>
              <button
                type="button"
                onClick={this.handleResetAllData}
                className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 font-bold text-xs transition-all cursor-pointer"
              >
                إعادة ضبط الحالة والبيانات المحلية
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// استجابة ذكية احتياطية للمساعد العلمي والجغرافي
function buildSmartFallbackReply(promptText, contextSummary) {
  const cleanPrompt = String(promptText || '').trim();
  const lower = cleanPrompt.toLowerCase();

  if (
    lower.includes('مستو') ||
    lower.includes('درج') ||
    lower.includes('تقييم') ||
    lower.includes('حل')
  ) {
    return `يُحسب مستواك في منصة «الأسطورة» للعلوم المتكاملة (${contextSummary}) بناءً على حلك الفعلي للتدريبات والامتحانات والتقييمات التي يضيفها ${INSTRUCTOR_NAME}. كلما زاد عدد الأنشطة التي تحلها وتراجع أخطاءك فيها، يظهر مستواك الحقيقي بدقة أكبر.`;
  }
  if (
    lower.includes('أرض') ||
    lower.includes('جغراف') ||
    lower.includes('غلاف') ||
    lower.includes('مناخ') ||
    lower.includes('خريط') ||
    lower.includes('كوكب')
  ) {
    return `في علوم الأرض والبيئة والجغرافيا ضمن العلوم المتكاملة (${contextSummary}): يرتبط دوران كوكب الأرض وتوزيع اليابس والماء والغلاف الجوي والمائي بالأنماط المناخية والظواهر الطبيعية. اكتب سؤالك المحدد لأشرحه لك خطوة بخطوة.`;
  }
  if (
    lower.includes('كيمي') ||
    lower.includes('تفاعل') ||
    lower.includes('ذرة') ||
    lower.includes('عنصر') ||
    lower.includes('محلول')
  ) {
    return `في الكيمياء ضمن العلوم المتكاملة (${contextSummary}): ركّز على فهم تركيب الذرة، الروابط الكيميائية، والمعادلات والخواص الكيميائية للمواد، وربط كل تفاعل بتغير الطاقة والظروف المحيطة.`;
  }
  if (lower.includes('فيزي') || lower.includes('طاقة') || lower.includes('حرك') || lower.includes('موج')) {
    return `في الفيزياء ضمن العلوم المتكاملة (${contextSummary}): حدد أولاً المعطيات ووحدات القياس، ثم اربط المفهوم بالقانون العلمي المناسب وتفسيره في الظواهر الطبيعية والتطبيقات العملية.`;
  }

  return `أهلاً بك في مساعد الذكاء الاصطناعي لمنصة «الأسطورة» للعلوم المتكاملة بإشراف ${INSTRUCTOR_NAME} (${contextSummary}). بخصوص سؤالك: "${cleanPrompt}" — أنصحك بمراجعة الكتاب المقرر لصفك وحل التدريبات والتقييمات المرتبطة به، كما يمكنك كتابة سؤال علمي أو جغرافي محدد لشرحه بالتفصيل.`;
}

// تحليل وتقييم مستوى التلميذ من خلال حله الفعلي عبر Gemini API مع Backoff
async function evaluateStudentLevelAI(userProfile, solutions) {
  const list = Array.isArray(solutions) ? solutions : [];
  const totalSolved = list.length;
  const avgScore =
    totalSolved > 0
      ? Math.round(list.reduce((acc, item) => acc + (Number(item.score) || 0), 0) / totalSolved)
      : 0;

  if (totalSolved === 0) {
    return {
      score: 0,
      hasSolutions: false,
      levelLabel: 'لم يبدأ الحل بعد',
      analysis: `لم يقم ${userProfile?.name || 'التلميذ'} بحل أي تدريب أو امتحان أو تقييم في ${
        userProfile?.stage || 'الصف الدراسي'
      } بعد. ابدأ بحل الأنشطة التي يضيفها ${INSTRUCTOR_NAME} ليتم تقييم مستواك الفعلي من خلال حلك.`,
      tips: [
        'اطّلع على الكتب المضافة لصفك ثم ابدأ بحل التدريبات والتقييمات المتاحة.',
        'يُبنى تقييم المستوى بالكامل على إجاباتك الفعلية داخل المنصة.'
      ]
    };
  }

  const levelLabel =
    avgScore >= 85
      ? 'مستوى متفوق — فهم عميق وحل دقيق'
      : avgScore >= 65
        ? 'مستوى جيد جداً — تقدم واضح يحتاج مراجعة دقيقة'
        : 'مستوى يحتاج متابعة — مراجعة المفاهيم وإعادة الحل';

  const tips =
    avgScore >= 85
      ? [
          'أداؤك متميز؛ حافظ على دقة الحل واربط المفاهيم العلمية والجغرافية ببعضها في العلوم المتكاملة.',
          'راجع أي سؤال استغرق وقتاً أطول لتعزيز السرعة والدقة.'
        ]
      : avgScore >= 65
        ? [
            'مستواك جيد جداً؛ راجع الأسئلة التي لم تصب فيها وأعد قراءة الشرح المرتبط بها في الكتب.',
            'استمر في حل التدريبات والامتحانات والتقييمات لرفع متوسطك نحو التفوق.'
          ]
        : [
            'راجع الكتاب الدراسي الخاص بصفك أولاً قبل بدء الحل.',
            'ابدأ بالتدريبات ثم انتقل للتقييمات والامتحانات لمعالجة نقاط الضعف خطوة بخطوة.'
          ];

  const summaryDetails = list
    .slice(0, 8)
    .map(
      (s, idx) =>
        `${idx + 1}) ${s.activityTitle} (${
          s.category === 'evaluation' ? 'تقييم' : s.category === 'exam' ? 'امتحان' : 'تدريب'
        }): ${s.score}% (${s.rightCount}/${s.totalQuestions})`
    )
    .join(' | ');

  const apiKey = '';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const prompt = `حلل مستوى التلميذ "${userProfile?.name || 'تلميذ'}" في "${
    userProfile?.stage || 'غير محدد'
  }" (السن: ${userProfile?.age || '—'}، المجموعة: ${
    userProfile?.groupName || '—'
  }) تحت إشراف "${INSTRUCTOR_NAME}" استناداً إلى حله الفعلي فقط:
عدد الحلول: ${totalSolved}، المتوسط: ${avgScore}%.
تفاصيل الحلول: ${summaryDetails}.
اكتب فقرة قصيرة ومشجعة باللغة العربية توضح مستواه الفعلي بناءً على حله وكيف يطور نفسه في العلوم المتكاملة.`;

  const delays = [700, 1400];
  for (let i = 0; i <= delays.length; i++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          systemInstruction: {
            parts: [
              {
                text: `أنت مساعد ذكاء اصطناعي تعليمي لمنصة "الأسطورة" للعلوم المتكاملة بإشراف "${INSTRUCTOR_NAME}". قيّم مستوى التلميذ بموضوعية بناءً على حله الفعلي فقط.`
              }
            ]
          }
        })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (aiText && typeof aiText === 'string' && aiText.trim()) {
        return {
          score: avgScore,
          hasSolutions: true,
          levelLabel,
          analysis: aiText.trim(),
          tips
        };
      }
      throw new Error('Empty response');
    } catch {
      if (i < delays.length) {
        await new Promise((res) => setTimeout(res, delays[i]));
      }
    }
  }

  return {
    score: avgScore,
    hasSolutions: true,
    levelLabel,
    analysis: `بناءً على حلك لعدد (${totalSolved}) من الأنشطة في (${
      userProfile?.stage || 'صفك'
    }) بإشراف ${INSTRUCTOR_NAME}، بلغ متوسط درجاتك (${avgScore}%). يعكس ذلك مستوى أدائك الفعلي في العلوم المتكاملة.`,
    tips
  };
}

// استدعاء مساعد الذكاء الاصطناعي للإجابة عن أسئلة العلوم المتكاملة والجغرافيا مع Backoff
async function askScienceAssistantAI(promptText, contextSummary) {
  const cleanPrompt = String(promptText || '').trim();
  const apiKey = '';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const systemInstruction = `أنت مساعد ذكاء اصطناعي لمنصة «الأسطورة» لمادة «العلوم المتكاملة» بإشراف وتقديم «${INSTRUCTOR_NAME}» باللغة العربية الواضحة والمبسطة.
بيانات المستخدم الحالية: ${contextSummary}.
أجب بدقة ووضوح عن أسئلة العلوم المتكاملة والجغرافيا وعلوم الأرض والبيئة والكيمياء والفيزياء، ووضّح أن تقييم المستوى يعتمد على حل التلميذ الفعلي للتدريبات والامتحانات والتقييمات.`;

  const delays = [700, 1400];
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: cleanPrompt }] }],
          systemInstruction: {
            parts: [{ text: systemInstruction }]
          }
        })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text && typeof text === 'string' && text.trim()) {
        return text.trim();
      }
      throw new Error('Empty AI text');
    } catch {
      if (attempt < delays.length) {
        await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
      }
    }
  }

  return buildSmartFallbackReply(cleanPrompt, contextSummary);
}

// المكوّن الرئيسي للتطبيق
function OstoraIntegratedScienceApp() {
  const [userProfile, setUserProfile] = useState(() => safeReadStorage(STORAGE_KEYS.user, null));
  const [morningQuote, setMorningQuote] = useState(() => {
    const saved = safeReadStorage(STORAGE_KEYS.quote, null);
    return typeof saved === 'string' && saved.trim() ? saved : INITIAL_MORNING_QUOTE;
  });
  const [gradeCodes, setGradeCodes] = useState(() => getInitialGradeCodes());
  const [gradeEnabled, setGradeEnabled] = useState(() => getInitialGradeEnabled());

  // يبدأ بدون أي كتب أو تدريبات أو امتحانات أو تقييمات جاهزة مسبقاً ليضيفها المدرس بنفسه
  const [items, setItems] = useState(() => {
    const saved = safeReadStorage(STORAGE_KEYS.items, []);
    return Array.isArray(saved) ? saved : [];
  });

  // سجلات حلول التلميذ التي يُبنى عليها تقييم المستوى
  const [solutions, setSolutions] = useState(() => {
    const saved = safeReadStorage(STORAGE_KEYS.solutions, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [activeTab, setActiveTab] = useState('home');
  const [selectedStageFilter, setSelectedStageFilter] = useState('الكل');
  const [teacherSelectedGrade, setTeacherSelectedGrade] = useState('الأول الإعدادي');
  const [showPlanetIntro, setShowPlanetIntro] = useState(false);

  const [aiMessages, setAiMessages] = useState([
    {
      id: 'welcome-ai',
      sender: 'ai',
      text: `أهلاً بك في منصة «الأسطورة» لمادة «العلوم المتكاملة» بإشراف «${INSTRUCTOR_NAME}». اسألني عن أي مفهوم علمي أو جغرافي، أو تابع تقييم مستواك الذي يُحسب بناءً على حلك للتدريبات والامتحانات والتقييمات.`
    }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (message, type = 'info') => {
    setToast({ id: Date.now() + Math.random(), message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.user, userProfile);
  }, [userProfile]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.quote, morningQuote);
  }, [morningQuote]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.gradeCodes, gradeCodes);
  }, [gradeCodes]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.gradeEnabled, gradeEnabled);
  }, [gradeEnabled]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.items, items);
  }, [items]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.solutions, solutions);
  }, [solutions]);

  const handleAuthenticated = (profile) => {
    setUserProfile(profile);
    setActiveTab('home');
    if (profile.role === 'teacher') {
      setTeacherSelectedGrade(profile.stage || 'الأول الإعدادي');
      setShowPlanetIntro(false);
      notify(`مرحباً بك يا ${INSTRUCTOR_NAME} — تحكم كامل في المراحل الست`, 'success');
    } else {
      setShowPlanetIntro(true);
    }
  };

  const handleEnterStudentHome = () => {
    setShowPlanetIntro(false);
    setActiveTab('home');
    if (userProfile?.name) {
      notify(
        `أهلاً بك يا ${userProfile.name} في منصة الأسطورة للعلوم المتكاملة مع ${INSTRUCTOR_NAME}`,
        'success'
      );
    }
  };

  const handleLogout = () => {
    setUserProfile(null);
    setShowPlanetIntro(false);
    setActiveTab('home');
    notify('تم تسجيل الخروج بنجاح', 'info');
  };

  const handleSendAiMessage = async (customText) => {
    const query = (typeof customText === 'string' ? customText : aiInput).trim();
    if (!query || aiLoading) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: query };
    setAiMessages((prev) => [...prev, userMsg]);
    if (typeof customText !== 'string') setAiInput('');
    setAiLoading(true);

    const contextSummary = userProfile
      ? `الاسم: ${userProfile.name}، الدور: ${
          userProfile.role === 'teacher' ? `مدرس (${INSTRUCTOR_NAME})` : 'تلميذ'
        }، المرحلة: ${userProfile.stage || 'غير محدد'}، العمر: ${userProfile.age || '—'}، عدد الحلول: ${
          solutions.length
        }`
      : `زائر — بإشراف ${INSTRUCTOR_NAME}`;

    const replyText = await askScienceAssistantAI(query, contextSummary);
    setAiMessages((prev) => [...prev, { id: `ai-${Date.now()}`, sender: 'ai', text: replyText }]);
    setAiLoading(false);
  };

  if (!userProfile) {
    return (
      <div
        className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between"
        dir="rtl"
      >
        {toast && <ToastBanner toast={toast} onClose={() => setToast(null)} />}
        <AuthGateway
          morningQuote={morningQuote}
          gradeCodes={gradeCodes}
          gradeEnabled={gradeEnabled}
          onAuthenticated={handleAuthenticated}
          notify={notify}
        />
        <footer className="py-4 px-6 text-center text-xs text-slate-400 border-t border-slate-900">
          منصة <span className="text-amber-400 font-bold">الأسطورة</span> لمادة{' '}
          <span className="text-cyan-300 font-bold">العلوم المتكاملة</span> • تقديم وإشراف:{' '}
          <span className="text-slate-200 font-bold">{INSTRUCTOR_NAME}</span>
        </footer>
      </div>
    );
  }

  if (userProfile.role === 'student' && showPlanetIntro) {
    return (
      <div
        className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between"
        dir="rtl"
      >
        {toast && <ToastBanner toast={toast} onClose={() => setToast(null)} />}
        <StudentPlanetWelcome
          userProfile={userProfile}
          morningQuote={morningQuote}
          onEnterHome={handleEnterStudentHome}
        />
        <footer className="py-4 px-6 text-center text-xs text-slate-400 border-t border-slate-900">
          منصة <span className="text-amber-400 font-bold">الأسطورة</span> لمادة{' '}
          <span className="text-cyan-300 font-bold">العلوم المتكاملة</span> •{' '}
          <span className="text-slate-200 font-bold">{INSTRUCTOR_NAME}</span>
        </footer>
      </div>
    );
  }

  const isTeacher = userProfile.role === 'teacher';
  const studentSolutions = isTeacher
    ? solutions
    : solutions.filter((s) => s.studentName === userProfile.name);

  const visibleItems = items.filter((item) => {
    if (isTeacher) {
      return item.stage === teacherSelectedGrade;
    }
    const matchesUserStage = item.stage === userProfile.stage;
    const matchesFilter =
      selectedStageFilter === 'الكل' || item.stage === selectedStageFilter;
    return matchesUserStage && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col" dir="rtl">
      {toast && <ToastBanner toast={toast} onClose={() => setToast(null)} />}

      <TopNavbar
        userProfile={userProfile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        teacherSelectedGrade={teacherSelectedGrade}
        onLogout={handleLogout}
      />

      <MorningQuoteBanner
        quote={morningQuote}
        isTeacher={isTeacher}
        onSaveQuote={(newQuote) => {
          setMorningQuote(newQuote);
          notify('تم تحديث الجملة الصباحية بنجاح', 'success');
        }}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-8">
        {activeTab === 'home' && (
          <HomeDashboard
            userProfile={userProfile}
            isTeacher={isTeacher}
            items={items}
            solutions={studentSolutions}
            gradeCodes={gradeCodes}
            gradeEnabled={gradeEnabled}
            teacherSelectedGrade={teacherSelectedGrade}
            setTeacherSelectedGrade={setTeacherSelectedGrade}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'library' && (
          <LibrarySection
            items={visibleItems}
            isTeacher={isTeacher}
            userProfile={userProfile}
            selectedStageFilter={selectedStageFilter}
            setSelectedStageFilter={setSelectedStageFilter}
            teacherSelectedGrade={teacherSelectedGrade}
            onDeleteItem={(id) => {
              setItems((prev) => prev.filter((x) => x.id !== id));
              notify('تم حذف العنصر بنجاح', 'info');
            }}
            onRecordSolution={(solutionRecord) => {
              setSolutions((prev) => [solutionRecord, ...prev]);
              notify(
                `تم تسجيل حلك وحساب درجتك (${solutionRecord.score}%) لتحديث تقييم مستواك`,
                'success'
              );
            }}
          />
        )}

        {activeTab === 'ai' && (
          <LevelAndAiSection
            userProfile={userProfile}
            solutions={studentSolutions}
            aiMessages={aiMessages}
            aiInput={aiInput}
            setAiInput={setAiInput}
            onSend={handleSendAiMessage}
            aiBusy={aiLoading}
          />
        )}

        {activeTab === 'teacher' && isTeacher && (
          <TeacherControlCenter
            teacherSelectedGrade={teacherSelectedGrade}
            setTeacherSelectedGrade={setTeacherSelectedGrade}
            gradeCodes={gradeCodes}
            setGradeCodes={setGradeCodes}
            gradeEnabled={gradeEnabled}
            setGradeEnabled={setGradeEnabled}
            items={items}
            solutions={solutions}
            onAddItem={(newItem) => {
              setItems((prev) => [newItem, ...prev]);
              notify(`تمت إضافة "${newItem.title}" إلى صف ${newItem.stage}`, 'success');
            }}
            onUpdateItem={(updatedItem) => {
              setItems((prev) =>
                prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
              );
              notify(`تم تعديل "${updatedItem.title}" بنجاح`, 'success');
            }}
            onDeleteItem={(id) => {
              setItems((prev) => prev.filter((item) => item.id !== id));
              notify('تم حذف العنصر بنجاح', 'info');
            }}
            notify={notify}
          />
        )}
      </main>

      <footer className="py-5 px-6 text-center text-xs text-slate-400 border-t border-slate-900 bg-slate-950/90">
        منصة <span className="text-amber-400 font-bold">الأسطورة</span> لمادة{' '}
        <span className="text-cyan-300 font-bold">العلوم المتكاملة</span> • تقديم وإشراف:{' '}
        <span className="text-slate-200 font-bold">{INSTRUCTOR_NAME}</span>
      </footer>
    </div>
  );
}

// بانر التنبيهات
function ToastBanner({ toast, onClose }) {
  const tone =
    toast.type === 'success'
      ? 'bg-emerald-950/95 border-emerald-500/40 text-emerald-200'
      : toast.type === 'error'
        ? 'bg-rose-950/95 border-rose-500/40 text-rose-200'
        : 'bg-slate-900/95 border-amber-500/40 text-amber-200';

  return (
    <div
      className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl border shadow-2xl flex items-center space-x-3 space-x-reverse text-xs sm:text-sm font-bold max-w-[92vw] ${tone}`}
    >
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={onClose}
        className="text-current/70 hover:text-current cursor-pointer"
        aria-label="إغلاق التنبيه"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

// الشريط العلوي للتنقل
function TopNavbar({ userProfile, activeTab, setActiveTab, teacherSelectedGrade, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isTeacher = userProfile.role === 'teacher';

  const navTabs = [
    { id: 'home', label: 'الرئيسية', icon: Atom },
    { id: 'library', label: 'الكتب والتدريبات والامتحانات والتقييمات', icon: BookOpen },
    { id: 'ai', label: 'تقييم المستوى والذكاء الاصطناعي', icon: BrainCircuit },
    ...(isTeacher ? [{ id: 'teacher', label: 'إدارة الصفوف والرفع', icon: KeyRound }] : [])
  ];

  const handleSelectTab = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3 space-x-reverse min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-cyan-400 text-slate-950 flex items-center justify-center shadow-md shrink-0">
            <Atom className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <span className="font-black text-lg tracking-tight text-slate-100 block leading-none truncate">
              الأسطورة
            </span>
            <span className="text-[11px] font-bold text-amber-400 block truncate">
              العلوم المتكاملة • {INSTRUCTOR_NAME}
            </span>
          </div>
        </div>

        <nav className="hidden lg:flex items-center space-x-1 space-x-reverse">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 space-x-reverse transition-all cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center space-x-3 space-x-reverse">
          <div className="text-left">
            <p className="text-xs font-bold text-slate-200">{userProfile.name}</p>
            <p className="text-[11px] text-amber-400">
              {isTeacher
                ? `${INSTRUCTOR_NAME} (${teacherSelectedGrade})`
                : `تلميذ (${userProfile.age || '—'} سنة) • ${userProfile.stage}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-rose-950/60 text-slate-300 hover:text-rose-300 border border-slate-800 transition-colors cursor-pointer"
            title="تسجيل الخروج"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2.5 rounded-xl bg-slate-900 text-slate-200 border border-slate-800 cursor-pointer"
          aria-label="القائمة"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-slate-900 border-b border-slate-800 px-4 py-4 space-y-2">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center space-x-2 space-x-reverse cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-950 text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-300 font-bold">
              {userProfile.name} ({isTeacher ? INSTRUCTOR_NAME : userProfile.stage})
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg bg-rose-950/60 text-rose-300 font-bold flex items-center space-x-1 space-x-reverse cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

// شريط الجملة الصباحية القابلة للتعديل من المدرس
function MorningQuoteBanner({ quote, isTeacher, onSaveQuote }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(quote);

  useEffect(() => {
    setDraft(quote);
  }, [quote]);

  const handleSave = () => {
    const clean = draft.trim();
    if (!clean) return;
    onSaveQuote(clean);
    setEditing(false);
  };

  return (
    <section className="bg-gradient-to-r from-amber-500/10 via-slate-900 to-cyan-500/10 border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center space-x-3 space-x-reverse flex-1 min-w-0">
          <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400 shrink-0 mt-0.5 sm:mt-0">
            <Sun className="w-4 h-4" />
          </div>
          {editing && isTeacher ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 w-full">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="flex-1 bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-100 focus:outline-none"
                placeholder="اكتب الجملة الصباحية..."
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  حفظ الجملة
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(quote);
                    setEditing(false);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs sm:text-sm font-bold text-slate-200 leading-relaxed">
              <span className="text-amber-400 ml-1.5">الجملة الصباحية:</span>
              {quote}
            </p>
          )}
        </div>

        {isTeacher && !editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 border border-amber-500/20 text-xs font-bold flex items-center space-x-1.5 space-x-reverse shrink-0 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>إضافة / تعديل الجملة الصباحية</span>
          </button>
        )}
      </div>
    </section>
  );
}

// بوابة تسجيل الدخول ودعم حساب جوجل وتحديد الدور والمرحلة وإدخال رمز الصف يدوياً
function AuthGateway({ morningQuote, gradeCodes, gradeEnabled, onAuthenticated, notify }) {
  const [role, setRole] = useState('student');
  const [fullName, setFullName] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');
  const [age, setAge] = useState('');
  const [selectedStage, setSelectedStage] = useState('الأول الإعدادي');
  const [groupOrClass, setGroupOrClass] = useState('');
  const [enteredCode, setEnteredCode] = useState('');

  const activeStagesForStudent = SIX_GRADES.filter((g) => gradeEnabled[g.key] !== false);

  useEffect(() => {
    if (
      activeStagesForStudent.length > 0 &&
      !activeStagesForStudent.some((g) => g.label === selectedStage)
    ) {
      setSelectedStage(activeStagesForStudent[0].label);
    }
  }, [activeStagesForStudent, selectedStage]);

  const buildAccountProfile = (overrideName, isGoogle = false) => {
    const defaultTeacherName = isGoogle ? `${INSTRUCTOR_NAME} (حساب جوجل)` : INSTRUCTOR_NAME;
    const defaultStudentName = isGoogle ? 'تلميذ العلوم (حساب جوجل)' : 'تلميذ العلوم المتكاملة';
    const finalName =
      (overrideName || fullName).trim() ||
      (role === 'teacher' ? defaultTeacherName : defaultStudentName);
    const finalGroup = groupOrClass.trim() || 'الصف / المجموعة الأساسية';
    const finalContact = googleEmail.trim() || (isGoogle ? 'google-account@ostora.edu' : '');

    if (role === 'student') {
      const stageObj = SIX_GRADES.find((g) => g.label === selectedStage) || SIX_GRADES[0];
      if (gradeEnabled[stageObj.key] === false) {
        notify('هذا الصف غير مفعّل حالياً من قِبل المدرس، اختر صفاً مفعلاً.', 'error');
        return null;
      }

      const cleanAge = String(age || '').trim();
      const numericAge = Number(cleanAge);
      if (!cleanAge || Number.isNaN(numericAge) || numericAge < 8 || numericAge > 22) {
        notify('يرجى إدخال السن بشكل صحيح للتلميذ (من 8 إلى 22 سنة)', 'error');
        return null;
      }

      const typedCode = enteredCode.trim().toUpperCase();
      if (!typedCode) {
        notify('يرجى كتابة رمز الصف الذي أرسله لك المدرس يدوياً', 'error');
        return null;
      }

      const expectedCode = (gradeCodes[stageObj.key] || stageObj.defaultCode)
        .trim()
        .toUpperCase();
      if (typedCode !== expectedCode) {
        notify('رمز الصف غير صحيح، تأكد من الرمز الذي أرسله لك المدرس لهذا الصف', 'error');
        return null;
      }

      return {
        name: finalName,
        contact: finalContact,
        authMethod: isGoogle ? 'google' : 'direct',
        role: 'student',
        age: numericAge,
        stage: stageObj.label,
        groupName: finalGroup,
        joinedCode: typedCode
      };
    }

    return {
      name: finalName,
      contact: finalContact,
      authMethod: isGoogle ? 'google' : 'direct',
      role: 'teacher',
      instructorTitle: INSTRUCTOR_NAME,
      stage: selectedStage,
      groupName: finalGroup,
      controlledGrades: SIX_GRADES.map((g) => g.label)
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const profile = buildAccountProfile(undefined, false);
    if (profile) onAuthenticated(profile);
  };

  const handleGoogleAuth = () => {
    const profile = buildAccountProfile(undefined, true);
    if (profile) onAuthenticated(profile);
  };

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-8">
      <div className="max-w-xl w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-cyan-400 text-slate-950 flex items-center justify-center mx-auto shadow-lg">
            <Atom className="w-9 h-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-100">منصة الأسطورة</h1>
          <p className="text-xs sm:text-sm font-bold text-amber-400">
            العلوم المتكاملة — تقديم وإشراف: {INSTRUCTOR_NAME}
          </p>
          <p className="text-xs text-slate-400 bg-slate-950/80 border border-slate-800 rounded-2xl px-4 py-2.5 leading-relaxed">
            {morningQuote}
          </p>
        </div>

        {/* اختيار الدور: تلميذ أو مدرس */}
        <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-950 rounded-2xl border border-slate-800">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 space-x-reverse transition-all cursor-pointer ${
              role === 'student'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>حساب تلميذ</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('teacher')}
            className={`py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 space-x-reverse transition-all cursor-pointer ${
              role === 'teacher'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>حساب مدرس</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">الاسم الكامل</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={role === 'teacher' ? INSTRUCTOR_NAME : 'اكتب اسمك الثلاثي...'}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                بريد حساب جوجل (اختياري)
              </label>
              <input
                type="text"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                placeholder="name@gmail.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {role === 'student' ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">السن</label>
                  <input
                    type="number"
                    min="8"
                    max="22"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="مثال: 14"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    الصف الدراسي
                  </label>
                  <select
                    value={selectedStage}
                    onChange={(e) => setSelectedStage(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                  >
                    {SIX_GRADES.map((g) => {
                      const isEnabled = gradeEnabled[g.key] !== false;
                      return (
                        <option key={g.key} value={g.label} disabled={!isEnabled}>
                          {g.label} {!isEnabled ? '(غير مفعّل حالياً)' : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    المجموعة / الفصل
                  </label>
                  <input
                    type="text"
                    value={groupOrClass}
                    onChange={(e) => setGroupOrClass(e.target.value)}
                    placeholder="مثال: مجموعة أ أو فصل ١/٢"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-amber-400 mb-1.5">
                    اكتب رمز الصف الذي أرسله المدرس
                  </label>
                  <input
                    type="text"
                    value={enteredCode}
                    onChange={(e) => setEnteredCode(e.target.value)}
                    placeholder="أدخل رمز الصف يدوياً..."
                    className="w-full bg-slate-950 border border-amber-500/40 rounded-xl px-4 py-3 text-sm font-mono uppercase text-amber-300 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/20 space-y-2 text-xs text-slate-300 leading-relaxed">
              <p className="font-bold text-amber-400">
                صلاحيات المدرس ({INSTRUCTOR_NAME}) في العلوم المتكاملة:
              </p>
              <p>
                تتحكم في تفعيل وإلغاء تفعيل الصفوف الستة («الأول الإعدادي»، «الثاني الإعدادي»،
                «الثالث الإعدادي»، «الأول الثانوي»، «الثاني الثانوي»، «الثالث الثانوي»)، وتخصيص
                ومشاركة رموز الانضمام مع الطلاب عبر منصات التواصل، وإضافة وتعديل وحذف الكتب
                والتدريبات والامتحانات والتقييمات والجملة الصباحية.
              </p>
              <div className="pt-1">
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  المجموعة / المقر الرئيسي (اختياري)
                </label>
                <input
                  type="text"
                  value={groupOrClass}
                  onChange={(e) => setGroupOrClass(e.target.value)}
                  placeholder={`مجموعات ${INSTRUCTOR_NAME} للعلوم المتكاملة`}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm shadow-lg transition-all cursor-pointer"
          >
            {role === 'student' ? 'دخول التلميذ إلى المنصة' : 'دخول المدرس إلى لوحة التحكم'}
          </button>
        </form>

        <div className="relative flex items-center justify-center py-1">
          <div className="border-t border-slate-800 w-full" />
          <span className="bg-slate-900 px-3 text-xs text-slate-400 shrink-0">أو</span>
          <div className="border-t border-slate-800 w-full" />
        </div>

        <button
          type="button"
          onClick={handleGoogleAuth}
          className="w-full py-3 px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 text-slate-100 border border-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center space-x-2.5 space-x-reverse transition-all cursor-pointer"
        >
          <Globe className="w-4 h-4 text-cyan-400" />
          <span>تسجيل الدخول بحساب جوجل ({role === 'teacher' ? 'مدرس' : 'تلميذ'})</span>
        </button>
      </div>
    </div>
  );
}

// مشهد ترحيبي للتلميذ يظهر فيه كوكب الأرض متحركاً بدوران مستمر مع الغيوم والمدارات وتحته زر الانتقال
function StudentPlanetWelcome({ userProfile, morningQuote, onEnterHome }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      <style>{`
        @keyframes ostoraEarthSpin {
          0% {
            background-position: 0% 50%;
          }
          100% {
            background-position: 200% 50%;
          }
        }
        @keyframes ostoraCloudsDrift {
          0% {
            transform: translateX(0%) rotate(0deg);
          }
          100% {
            transform: translateX(-50%) rotate(360deg);
          }
        }
        @keyframes ostoraOrbitClockwise {
          0% {
            transform: translate(-50%, -50%) rotateX(72deg) rotateZ(0deg);
          }
          100% {
            transform: translate(-50%, -50%) rotateX(72deg) rotateZ(360deg);
          }
        }
        @keyframes ostoraOrbitCounter {
          0% {
            transform: translate(-50%, -50%) rotateX(64deg) rotateY(18deg) rotateZ(360deg);
          }
          100% {
            transform: translate(-50%, -50%) rotateX(64deg) rotateY(18deg) rotateZ(0deg);
          }
        }
        .ostora-earth-globe {
          background-image:
            radial-gradient(circle at 22% 28%, rgba(74, 222, 128, 0.85) 0%, rgba(21, 128, 61, 0.9) 14%, transparent 15%),
            radial-gradient(circle at 58% 36%, rgba(34, 197, 94, 0.85) 0%, rgba(20, 83, 45, 0.92) 18%, transparent 19%),
            radial-gradient(circle at 82% 58%, rgba(74, 222, 128, 0.8) 0%, rgba(22, 101, 52, 0.88) 15%, transparent 16%),
            radial-gradient(circle at 38% 72%, rgba(52, 211, 153, 0.78) 0%, rgba(6, 95, 70, 0.9) 12%, transparent 13%),
            linear-gradient(90deg, #0284c7 0%, #0369a1 25%, #0ea5e9 50%, #0369a1 75%, #0284c7 100%);
          background-size: 200% 100%;
          animation: ostoraEarthSpin 14s linear infinite;
        }
        .ostora-earth-clouds {
          background-image:
            radial-gradient(ellipse 36px 12px at 20% 30%, rgba(255, 255, 255, 0.45), transparent 70%),
            radial-gradient(ellipse 48px 14px at 65% 45%, rgba(255, 255, 255, 0.38), transparent 70%),
            radial-gradient(ellipse 30px 10px at 45% 75%, rgba(255, 255, 255, 0.35), transparent 70%);
          animation: ostoraCloudsDrift 22s linear infinite;
        }
        .ostora-orbit-ring-1 {
          animation: ostoraOrbitClockwise 11s linear infinite;
        }
        .ostora-orbit-ring-2 {
          animation: ostoraOrbitCounter 16s linear infinite;
        }
      `}</style>

      <div className="max-w-xl w-full text-center space-y-7 relative z-10">
        <div className="space-y-2">
          <span className="inline-flex items-center space-x-2 space-x-reverse px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-cyan-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>منصة الأسطورة • العلوم المتكاملة • {INSTRUCTOR_NAME}</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-100">
            أهلاً بك يا {userProfile.name}
          </h2>
          <p className="text-xs sm:text-sm text-amber-400 font-bold">
            {userProfile.stage} • العمر: {userProfile.age} سنة • {userProfile.groupName}
          </p>
        </div>

        {/* مشهد كوكب الأرض المتحرك مع الهالة والغيوم والمدارات */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto flex items-center justify-center">
          <div
            className="absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full blur-2xl opacity-55 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(56,189,248,0.65) 0%, rgba(16,185,129,0.25) 60%, transparent 75%)'
            }}
          />

          <div className="ostora-orbit-ring-1 absolute top-1/2 left-1/2 w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-cyan-400/35 pointer-events-none">
            <span className="block w-3 h-3 rounded-full bg-amber-400 shadow-md shadow-amber-400/60 -mt-1.5 mx-auto" />
          </div>

          <div className="ostora-orbit-ring-2 absolute top-1/2 left-1/2 w-64 h-64 sm:w-72 sm:h-72 rounded-full border border-dashed border-amber-400/30 pointer-events-none">
            <span className="block w-2.5 h-2.5 rounded-full bg-cyan-300 shadow-md shadow-cyan-300/60 -mt-1 ml-auto" />
          </div>

          <div className="relative w-40 h-40 sm:w-44 sm:h-44 rounded-full overflow-hidden shadow-2xl border-2 border-cyan-300/30 ostora-earth-globe">
            <div className="absolute inset-0 ostora-earth-clouds pointer-events-none" />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 30% 25%, transparent 45%, rgba(2, 6, 23, 0.72) 100%)'
              }}
            />
          </div>
        </div>

        <p className="text-xs text-slate-300 bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3 leading-relaxed">
          {morningQuote}
        </p>

        {/* زر الانتقال إلى الصفحة الرئيسية مباشرة أسفل الكوكب */}
        <div className="pt-1">
          <button
            type="button"
            onClick={onEnterHome}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-cyan-400 hover:from-amber-400 hover:to-cyan-300 text-slate-950 font-black text-sm sm:text-base shadow-xl transition-all cursor-pointer"
          >
            انتقل إلى الصفحة الرئيسية
          </button>
        </div>
      </div>
    </div>
  );
}

// الصفحة الرئيسية للمدرس أو التلميذ
function HomeDashboard({
  userProfile,
  isTeacher,
  items,
  solutions,
  gradeCodes,
  gradeEnabled,
  teacherSelectedGrade,
  setTeacherSelectedGrade,
  setActiveTab
}) {
  const relevantItems = isTeacher
    ? items.filter((i) => i.stage === teacherSelectedGrade)
    : items.filter((i) => i.stage === userProfile.stage);

  const booksCount = relevantItems.filter((i) => i.category === 'book').length;
  const trainingsCount = relevantItems.filter((i) => i.category === 'training').length;
  const examsCount = relevantItems.filter((i) => i.category === 'exam').length;
  const evaluationsCount = relevantItems.filter((i) => i.category === 'evaluation').length;

  const avgScore =
    solutions.length > 0
      ? Math.round(solutions.reduce((acc, s) => acc + (Number(s.score) || 0), 0) / solutions.length)
      : null;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex items-center space-x-1.5 space-x-reverse px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold">
            <FlaskConical className="w-3.5 h-3.5" />
            <span>العلوم المتكاملة • {INSTRUCTOR_NAME}</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-100">
            {isTeacher
              ? `مرحباً بك يا ${INSTRUCTOR_NAME}`
              : `مرحباً بك يا ${userProfile.name}`}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            {isTeacher
              ? `الصف النشط حالياً في لوحة تحكمك: ${teacherSelectedGrade} (رمز الصف: ${
                  gradeCodes[SIX_GRADES.find((g) => g.label === teacherSelectedGrade)?.key || 'prep1']
                })`
              : `صفك الدراسي: ${userProfile.stage} • السن: ${userProfile.age} سنة • المجموعة: ${userProfile.groupName}`}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 w-full lg:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className="flex-1 sm:flex-initial px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm transition-all cursor-pointer"
          >
            {isTeacher ? 'عرض المحتوى المرفوع' : 'الكتب والحلول'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab(isTeacher ? 'teacher' : 'ai')}
            className="flex-1 sm:flex-initial px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/20 font-black text-xs sm:text-sm transition-all cursor-pointer"
          >
            {isTeacher ? 'إدارة الصفوف والرفع' : 'مستواي والذكاء الاصطناعي'}
          </button>
        </div>
      </div>

      {isTeacher && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-200">
              التحكم السريع بالصفوف الستة ({INSTRUCTOR_NAME})
            </h2>
            <span className="text-[11px] text-slate-400">اختر الصف لمتابعة محتواه أو إدارته</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {SIX_GRADES.map((g) => {
              const isSelected = teacherSelectedGrade === g.label;
              const isEnabled = gradeEnabled[g.key] !== false;
              return (
                <button
                  key={g.key}
                  type="button"
                  onClick={() => setTeacherSelectedGrade(g.label)}
                  className={`p-3 rounded-2xl border text-right transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-black truncate">{g.label}</div>
                  <div className="text-[10px] font-mono text-slate-400 mt-1">{gradeCodes[g.key]}</div>
                  <div
                    className={`text-[10px] font-bold mt-1 ${
                      isEnabled ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isEnabled ? 'مفعّل' : 'متوقف'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={BookOpen} label="الكتب" value={booksCount} accent="text-amber-400" />
        <StatCard
          icon={FileText}
          label="التدريبات"
          value={trainingsCount}
          accent="text-cyan-400"
        />
        <StatCard
          icon={ClipboardCheck}
          label="الامتحانات"
          value={examsCount}
          accent="text-emerald-400"
        />
        <StatCard
          icon={Award}
          label="التقييمات"
          value={evaluationsCount}
          accent="text-purple-400"
        />
        <StatCard
          icon={BrainCircuit}
          label={isTeacher ? 'إجمالي الحلول' : 'متوسط مستواك من الحل'}
          value={isTeacher ? solutions.length : avgScore !== null ? `${avgScore}%` : 'لم يُحسب بعد'}
          accent="text-amber-300"
        />
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-400">{label}</span>
        <Icon className={`w-4 h-4 ${accent}`} />
      </div>
      <p className={`text-xl sm:text-2xl font-black ${accent}`}>{value}</p>
    </div>
  );
}

// قسم الكتب والتدريبات والامتحانات والتقييمات وحل التلميذ
function LibrarySection({
  items,
  isTeacher,
  userProfile,
  selectedStageFilter,
  setSelectedStageFilter,
  teacherSelectedGrade,
  onDeleteItem,
  onRecordSolution
}) {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSolvingItem, setActiveSolvingItem] = useState(null);
  const [answers, setAnswers] = useState({});
  const [lastResult, setLastResult] = useState(null);

  const filteredItems = items.filter((item) => {
    const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      (item.title && item.title.toLowerCase().includes(q)) ||
      (item.description && item.description.toLowerCase().includes(q));
    return matchCategory && matchQuery;
  });

  const startSolving = (item) => {
    setActiveSolvingItem(item);
    setAnswers({});
    setLastResult(null);
  };

  const submitAnswers = () => {
    if (!activeSolvingItem) return;
    const questions = Array.isArray(activeSolvingItem.questions)
      ? activeSolvingItem.questions
      : [];

    if (questions.length === 0) {
      const score = 100;
      const record = {
        id: `sol-${Date.now()}`,
        studentName: userProfile.name,
        stage: userProfile.stage,
        activityId: activeSolvingItem.id,
        activityTitle: activeSolvingItem.title,
        category: activeSolvingItem.category,
        score,
        rightCount: 1,
        totalQuestions: 1,
        submittedAt: new Date().toLocaleDateString('ar-EG')
      };
      onRecordSolution(record);
      setLastResult(record);
      return;
    }

    let rightCount = 0;
    questions.forEach((q, idx) => {
      if (Number(answers[idx]) === Number(q.correctIndex)) {
        rightCount += 1;
      }
    });

    const score = Math.round((rightCount / questions.length) * 100);
    const record = {
      id: `sol-${Date.now()}`,
      studentName: userProfile.name,
      stage: userProfile.stage,
      activityId: activeSolvingItem.id,
      activityTitle: activeSolvingItem.title,
      category: activeSolvingItem.category,
      score,
      rightCount,
      totalQuestions: questions.length,
      submittedAt: new Date().toLocaleDateString('ar-EG')
    };
    onRecordSolution(record);
    setLastResult(record);
  };

  const categoryLabels = {
    book: 'كتاب',
    training: 'تدريب',
    exam: 'امتحان',
    evaluation: 'تقييم'
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'الكل' },
            { id: 'book', label: 'الكتب' },
            { id: 'training', label: 'التدريبات' },
            { id: 'exam', label: 'الامتحانات' },
            { id: 'evaluation', label: 'التقييمات' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                categoryFilter === tab.id
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {!isTeacher && (
            <select
              value={selectedStageFilter}
              onChange={(e) => setSelectedStageFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="الكل">صفي ({userProfile.stage})</option>
              <option value={userProfile.stage}>{userProfile.stage}</option>
            </select>
          )}

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالعنوان أو الوصف..."
              className="w-full sm:w-60 bg-slate-950 border border-slate-800 rounded-xl pr-9 pl-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      {activeSolvingItem && !isTeacher && (
        <div className="bg-slate-900 border border-amber-500/35 rounded-3xl p-6 space-y-5 shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-amber-400">
                حل {categoryLabels[activeSolvingItem.category] || 'نشاط'} • {INSTRUCTOR_NAME}
              </span>
              <h3 className="text-xl font-black text-slate-100 mt-1">{activeSolvingItem.title}</h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveSolvingItem(null);
                setLastResult(null);
              }}
              className="p-2 rounded-xl bg-slate-950 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {Array.isArray(activeSolvingItem.questions) && activeSolvingItem.questions.length > 0 ? (
            <div className="space-y-4">
              {activeSolvingItem.questions.map((q, qIdx) => (
                <div
                  key={qIdx}
                  className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3"
                >
                  <p className="text-sm font-bold text-slate-100">
                    {qIdx + 1}. {q.questionText}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(q.options || []).map((opt, optIdx) => {
                      const picked = Number(answers[qIdx]) === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                          className={`p-3 rounded-xl text-right text-xs font-bold border transition-all cursor-pointer ${
                            picked
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed whitespace-pre-line">
              {activeSolvingItem.contentText || activeSolvingItem.description}
            </div>
          )}

          {lastResult && (
            <div className="p-4 rounded-2xl bg-emerald-950/50 border border-emerald-500/30 flex items-center justify-between gap-3">
              <div className="flex items-center space-x-2.5 space-x-reverse text-emerald-300 text-xs sm:text-sm font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>
                  نتيجة حلك: {lastResult.score}% ({lastResult.rightCount} من{' '}
                  {lastResult.totalQuestions}) — تم تحديث تقييم مستواك بناءً على هذا الحل.
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={submitAnswers}
              className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm cursor-pointer"
            >
              اعتماد الحل وحساب الدرجة
            </button>
          </div>
        </div>
      )}

      {filteredItems.length === 0 ? (
        <div className="bg-slate-900/70 border border-dashed border-slate-800 rounded-3xl p-10 text-center space-y-2">
          <Layers className="w-10 h-10 text-slate-500 mx-auto" />
          <h3 className="text-base font-black text-slate-200">
            لا توجد كتب أو تدريبات أو امتحانات أو تقييمات مضافة بعد
          </h3>
          <p className="text-xs text-slate-400">
            {isTeacher
              ? `يمكنك من تبويب «إدارة الصفوف والرفع» إضافة الكتب والتدريبات والامتحانات والتقييمات لصف ${teacherSelectedGrade}.`
              : `سيقوم ${INSTRUCTOR_NAME} بإضافة الكتب والتدريبات والامتحانات والتقييمات الخاصة بصف ${userProfile.stage} هنا.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => {
            const isSolvable = item.category !== 'book';
            return (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      {categoryLabels[item.category] || 'محتوى'} • {item.stage}
                    </span>
                    {isTeacher && (
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        className="p-1.5 rounded-lg bg-slate-950 hover:bg-rose-950/70 text-slate-400 hover:text-rose-300 cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <h3 className="text-base font-black text-slate-100">{item.title}</h3>
                  {item.description && (
                    <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
                  )}
                  {item.fileName && (
                    <p className="text-[11px] text-cyan-300 font-mono bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 truncate">
                      مرفق المدرس: {item.fileName}
                    </p>
                  )}
                  {item.category === 'book' && item.contentText && (
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 max-h-36 overflow-y-auto whitespace-pre-line leading-relaxed">
                      {item.contentText}
                    </div>
                  )}
                </div>

                {!isTeacher && isSolvable && (
                  <button
                    type="button"
                    onClick={() => startSolving(item)}
                    className="w-full py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 font-black text-xs transition-all cursor-pointer"
                  >
                    ابدأ الحل الآن لتقييم مستواك
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// قسم تقييم المستوى من الحل + مساعد الذكاء الاصطناعي العلمي والجغرافي
function LevelAndAiSection({
  userProfile,
  solutions,
  aiMessages,
  aiInput,
  setAiInput,
  onSend,
  aiBusy
}) {
  const [levelReport, setLevelReport] = useState(null);
  const [evaluating, setEvaluating] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages]);

  const runLevelEvaluation = async () => {
    setEvaluating(true);
    const report = await evaluateStudentLevelAI(userProfile, solutions);
    setLevelReport(report);
    setEvaluating(false);
  };

  useEffect(() => {
    let mounted = true;
    setEvaluating(true);
    evaluateStudentLevelAI(userProfile, solutions)
      .then((rep) => {
        if (mounted) setLevelReport(rep);
      })
      .finally(() => {
        if (mounted) setEvaluating(false);
      });
    return () => {
      mounted = false;
    };
  }, [userProfile, solutions]);

  const solvedCount = solutions.length;
  const average =
    solvedCount > 0
      ? Math.round(solutions.reduce((sum, s) => sum + (Number(s.score) || 0), 0) / solvedCount)
      : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-black text-base text-slate-100">تقييم المستوى من الحل</h2>
              <p className="text-xs text-slate-400">بالذكاء الاصطناعي • {INSTRUCTOR_NAME}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={runLevelEvaluation}
            disabled={evaluating}
            className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-amber-400 disabled:opacity-50 cursor-pointer"
            title="تحديث تقييم المستوى"
          >
            <RefreshCw className={`w-4 h-4 ${evaluating ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
          {evaluating ? (
            <div className="flex items-center space-x-2 space-x-reverse text-xs text-slate-300 py-2">
              <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
              <span>جاري تحليل حلك وتحديد مستواك...</span>
            </div>
          ) : (
            <>
              <p className="text-sm font-black text-amber-400">
                {levelReport?.levelLabel || 'بانتظار الحل'}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">{levelReport?.analysis}</p>
            </>
          )}

          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-cyan-400 transition-all duration-500"
              style={{ width: `${solvedCount > 0 ? average : 0}%` }}
            />
          </div>

          <div className="flex justify-between text-xs font-bold text-slate-400">
            <span>عدد الحلول: {solvedCount}</span>
            <span className="text-amber-400">
              النسبة: {solvedCount > 0 ? `${average}%` : '—'}
            </span>
          </div>
        </div>

        {Array.isArray(levelReport?.tips) && levelReport.tips.length > 0 && (
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-cyan-300">توجيهات لتحسين مستواك:</h4>
            <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside">
              {levelReport.tips.map((tip, idx) => (
                <li key={idx} className="leading-relaxed">
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col h-[520px] overflow-hidden">
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-cyan-400 text-slate-950 flex items-center justify-center">
              <Atom className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-100">
                مساعد الذكاء الاصطناعي — العلوم المتكاملة والجغرافيا
              </h3>
              <p className="text-xs text-slate-400">{INSTRUCTOR_NAME}</p>
            </div>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            نشط
          </span>
        </div>

        <div className="flex-1 p-4 space-y-3 overflow-y-auto">
          {aiMessages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-950 text-slate-200 border border-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}
          {aiBusy && (
            <div className="flex justify-end">
              <div className="bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-xs text-amber-400 flex items-center space-x-2 space-x-reverse">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>جاري صياغة الإجابة العلمية...</span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
          <input
            type="text"
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder="اكتب سؤالك في العلوم المتكاملة أو الجغرافيا وعلوم الأرض..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-amber-500"
          />
          <button
            type="button"
            onClick={() => onSend()}
            disabled={aiBusy}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center space-x-1.5 space-x-reverse disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>إرسال</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// مركز تحكم المدرس في الصفوف الستة ومشاركة الرموز ورفع وتعديل المحتوى
function TeacherControlCenter({
  teacherSelectedGrade,
  setTeacherSelectedGrade,
  gradeCodes,
  setGradeCodes,
  gradeEnabled,
  setGradeEnabled,
  items,
  solutions,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  notify
}) {
  const activeGradeObj =
    SIX_GRADES.find((g) => g.label === teacherSelectedGrade) || SIX_GRADES[0];
  const [codeInput, setCodeInput] = useState(gradeCodes[activeGradeObj.key] || '');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);

  // نموذج إضافة / تعديل عنصر (كتاب / تدريب / امتحان / تقييم)
  const [editingId, setEditingId] = useState(null);
  const [category, setCategory] = useState('book');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contentText, setContentText] = useState('');
  const [fileName, setFileName] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [optionsText, setOptionsText] = useState('');
  const [correctOptionIdx, setCorrectOptionIdx] = useState(0);
  const [questionsList, setQuestionsList] = useState([]);

  useEffect(() => {
    setCodeInput(gradeCodes[activeGradeObj.key] || activeGradeObj.defaultCode);
  }, [activeGradeObj, gradeCodes]);

  const currentCode = (codeInput || gradeCodes[activeGradeObj.key] || '').trim().toUpperCase();
  const shareMessage = `أبنائي طلاب (${activeGradeObj.label}) مع ${INSTRUCTOR_NAME}، رمز الانضمام إلى صف العلوم المتكاملة في منصة «الأسطورة» هو: ${currentCode}`;

  const handleSaveGradeCode = () => {
    const clean = codeInput.trim().toUpperCase();
    if (!clean) {
      notify('يرجى إدخال رمز صالح للصف', 'error');
      return;
    }
    setGradeCodes((prev) => ({ ...prev, [activeGradeObj.key]: clean }));
    notify(`تم حفظ رمز (${activeGradeObj.label}): ${clean}`, 'success');
  };

  const handleToggleGradeEnabled = (gradeKey, gradeLabel) => {
    const nextState = !(gradeEnabled[gradeKey] !== false);
    setGradeEnabled((prev) => ({ ...prev, [gradeKey]: nextState }));
    notify(
      nextState ? `تم تفعيل صف (${gradeLabel})` : `تم إلغاء تفعيل صف (${gradeLabel})`,
      'info'
    );
  };

  const handleCopy = async (textToCopy, setter, msg) => {
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        navigator.clipboard.writeText
      ) {
        await navigator.clipboard.writeText(textToCopy);
        setter(true);
        setTimeout(() => setter(false), 2000);
        notify(msg, 'success');
      }
    } catch {
      notify('تعذر النسخ التلقائي، يمكنك تحديد النص ونسخه يدوياً', 'info');
    }
  };

  const openSharePlatform = (platform) => {
    const encoded = encodeURIComponent(shareMessage);
    let url = '';
    if (platform === 'whatsapp') {
      url = `https://wa.me/?text=${encoded}`;
    } else if (platform === 'telegram') {
      url = `https://t.me/share/url?url=${encodeURIComponent(
        'https://ostora-science.edu'
      )}&text=${encoded}`;
    }
    if (url && typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setFileName(file.name);
    }
  };

  const handleAddQuestion = () => {
    const qTitle = questionText.trim();
    const opts = optionsText
      .split('،')
      .join(',')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!qTitle || opts.length < 2) {
      notify('اكتب نص السؤال واختر خيارين على الأقل مفصولين بفاصلة', 'error');
      return;
    }

    const safeCorrectIdx = Math.min(Math.max(0, Number(correctOptionIdx) || 0), opts.length - 1);
    setQuestionsList((prev) => [
      ...prev,
      { questionText: qTitle, options: opts, correctIndex: safeCorrectIdx }
    ]);
    setQuestionText('');
    setOptionsText('');
    setCorrectOptionIdx(0);
    notify('تمت إضافة السؤال إلى القائمة', 'success');
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setContentText('');
    setFileName('');
    setQuestionsList([]);
  };

  const handleSaveItem = (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      notify('يرجى إدخال عنوان للمحتوى المرفوع', 'error');
      return;
    }

    const payload = {
      id: editingId || `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      stage: teacherSelectedGrade,
      category,
      title: cleanTitle,
      description: description.trim(),
      contentText: contentText.trim(),
      fileName: fileName.trim(),
      questions: category === 'book' ? [] : questionsList,
      instructor: INSTRUCTOR_NAME,
      createdAt: new Date().toLocaleDateString('ar-EG')
    };

    if (editingId) {
      onUpdateItem(payload);
    } else {
      onAddItem(payload);
    }
    resetForm();
  };

  const startEditItem = (item) => {
    setEditingId(item.id);
    setTeacherSelectedGrade(item.stage);
    setCategory(item.category);
    setTitle(item.title || '');
    setDescription(item.description || '');
    setContentText(item.contentText || '');
    setFileName(item.fileName || '');
    setQuestionsList(Array.isArray(item.questions) ? item.questions : []);
  };

  const gradeItems = items.filter((i) => i.stage === teacherSelectedGrade);
  const gradeSolutions = solutions.filter((s) => s.stage === teacherSelectedGrade);

  return (
    <div className="space-y-6">
      {/* التحكم في تفعيل وإلغاء تفعيل الصفوف الستة */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div>
          <h2 className="text-xl font-black text-slate-100">
            إدارة الصفوف الستة — {INSTRUCTOR_NAME}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            يمكنك تفعيل أو إلغاء تفعيل أي صف من الصفوف الستة واختيار الصف لإدارة رمزه ومحتواه.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SIX_GRADES.map((g) => {
            const isSelected = teacherSelectedGrade === g.label;
            const isEnabled = gradeEnabled[g.key] !== false;
            return (
              <div
                key={g.key}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-2 ${
                  isSelected
                    ? 'bg-slate-950 border-amber-500'
                    : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setTeacherSelectedGrade(g.label)}
                  className="text-right flex-1 cursor-pointer"
                >
                  <p className="text-sm font-black text-slate-100">{g.label}</p>
                  <p className="text-[11px] font-mono text-amber-400">{gradeCodes[g.key]}</p>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleGradeEnabled(g.key, g.label)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1 space-x-reverse cursor-pointer ${
                    isEnabled
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{isEnabled ? 'مفعّل' : 'إلغاء التفعيل'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* رمز الصف ومشاركته مع الطلاب عبر منصات التواصل */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-black text-slate-100">
              رمز الانضمام ومشاركته لطلاب ({activeGradeObj.label})
            </h3>
            <p className="text-xs text-slate-400">
              الرمز لا يُعرض تلقائياً للتلميذ؛ أرسله أنت للطلاب ليكتبوه يدوياً عند الدخول.
            </p>
          </div>
          <span className="text-xs font-bold text-amber-400">{INSTRUCTOR_NAME}</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm font-mono uppercase text-amber-300 focus:outline-none focus:border-amber-500"
            placeholder="رمز الصف..."
          />
          <button
            type="button"
            onClick={handleSaveGradeCode}
            className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
          >
            حفظ رمز الصف
          </button>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed">
          {shareMessage}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleCopy(currentCode, setCopiedCode, 'تم نسخ رمز الصف')}
            className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-bold flex items-center space-x-1.5 space-x-reverse cursor-pointer"
          >
            {copiedCode ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>{copiedCode ? 'تم نسخ الرمز' : 'نسخ الرمز'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy(shareMessage, setCopiedMsg, 'تم نسخ رسالة الدعوة للطلاب')}
            className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-bold flex items-center space-x-1.5 space-x-reverse cursor-pointer"
          >
            {copiedMsg ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>{copiedMsg ? 'تم نسخ الرسالة' : 'نسخ رسالة الدعوة'}</span>
          </button>

          <button
            type="button"
            onClick={() => openSharePlatform('whatsapp')}
            className="px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center space-x-1.5 space-x-reverse cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>واتساب</span>
          </button>

          <button
            type="button"
            onClick={() => openSharePlatform('telegram')}
            className="px-3.5 py-2 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center space-x-1.5 space-x-reverse cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>تيليجرام</span>
          </button>
        </div>
      </div>

      {/* رفع وتعديل الكتب والتدريبات والامتحانات والتقييمات */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSaveItem}
          className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-slate-100">
              {editingId ? 'تعديل عنصر مرفوع' : `إضافة محتوى جديد إلى (${teacherSelectedGrade})`}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-rose-400 font-bold cursor-pointer"
              >
                إلغاء التعديل
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'book', label: 'كتاب' },
              { id: 'training', label: 'تدريب' },
              { id: 'exam', label: 'امتحان' },
              { id: 'evaluation', label: 'تقييم' }
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  category === c.id
                    ? 'bg-amber-500 text-slate-950 border-amber-500'
                    : 'bg-slate-950 text-slate-300 border-slate-800'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">العنوان</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: الوحدة الأولى — خواص المادة والأرض"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">وصف مختصر</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="وصف للكتاب أو التدريب أو الامتحان أو التقييم..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              رفع / إرفاق ملف للمدرس فقط (اختياري)
            </label>
            <input
              type="file"
              onChange={handleFileChange}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 file:ml-3 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-amber-500/15 file:text-amber-300 file:font-bold"
            />
            {fileName && (
              <p className="text-[11px] text-cyan-300 mt-1 font-mono">الملف المحدد: {fileName}</p>
            )}
          </div>

          {category === 'book' ? (
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                محتوى / ملخص الكتاب
              </label>
              <textarea
                rows={4}
                value={contentText}
                onChange={(e) => setContentText(e.target.value)}
                placeholder="اكتب شرح الكتاب أو ملاحظات الدرس هنا..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-amber-500"
              />
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <p className="text-xs font-bold text-amber-400">
                إضافة أسئلة اختيار من متعدد ليحلها التلميذ ويُقيّم مستواه ({questionsList.length}{' '}
                أسئلة مضافة)
              </p>
              <input
                type="text"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="اكتب نص السؤال..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100"
              />
              <input
                type="text"
                value={optionsText}
                onChange={(e) => setOptionsText(e.target.value)}
                placeholder="الخيارات مفصولة بفاصلة: خيار ١، خيار ٢، خيار ٣"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100"
              />
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs text-slate-300 flex items-center space-x-2 space-x-reverse">
                  <span>رقم الإجابة الصحيحة (يبدأ من 0):</span>
                  <input
                    type="number"
                    min="0"
                    value={correctOptionIdx}
                    onChange={(e) => setCorrectOptionIdx(e.target.value)}
                    className="w-16 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs text-amber-300"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleAddQuestion}
                  className="px-3.5 py-1.5 rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center space-x-1 space-x-reverse cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة سؤال</span>
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm cursor-pointer"
          >
            {editingId ? 'حفظ التعديلات' : 'نشر المحتوى للصف'}
          </button>
        </form>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-black text-slate-100">
              العناصر المرفوعة لـ ({teacherSelectedGrade})
            </h3>
            <p className="text-xs text-slate-400">يمكنك تعديل أو حذف أي عنصر أضفته.</p>
          </div>

          {gradeItems.length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-950 p-4 rounded-2xl border border-slate-800">
              لا توجد عناصر مضافة لهذا الصف بعد.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto">
              {gradeItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-100 truncate">{item.title}</p>
                    <p className="text-[11px] text-amber-400">
                      {item.category} • {item.questions?.length || 0} أسئلة
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditItem(item)}
                      className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 cursor-pointer"
                      title="تعديل"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      className="p-2 rounded-xl bg-slate-900 hover:bg-rose-950/70 text-rose-300 cursor-pointer"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-slate-800 space-y-2.5">
            <h4 className="text-xs font-black text-slate-200">
              حلول التلاميذ في ({teacherSelectedGrade})
            </h4>
            {gradeSolutions.length === 0 ? (
              <p className="text-xs text-slate-500">لا توجد حلول مسجلة لهذا الصف حتى الآن.</p>
            ) : (
              <div className="space-y-2 max-h-44 overflow-y-auto">
                {gradeSolutions.map((sol) => (
                  <div
                    key={sol.id}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <span className="text-slate-200 font-bold truncate ml-2">
                      {sol.studentName} — {sol.activityTitle}
                    </span>
                    <span className="font-mono font-bold text-amber-400 shrink-0">{sol.score}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <OstoraIntegratedScienceApp />
    </ErrorBoundary>
  );
}