import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  Users,
  Download,
  LogOut,
  Globe,
  CheckCircle2,
  XCircle,
  Clock,
  Zap,
  Search,
  AlertTriangle,
  TrendingUp,
  Store,
  DollarSign,
  Eye,
  EyeOff,
  Edit3,
  MessageSquare,
  X,
  UserCheck,
  Menu,
  Sun,
  Moon,
  RotateCcw,
  Trash2,
  Mail,
  Lock
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';

// ==========================================
// 0. FIREBASE CONFIGURATION
// ==========================================

const firebaseConfig = {
  apiKey: "AIzaSyATBiNbf7QASfljI4MqhX4YR4Vpm31SgRw",
  authDomain: "achar-orders.firebaseapp.com",
  projectId: "achar-orders",
  storageBucket: "achar-orders.firebasestorage.app",
  messagingSenderId: "399341530761",
  appId: "1:399341530761:web:0db4f4b309c68d6833a058",
  measurementId: "G-QXB7JG3HC6"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

// ==========================================
// 1. CONSTANTS & CONFIGURATION
// ==========================================

const BRAND_BRANCHES = {
  'Achar Chefna': ['Jahra', 'Qurain', 'Salwa', 'Ardhiya', 'Hawally', 'Khaitan'],
  'Single Patty': ['Single Patty Al Zahraa']
};

const ORDER_SOURCES = [
  { id: 'Aggregator', en: 'Aggregator (Talabat / Keeta / Deliveroo / Cari)', ar: 'أجريجيتور (طلبات / كيتا / ديليفرو / كاري)' },
  { id: 'Direct / Call Center', en: 'Direct / Call Center', ar: 'مباشر / كول سنتر' },
  { id: 'Branch Request', en: 'Branch Request', ar: 'طلب من الفرع' }
];

const ORDER_STAGES = [
  { id: 'Before Prep', en: 'Before Prep', ar: 'قبل التحضير' },
  { id: 'In Prep', en: 'In Prep', ar: 'أثناء التحضير' },
  { id: 'Out for Delivery', en: 'Out for Delivery', ar: 'خرج مع الدليفري' }
];

const CANCELLATION_REASONS = [
  { id: 'Late Delivery', en: 'Late Delivery', ar: 'تأخير التوصيل' },
  { id: 'Item Out of Stock', en: 'Item Out of Stock', ar: 'صنف غير متاح' },
  { id: 'Wrong Order', en: 'Wrong Order', ar: 'خطأ أوردر' },
  { id: 'Customer Request', en: 'Customer Request', ar: 'طلب العميل' },
  { id: 'No Answer', en: 'No Answer', ar: 'لا يوجد رد' },
  { id: 'Aggregator Issue', en: 'Aggregator Issue', ar: 'مشكلة من الأجريجيتور' }
];

const ROOT_CAUSES = [
  { id: 'Customer', en: 'Customer', ar: 'العميل' },
  { id: 'Branch', en: 'Branch', ar: 'الفرع' },
  { id: 'Delivery', en: 'Delivery', ar: 'الدليفري' },
  { id: 'Call Center (Agent)', en: 'Call Center (Agent)', ar: 'الكول سنتر (الإيجنت)' },
  { id: 'System', en: 'System', ar: 'السيستم' },
  { id: 'Aggregator', en: 'Aggregator', ar: 'الأجريجيتور' }
];

const REFUND_STATUSES = [
  { id: 'N/A', en: 'N/A', ar: 'لا يوجد' },
  { id: 'Pending', en: 'Pending', ar: 'قيد التنفيذ' },
  { id: 'Refunded', en: 'Refunded', ar: 'تم الاسترجاع' }
];

const INITIAL_USERS = [
  { id: 'u1', name: 'Ahmed Hassan', nameAr: 'أحمد حسن', role: 'Agent', email: 'ahmed@callcenter.kw', password: '123456', avatar: 'AH' },
  { id: 'u2', name: 'Sara Al-Mutairi', nameAr: 'سارة المطيري', role: 'Agent', email: 'sara@callcenter.kw', password: '123456', avatar: 'SM' },
  { id: 'u3', name: 'Omar Khaled', nameAr: 'عمر خالد', role: 'Team Leader', email: 'omar.tl@callcenter.kw', password: '123456', avatar: 'OK' },
  { id: 'u4', name: 'Fatima Al-Ali', nameAr: 'فاطمة العلي', role: 'Supervisor', email: 'fatima.sup@callcenter.kw', password: '123456', avatar: 'FA' }
];

const INITIAL_ORDERS = [
  {
    id: 'ORD-90412',
    brand: 'Achar Chefna',
    branch: 'Hawally',
    source: 'Aggregator',
    aggregatorName: 'Talabat',
    value: 14.500,
    stage: 'In Prep',
    reason: 'Item Out of Stock',
    rootCause: 'Branch',
    refundStatus: 'Refunded',
    status: 'Logged (Auto-Approved)',
    agentId: 'u1',
    agentName: 'Ahmed Hassan',
    date: '2026-12-23T14:20:00',
    notes: 'Talabat notified us that Spicy Chicken Achar was out of stock.',
    coachingNotes: ''
  },
  {
    id: 'ORD-90415',
    brand: 'Single Patty',
    branch: 'Single Patty Al Zahraa',
    source: 'Direct / Call Center',
    aggregatorName: '',
    value: 18.250,
    stage: 'Out for Delivery',
    reason: 'Late Delivery',
    rootCause: 'Delivery',
    refundStatus: 'Pending',
    status: 'Pending Approval',
    agentId: 'u1',
    agentName: 'Ahmed Hassan',
    date: '2026-12-23T15:10:00',
    notes: 'Driver delayed over 45 mins due to traffic in Al Zahraa.',
    coachingNotes: ''
  },
  {
    id: 'ORD-90418',
    brand: 'Achar Chefna',
    branch: 'Jahra',
    source: 'Branch Request',
    aggregatorName: '',
    value: 9.750,
    stage: 'Before Prep',
    reason: 'Item Out of Stock',
    rootCause: 'Branch',
    refundStatus: 'N/A',
    status: 'Approved',
    agentId: 'u2',
    agentName: 'Sara Al-Mutairi',
    date: '2026-12-23T12:45:00',
    notes: 'Branch called requesting cancellation for missing bread stock.',
    coachingNotes: 'Verified with branch manager.'
  },
  {
    id: 'ORD-90421',
    brand: 'Achar Chefna',
    branch: 'Qurain',
    source: 'Aggregator',
    aggregatorName: 'Keeta',
    value: 22.000,
    stage: 'Out for Delivery',
    reason: 'No Answer',
    rootCause: 'Customer',
    refundStatus: 'N/A',
    status: 'Logged (Auto-Approved)',
    agentId: 'u2',
    agentName: 'Sara Al-Mutairi',
    date: '2026-12-22T20:15:00',
    notes: 'Keeta rider waited 15 mins; customer did not answer.',
    coachingNotes: ''
  },
  {
    id: 'ORD-90424',
    brand: 'Achar Chefna',
    branch: 'Salwa',
    source: 'Direct / Call Center',
    aggregatorName: '',
    value: 11.500,
    stage: 'Before Prep',
    reason: 'Wrong Order',
    rootCause: 'Call Center (Agent)',
    refundStatus: 'Refunded',
    status: 'Rejected',
    agentId: 'u1',
    agentName: 'Ahmed Hassan',
    date: '2026-12-22T18:30:00',
    notes: 'Agent entered wrong branch initially.',
    coachingNotes: 'Double check address before confirming order.'
  },
  {
    id: 'ORD-90429',
    brand: 'Achar Chefna',
    branch: 'Ardhiya',
    source: 'Aggregator',
    aggregatorName: 'Deliveroo',
    value: 16.000,
    stage: 'Before Prep',
    reason: 'Aggregator Issue',
    rootCause: 'Aggregator',
    refundStatus: 'Refunded',
    status: 'Logged (Auto-Approved)',
    agentId: 'u2',
    agentName: 'Sara Al-Mutairi',
    date: '2026-12-22T16:05:00',
    notes: 'Duplicate order pushed by Deliveroo API.',
    coachingNotes: ''
  },
  {
    id: 'ORD-90433',
    brand: 'Achar Chefna',
    branch: 'Khaitan',
    source: 'Direct / Call Center',
    aggregatorName: '',
    value: 8.500,
    stage: 'In Prep',
    reason: 'Customer Request',
    rootCause: 'Customer',
    refundStatus: 'Pending',
    status: 'Pending Approval',
    agentId: 'u2',
    agentName: 'Sara Al-Mutairi',
    date: '2026-12-23T17:00:00',
    notes: 'Customer changed their mind after 5 minutes.',
    coachingNotes: ''
  },
  {
    id: 'ORD-90437',
    brand: 'Single Patty',
    branch: 'Single Patty Al Zahraa',
    source: 'Aggregator',
    aggregatorName: 'Cari',
    value: 19.750,
    stage: 'In Prep',
    reason: 'Late Delivery',
    rootCause: 'Delivery',
    refundStatus: 'Refunded',
    status: 'Logged (Auto-Approved)',
    agentId: 'u1',
    agentName: 'Ahmed Hassan',
    date: '2026-12-21T21:10:00',
    notes: 'Cari cancelled due to no available rider nearby.',
    coachingNotes: ''
  },
  {
    id: 'ORD-90440',
    brand: 'Achar Chefna',
    branch: 'Hawally',
    source: 'Branch Request',
    aggregatorName: '',
    value: 13.000,
    stage: 'In Prep',
    reason: 'Wrong Order',
    rootCause: 'Branch',
    refundStatus: 'Refunded',
    status: 'Approved',
    agentId: 'u1',
    agentName: 'Ahmed Hassan',
    date: '2026-12-21T19:40:00',
    notes: 'Branch prepared regular instead of spicy combo; customer cancelled.',
    coachingNotes: 'Escalated to branch supervisor.'
  }
];

// ==========================================
// 2. TRANSLATIONS DICTIONARY (EN / AR)
// ==========================================

const T = {
  en: {
    appName: 'Cancelled Orders System',
    subtitle: 'Achar Chefna & Single Patty — Kuwait Operations',
    loginEmailLabel: 'Email Address',
    loginEmailPlaceholder: 'Enter your work email...',
    loginPasswordLabel: 'Password',
    loginPasswordPlaceholder: 'Enter your password...',
    loginBtn: 'Sign In',
    loginError: 'Invalid email address or password.',
    deleteUser: 'Delete',
    roleAgent: 'Agent',
    roleTL: 'Team Leader',
    roleSup: 'Supervisor',
    navDashboard: 'Dashboard',
    navNewOrder: 'Log Cancelled Order',
    navOrders: 'Orders List',
    navUsers: 'Manage Users',
    logout: 'Switch User',
    kpiTotal: 'Total Cancelled',
    kpiWaste: 'Total Waste (KWD)',
    kpiPending: 'Pending Approval',
    kpiAuto: 'Aggregator Auto-Logged',
    kpiTopBranch: 'Top Cancelled Branch',
    kpiTopReason: 'Top Reason',
    chartBrandBranch: 'Cancellations by Branch',
    chartReason: 'Cancellations by Reason',
    formTitle: 'Log New Cancelled Order',
    formSubtitle: 'Enter order details. Aggregator cancellations are automatically logged without approval.',
    orderId: 'Order ID',
    brand: 'Brand',
    branch: 'Branch',
    source: 'Order Source / Channel',
    aggName: 'Aggregator Name (optional)',
    valueKwd: 'Order Value (KWD)',
    stage: 'Order Stage',
    reason: 'Cancellation Reason',
    rootCause: 'Root Cause',
    refundStatus: 'Refund Status',
    notes: 'Notes',
    submitOrder: 'Submit Cancelled Order',
    autoApproveBadge: 'Auto-Approved (No TL/Supervisor Approval Needed)',
    needsApprovalBadge: 'Requires Team Leader / Supervisor Approval',
    searchPlaceholder: 'Search Order ID, Agent, or Notes...',
    allBrands: 'All Brands',
    allBranches: 'All Branches',
    allStatuses: 'All Statuses',
    allSources: 'All Sources',
    exportCsv: 'Export CSV',
    tableOrder: 'Order ID',
    tableBrandBranch: 'Brand / Branch',
    tableSource: 'Source',
    tableValue: 'Value (KWD)',
    tableReason: 'Reason / Cause',
    tableStatus: 'Status',
    tableAgent: 'Agent',
    tableActions: 'Actions',
    noOrders: 'No cancelled orders match your filters.',
    modalTitle: 'Order Review & Details',
    coachingNotes: 'Coaching Notes (TL / Supervisor)',
    approve: 'Approve',
    reject: 'Reject',
    saveChanges: 'Save Changes',
    addUser: 'Add User',
    userName: 'Full Name',
    userEmail: 'Email',
    userPassword: 'Password',
    userRole: 'Role',
    statusAuto: 'Logged (Auto-Approved)',
    statusPending: 'Pending Approval',
    statusApproved: 'Approved',
    statusRejected: 'Rejected',
    kwd: 'KWD',
    successSubmitAuto: 'Order logged successfully! Status: Logged (Auto-Approved).',
    successSubmitPending: 'Order submitted! Status: Pending Approval.',
    onlyMyOrders: 'Showing only your submitted orders',
    lightMode: 'Light Mode',
    darkMode: 'Dark Mode',
    resetForm: 'Reset Form',
    clearAll: 'Clear Orders'
  },
  ar: {
    appName: 'نظام إدارة الأوردرات الملغاة',
    subtitle: 'أشار شيفنا وسنجل باتي — عمليات الكويت',
    loginEmailLabel: 'البريد الإلكتروني',
    loginEmailPlaceholder: 'أدخل بريدك الإلكتروني...',
    loginPasswordLabel: 'كلمة المرور',
    loginPasswordPlaceholder: 'أدخل كلمة المرور...',
    loginBtn: 'تسجيل الدخول',
    loginError: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    deleteUser: 'حذف',
    roleAgent: 'إيجنت',
    roleTL: 'تيم ليدر',
    roleSup: 'مشرف / أدمن',
    navDashboard: 'لوحة التحليلات',
    navNewOrder: 'تسجيل أوردر ملغي',
    navOrders: 'قائمة الأوردرات',
    navUsers: 'إدارة المستخدمين',
    logout: 'تبديل الحساب',
    kpiTotal: 'إجمالي الأوردرات الملغاة',
    kpiWaste: 'إجمالي الهدر (د.ك)',
    kpiPending: 'بانتظار الموافقة',
    kpiAuto: 'مسجل تلقائياً (أجريجيتور)',
    kpiTopBranch: 'أكثر فرع إلغاءً',
    kpiTopReason: 'أكثر سبب إلغاء',
    chartBrandBranch: 'الإلغاءات حسب الفرع',
    chartReason: 'الإلغاءات حسب السبب',
    formTitle: 'تسجيل أوردر ملغي جديد',
    formSubtitle: 'أدخل تفاصيل الأوردر. طلبات الأجريجيتور تُسجل تلقائياً بدون الحاجة لموافقة التيم ليدر أو المشرف.',
    orderId: 'رقم الأوردر',
    brand: 'البراند',
    branch: 'الفرع',
    source: 'مصدر الأوردر / الإبلاغ',
    aggName: 'اسم الأجريجيتور (اختياري)',
    valueKwd: 'قيمة الأوردر (د.ك)',
    stage: 'مرحلة الإلغاء',
    reason: 'سبب الإلغاء',
    rootCause: 'المسؤولية (Root Cause)',
    refundStatus: 'حالة الاسترجاع',
    notes: 'ملاحظات',
    submitOrder: 'حفظ وتسجيل الأوردر',
    autoApproveBadge: 'موافقة تلقائية (لا يحتاج موافقة تيم ليدر أو مشرف)',
    needsApprovalBadge: 'يتطلب موافقة التيم ليدر أو المشرف',
    searchPlaceholder: 'ابحث برقم الأوردر، الإيجنت، أو الملاحظات...',
    allBrands: 'كل البراندات',
    allBranches: 'كل الفروع',
    allStatuses: 'كل الحالات',
    allSources: 'كل المصادر',
    exportCsv: 'تصدير CSV',
    tableOrder: 'رقم الأوردر',
    tableBrandBranch: 'البراند / الفرع',
    tableSource: 'المصدر',
    tableValue: 'القيمة (د.ك)',
    tableReason: 'السبب / المسؤولية',
    tableStatus: 'الحالة',
    tableAgent: 'الإيجنت',
    tableActions: 'إجراء',
    noOrders: 'لا توجد أوردرات تطابق خيارات البحث.',
    modalTitle: 'مراجعة وتفاصيل الأوردر',
    coachingNotes: 'ملاحظات توجيهية (للتيم ليدر / المشرف)',
    approve: 'موافقة (Approve)',
    reject: 'رفض (Reject)',
    saveChanges: 'حفظ التعديلات',
    addUser: 'إضافة مستخدم',
    userName: 'الاسم الكامل',
    userEmail: 'البريد الإلكتروني',
    userPassword: 'كلمة المرور',
    userRole: 'الصلاحية',
    statusAuto: 'مسجل (موافقة تلقائية)',
    statusPending: 'بانتظار الموافقة',
    statusApproved: 'تمت الموافقة',
    statusRejected: 'مرفوض',
    kwd: 'د.ك',
    successSubmitAuto: 'تم تسجيل الأوردر بنجاح! الحالة: مسجل (موافقة تلقائية).',
    successSubmitPending: 'تم إرسال الأوردر بنجاح! الحالة: بانتظار الموافقة.',
    onlyMyOrders: 'يتم عرض الأوردرات التي قمت بتسجيلها فقط',
    lightMode: 'الوضع النهاري',
    darkMode: 'الوضع الليلي',
    resetForm: 'إعادة تعيين',
    clearAll: 'مسح الأوردرات'
  }
};

// ==========================================
// 3. HELPER COMPONENTS
// ==========================================

const AcharChefnaLogo = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-10 h-10',
    md: 'w-16 h-16',
    lg: 'w-28 h-28'
  };
  return (
    <div
      className={`${sizes[size] || sizes.md} rounded-2xl overflow-hidden shadow-sm border border-amber-200/70 dark:border-slate-700 shrink-0 ${className}`}
      style={{ backgroundColor: '#FDF0DC' }}
      title="Achar Chefna"
    >
      <svg viewBox="0 0 200 200" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" fill="#FDF0DC" />
        <path
          d="M66 48 C 82 65, 114 66, 128 45 C 122 39, 118 39, 115 43 C 103 55, 83 54, 68 44 C 66 43, 64 45, 66 48 Z"
          fill="#EE3B2B"
        />
        <path
          d="M123 39 C 127 33, 131 28, 136 25 C 138 27, 136 30, 131 35 C 129 37, 127 40, 126 42 Z"
          fill="#1B7F4E"
        />
        <path
          d="M116 40 C 121 38, 126 39, 129 44 C 127 48, 123 50, 120 49 C 119 45, 118 42, 116 40 Z"
          fill="#1B7F4E"
        />
        <path d="M10 83 L38 71" stroke="#14110F" strokeWidth="4.5" strokeLinecap="round" />
        <text
          x="100"
          y="128"
          textAnchor="middle"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="900"
          fontStyle="italic"
          fontSize="48"
          letterSpacing="1"
          fill="#14110F"
        >
          ACHAR
        </text>
        <text
          x="104"
          y="164"
          textAnchor="middle"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="700"
          fontStyle="italic"
          fontSize="30"
          fill="#1B7F4E"
        >
          chefna
        </text>
      </svg>
    </div>
  );
};

const StatusBadge = ({ status, lang }) => {
  const t = T[lang];
  if (status === 'Logged (Auto-Approved)') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800 whitespace-nowrap">
        <Zap className="w-3.5 h-3.5" />
        {t.statusAuto}
      </span>
    );
  }
  if (status === 'Approved') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5" />
        {t.statusApproved}
      </span>
    );
  }
  if (status === 'Pending Approval') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5" />
        {t.statusPending}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800 whitespace-nowrap">
      <XCircle className="w-3.5 h-3.5" />
      {t.statusRejected}
    </span>
  );
};

// ==========================================
// 4. MAIN APP COMPONENT
// ==========================================

export default function App() {
  const [lang, setLang] = useState('en');
  const [darkMode, setDarkMode] = useState(true);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(null);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [activeTab, setActiveTab] = useState('orders');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [toast, setToast] = useState(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBrand, setFilterBrand] = useState('All');
  const [filterBranch, setFilterBranch] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterSource, setFilterSource] = useState('All');

  // Review Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalRootCause, setModalRootCause] = useState('');
  const [modalCoachingNotes, setModalCoachingNotes] = useState('');

  // New Order Form State
  const [formData, setFormData] = useState({
    id: `ORD-${Math.floor(90500 + Math.random() * 400)}`,
    brand: 'Achar Chefna',
    branch: 'Jahra',
    source: 'Aggregator',
    aggregatorName: 'Talabat',
    value: '',
    stage: 'Before Prep',
    reason: 'Item Out of Stock',
    rootCause: 'Branch',
    refundStatus: 'N/A',
    notes: ''
  });

  // New User Form State
  const [newUser, setNewUser] = useState({ name: '', nameAr: '', email: '', password: '', role: 'Agent' });
  const [showNewUserPassword, setShowNewUserPassword] = useState(false);

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const t = T[lang];
  const isRtl = lang === 'ar';

  useEffect(() => {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [isRtl, lang]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Real-time sync with Firestore (users collection)
  useEffect(() => {
    const usersCol = collection(db, 'users');
    const unsubscribe = onSnapshot(
      usersCol,
      (snapshot) => {
        if (snapshot.empty) {
          INITIAL_USERS.forEach((u) => {
            setDoc(doc(db, 'users', u.id), u).catch((err) =>
              console.error('Seed user error:', err)
            );
          });
          setUsers(INITIAL_USERS);
        } else {
          const list = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
          setUsers(list);
        }
      },
      (err) => console.error('Firestore users listener error:', err)
    );
    return () => unsubscribe();
  }, []);

  // Real-time sync with Firestore (orders collection)
  useEffect(() => {
    const ordersCol = collection(db, 'orders');
    const unsubscribe = onSnapshot(
      ordersCol,
      (snapshot) => {
        if (snapshot.empty) {
          INITIAL_ORDERS.forEach((o) => {
            const docId = o.docId || o.id;
            setDoc(doc(db, 'orders', docId), { ...o, docId }).catch((err) =>
              console.error('Seed order error:', err)
            );
          });
          setOrders(INITIAL_ORDERS);
        } else {
          const list = snapshot.docs
            .map((d) => ({ ...d.data(), docId: d.id }))
            .sort((a, b) => new Date(b.date) - new Date(a.date));
          setOrders(list);
        }
      },
      (err) => console.error('Firestore orders listener error:', err)
    );
    return () => unsubscribe();
  }, []);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleEmailLogin = (e) => {
    e.preventDefault();
    const matchedUser = users.find(
      (u) =>
        u.email.toLowerCase() === loginEmail.trim().toLowerCase() &&
        u.password === loginPassword
    );
    if (matchedUser) {
      setCurrentUser(matchedUser);
      setLoginEmail('');
      setLoginPassword('');
      setLoginError('');
      setActiveTab(matchedUser.role === 'Agent' ? 'orders' : 'dashboard');
    } else {
      setLoginError(t.loginError);
    }
  };

  const handleBrandChange = (newBrand) => {
    setFormData((prev) => ({
      ...prev,
      brand: newBrand,
      branch: BRAND_BRANCHES[newBrand][0]
    }));
  };

  const handleDeleteUser = async (userId) => {
    if (currentUser && userId === currentUser.id) {
      showToast(
        lang === 'ar'
          ? 'لا يمكنك حذف الحساب الذي تستخدمه حالياً.'
          : 'You cannot delete the currently logged-in account.',
        'error'
      );
      return;
    }
    try {
      await deleteDoc(doc(db, 'users', userId));
      showToast(lang === 'ar' ? 'تم حذف المستخدم بنجاح.' : 'User deleted successfully.');
    } catch (err) {
      console.error('Delete user error:', err);
      showToast(lang === 'ar' ? 'حدث خطأ أثناء حذف المستخدم.' : 'Failed to delete user.', 'error');
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!formData.id.trim() || !formData.value || Number(formData.value) <= 0) {
      showToast(lang === 'ar' ? 'يرجى إدخال رقم الأوردر وقيمة صحيحة.' : 'Please enter a valid Order ID and Value.', 'error');
      return;
    }

    const isAggregator = formData.source === 'Aggregator';
    const newStatus = isAggregator ? 'Logged (Auto-Approved)' : 'Pending Approval';
    const docId = `${formData.id.trim().replace(/[/\\#?]/g, '_')}_${Date.now()}`;

    const newOrder = {
      id: formData.id.trim(),
      docId,
      brand: formData.brand,
      branch: formData.branch,
      source: formData.source,
      aggregatorName: isAggregator ? formData.aggregatorName : '',
      value: parseFloat(formData.value),
      stage: formData.stage,
      reason: formData.reason,
      rootCause: formData.rootCause,
      refundStatus: formData.refundStatus,
      status: newStatus,
      agentId: currentUser.id,
      agentName: currentUser.name,
      date: new Date().toISOString(),
      notes: formData.notes,
      coachingNotes: ''
    };

    try {
      await setDoc(doc(db, 'orders', docId), newOrder);
      showToast(isAggregator ? t.successSubmitAuto : t.successSubmitPending, 'success');

      setFormData({
        id: `ORD-${Math.floor(90500 + Math.random() * 400)}`,
        brand: 'Achar Chefna',
        branch: 'Jahra',
        source: 'Aggregator',
        aggregatorName: 'Talabat',
        value: '',
        stage: 'Before Prep',
        reason: 'Item Out of Stock',
        rootCause: 'Branch',
        refundStatus: 'N/A',
        notes: ''
      });

      setActiveTab('orders');
    } catch (err) {
      console.error('Submit order error:', err);
      showToast(lang === 'ar' ? 'حدث خطأ أثناء حفظ الأوردر.' : 'Failed to save order.', 'error');
    }
  };

  const handleResetForm = () => {
    setFormData({
      id: `ORD-${Math.floor(90500 + Math.random() * 400)}`,
      brand: 'Achar Chefna',
      branch: 'Jahra',
      source: 'Aggregator',
      aggregatorName: 'Talabat',
      value: '',
      stage: 'Before Prep',
      reason: 'Item Out of Stock',
      rootCause: 'Branch',
      refundStatus: 'N/A',
      notes: ''
    });
  };

  const openModal = (order) => {
    setSelectedOrder(order);
    setModalRootCause(order.rootCause);
    setModalCoachingNotes(order.coachingNotes || '');
  };

  const handleUpdateOrder = async (newStatus) => {
    if (!selectedOrder) return;
    const targetDocId = selectedOrder.docId || selectedOrder.id;
    try {
      await updateDoc(doc(db, 'orders', targetDocId), {
        status: newStatus || selectedOrder.status,
        rootCause: modalRootCause,
        coachingNotes: modalCoachingNotes
      });
      setSelectedOrder(null);
      showToast(lang === 'ar' ? 'تم تحديث حالة الأوردر بنجاح.' : 'Order updated successfully.');
    } catch (err) {
      console.error('Update order error:', err);
      showToast(lang === 'ar' ? 'حدث خطأ أثناء تحديث الأوردر.' : 'Failed to update order.', 'error');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!newUser.name.trim() || !newUser.email.trim() || !newUser.password.trim()) return;
    const initials = newUser.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const userId = `u${Date.now()}`;
    const userObj = {
      id: userId,
      name: newUser.name.trim(),
      nameAr: newUser.nameAr.trim() || newUser.name.trim(),
      email: newUser.email.trim(),
      password: newUser.password.trim(),
      role: newUser.role,
      avatar: initials
    };
    try {
      await setDoc(doc(db, 'users', userId), userObj);
      setNewUser({ name: '', nameAr: '', email: '', password: '', role: 'Agent' });
      showToast(lang === 'ar' ? 'تم إضافة المستخدم ومزامنته.' : 'User added and synced.');
    } catch (err) {
      console.error('Add user error:', err);
      showToast(lang === 'ar' ? 'حدث خطأ أثناء إضافة المستخدم.' : 'Failed to add user.', 'error');
    }
  };

  const handleClearAllOrders = async () => {
    try {
      await Promise.all(
        orders.map((o) => deleteDoc(doc(db, 'orders', o.docId || o.id)))
      );
      setShowClearConfirm(false);
      showToast(lang === 'ar' ? 'تم مسح جميع الأوردرات بنجاح.' : 'All orders have been cleared.');
    } catch (err) {
      console.error('Clear orders error:', err);
      showToast(lang === 'ar' ? 'حدث خطأ أثناء مسح الأوردرات.' : 'Failed to clear orders.', 'error');
    }
  };

  const availableBranchesForFilter = useMemo(() => {
    if (filterBrand === 'All') {
      return Object.values(BRAND_BRANCHES).flat();
    }
    return BRAND_BRANCHES[filterBrand] || [];
  }, [filterBrand]);

  const roleScopedOrders = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'Agent') {
      return orders.filter((o) => o.agentId === currentUser.id);
    }
    return orders;
  }, [orders, currentUser]);

  const filteredOrders = useMemo(() => {
    return roleScopedOrders.filter((o) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        o.id.toLowerCase().includes(q) ||
        o.agentName.toLowerCase().includes(q) ||
        (o.notes && o.notes.toLowerCase().includes(q)) ||
        o.branch.toLowerCase().includes(q);
      const matchBrand = filterBrand === 'All' || o.brand === filterBrand;
      const matchBranch = filterBranch === 'All' || o.branch === filterBranch;
      const matchStatus = filterStatus === 'All' || o.status === filterStatus;
      const matchSource = filterSource === 'All' || o.source === filterSource;
      return matchSearch && matchBrand && matchBranch && matchStatus && matchSource;
    });
  }, [roleScopedOrders, searchQuery, filterBrand, filterBranch, filterStatus, filterSource]);

  const analytics = useMemo(() => {
    const sourceData = currentUser?.role === 'Agent' ? roleScopedOrders : orders;
    const total = sourceData.length;
    const waste = sourceData.reduce((acc, o) => acc + o.value, 0);
    const pending = sourceData.filter((o) => o.status === 'Pending Approval').length;
    const autoLogged = sourceData.filter((o) => o.status === 'Logged (Auto-Approved)').length;

    const branchCounts = {};
    const reasonCounts = {};

    sourceData.forEach((o) => {
      branchCounts[o.branch] = (branchCounts[o.branch] || 0) + 1;
      reasonCounts[o.reason] = (reasonCounts[o.reason] || 0) + 1;
    });

    const sortedBranches = Object.entries(branchCounts).sort((a, b) => b[1] - a[1]);
    const sortedReasons = Object.entries(reasonCounts).sort((a, b) => b[1] - a[1]);

    return {
      total,
      waste,
      pending,
      autoLogged,
      topBranch: sortedBranches[0]?.[0] || '-',
      topBranchCount: sortedBranches[0]?.[1] || 0,
      topReason: sortedReasons[0]?.[0] || '-',
      topReasonCount: sortedReasons[0]?.[1] || 0,
      branchStats: sortedBranches,
      reasonStats: sortedReasons
    };
  }, [orders, roleScopedOrders, currentUser]);

  const exportToCSV = () => {
    const headers = [
      'Order ID',
      'Date',
      'Brand',
      'Branch',
      'Source',
      'Aggregator',
      'Value (KWD)',
      'Stage',
      'Reason',
      'Root Cause',
      'Refund Status',
      'Status',
      'Agent',
      'Notes',
      'Coaching Notes'
    ];
    const rows = filteredOrders.map((o) => [
      o.id,
      new Date(o.date).toLocaleString(),
      o.brand,
      o.branch,
      o.source,
      o.aggregatorName || '',
      o.value.toFixed(3),
      o.stage,
      o.reason,
      o.rootCause,
      o.refundStatus,
      o.status,
      o.agentName,
      `"${(o.notes || '').replace(/"/g, '""')}"`,
      `"${(o.coachingNotes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cancelled_orders_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(lang === 'ar' ? 'تم تصدير ملف CSV بنجاح.' : 'CSV exported successfully.');
  };

  const getLabel = (list, id) => {
    const item = list.find((i) => i.id === id);
    return item ? item[lang] : id;
  };

  // ==========================================
  // 5. LOGIN VIEW
  // ==========================================
  if (!currentUser) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300">
          <header className="w-full px-6 py-4 flex justify-between items-center border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors">
            <div className="flex items-center gap-3">
              <AcharChefnaLogo size="sm" />
              <div>
                <h1 className="font-extrabold text-lg leading-tight flex items-center gap-2">
                  <span>Achar Chefna</span>
                  <span className="text-xs font-semibold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-full border border-teal-200 dark:border-teal-800">
                    {t.appName}
                  </span>
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDarkMode(!darkMode)}
                title={darkMode ? t.lightMode : t.darkMode}
                className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 transition"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-semibold transition"
              >
                <Globe className="w-4 h-4 text-teal-600" />
                {lang === 'ar' ? 'English' : 'عربي'}
              </button>
            </div>
          </header>

          <main className="flex-1 flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-xl">
              <div className="text-center mb-8 flex flex-col items-center">
                <AcharChefnaLogo size="lg" className="mb-4 shadow-md" />
                <h2 className="text-2xl font-extrabold tracking-tight mb-1">{t.appName}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t.subtitle}</p>
              </div>

              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                    {t.loginEmailLabel}
                  </label>
                  <div className="relative">
                    <Mail className={`w-4 h-4 text-slate-400 absolute top-3.5 ${isRtl ? 'right-3.5' : 'left-3.5'}`} />
                    <input
                      type="email"
                      required
                      placeholder={t.loginEmailPlaceholder}
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value);
                        if (loginError) setLoginError('');
                      }}
                      className={`w-full py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition ${
                        isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                    {t.loginPasswordLabel}
                  </label>
                  <div className="relative">
                    <Lock className={`w-4 h-4 text-slate-400 absolute top-3.5 ${isRtl ? 'right-3.5' : 'left-3.5'}`} />
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      placeholder={t.loginPasswordPlaceholder}
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        if (loginError) setLoginError('');
                      }}
                      className={`w-full py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition ${
                        isRtl ? 'pr-10 pl-10' : 'pl-10 pr-10'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      className={`p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute top-2.5 ${
                        isRtl ? 'left-3' : 'right-3'
                      }`}
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{loginError}</p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm transition shadow-sm"
                >
                  {t.loginBtn}
                </button>
              </form>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ==========================================
  // 6. AUTHENTICATED APPLICATION SHELL
  // ==========================================
  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-300">
        {/* Toast Notification */}
        {toast && (
          <div
            className={`fixed bottom-6 ${isRtl ? 'left-6' : 'right-6'} z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold text-white flex items-center gap-2 ${
              toast.type === 'error' ? 'bg-rose-600' : 'bg-teal-700'
            }`}
          >
            {toast.type === 'error' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            {toast.msg}
          </div>
        )}

        {/* Sidebar (Desktop) */}
        <aside className="hidden lg:flex w-64 flex-col bg-white dark:bg-slate-900 border-e border-slate-200 dark:border-slate-800 shrink-0">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <AcharChefnaLogo size="sm" />
            <div className="min-w-0">
              <h1 className="font-extrabold text-sm truncate">Achar Chefna</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{t.appName}</p>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-1.5">
            {currentUser.role !== 'Agent' && (
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  activeTab === 'dashboard'
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                {t.navDashboard}
              </button>
            )}

            <button
              onClick={() => setActiveTab('new')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                activeTab === 'new'
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              {t.navNewOrder}
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                activeTab === 'orders'
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              {t.navOrders}
            </button>

            {currentUser.role === 'Supervisor' && (
              <button
                onClick={() => setActiveTab('users')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  activeTab === 'users'
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Users className="w-4 h-4" />
                {t.navUsers}
              </button>
            )}
          </nav>

          <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-3 px-2">
              <div className="w-9 h-9 rounded-lg bg-teal-700 text-white font-bold flex items-center justify-center text-xs shrink-0">
                {currentUser.avatar}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm truncate">{isRtl ? currentUser.nameAr : currentUser.name}</p>
                <p className="text-[11px] text-slate-500 truncate">
                  {currentUser.role === 'Agent' ? t.roleAgent : currentUser.role === 'Team Leader' ? t.roleTL : t.roleSup}
                </p>
              </div>
            </div>
            <button
              onClick={() => setCurrentUser(null)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t.logout}
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 lg:px-6 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h2 className="font-extrabold text-base lg:text-lg truncate">
                {activeTab === 'dashboard' && t.navDashboard}
                {activeTab === 'new' && t.navNewOrder}
                {activeTab === 'orders' && t.navOrders}
                {activeTab === 'users' && t.navUsers}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {activeTab === 'orders' && (
                <>
                  <button
                    onClick={exportToCSV}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold transition"
                  >
                    <Download className="w-3.5 h-3.5 text-teal-600" />
                    <span className="hidden sm:inline">{t.exportCsv}</span>
                  </button>
                  {currentUser.role === 'Supervisor' && (
                    <button
                      onClick={() => setShowClearConfirm(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-xs font-semibold text-rose-600 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t.clearAll}</span>
                    </button>
                  )}
                </>
              )}

              <button
                onClick={() => setDarkMode(!darkMode)}
                title={darkMode ? t.lightMode : t.darkMode}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 transition"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold transition"
              >
                <Globe className="w-4 h-4 text-teal-600" />
                {lang === 'ar' ? 'EN' : 'عربي'}
              </button>
            </div>
          </header>

          {/* Mobile Menu Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-4 space-y-2">
              {currentUser.role !== 'Agent' && (
                <button
                  onClick={() => {
                    setActiveTab('dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  {t.navDashboard}
                </button>
              )}
              <button
                onClick={() => {
                  setActiveTab('new');
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <PlusCircle className="w-4 h-4" />
                {t.navNewOrder}
              </button>
              <button
                onClick={() => {
                  setActiveTab('orders');
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ClipboardList className="w-4 h-4" />
                {t.navOrders}
              </button>
              {currentUser.role === 'Supervisor' && (
                <button
                  onClick={() => {
                    setActiveTab('users');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Users className="w-4 h-4" />
                  {t.navUsers}
                </button>
              )}
              <button
                onClick={() => setCurrentUser(null)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <LogOut className="w-4 h-4" />
                {t.logout}
              </button>
            </div>
          )}

          <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
            {/* ---------------- DASHBOARD TAB ---------------- */}
            {activeTab === 'dashboard' && currentUser.role !== 'Agent' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-2">
                      <span>{t.kpiTotal}</span>
                      <ClipboardList className="w-4 h-4 text-teal-600" />
                    </div>
                    <p className="text-3xl font-extrabold">{analytics.total}</p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-2">
                      <span>{t.kpiWaste}</span>
                      <DollarSign className="w-4 h-4 text-rose-600" />
                    </div>
                    <p className="text-3xl font-extrabold">
                      {analytics.waste.toFixed(3)} <span className="text-sm font-bold text-slate-500">{t.kwd}</span>
                    </p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-2">
                      <span>{t.kpiPending}</span>
                      <Clock className="w-4 h-4 text-amber-500" />
                    </div>
                    <p className="text-3xl font-extrabold text-amber-600">{analytics.pending}</p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-2">
                      <span>{t.kpiAuto}</span>
                      <Zap className="w-4 h-4 text-emerald-600" />
                    </div>
                    <p className="text-3xl font-extrabold text-emerald-600">{analytics.autoLogged}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                      <Store className="w-4 h-4 text-teal-600" />
                      {t.chartBrandBranch}
                    </h3>
                    <div className="space-y-3">
                      {analytics.branchStats.length === 0 ? (
                        <p className="text-sm text-slate-400">{t.noOrders}</p>
                      ) : (
                        analytics.branchStats.map(([branch, count]) => {
                          const pct = analytics.total ? Math.round((count / analytics.total) * 100) : 0;
                          return (
                            <div key={branch}>
                              <div className="flex justify-between text-xs font-semibold mb-1">
                                <span>{branch}</span>
                                <span>
                                  {count} ({pct}%)
                                </span>
                              </div>
                              <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-teal-600 rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-amber-500" />
                      {t.chartReason}
                    </h3>
                    <div className="space-y-3">
                      {analytics.reasonStats.length === 0 ? (
                        <p className="text-sm text-slate-400">{t.noOrders}</p>
                      ) : (
                        analytics.reasonStats.map(([reason, count]) => {
                          const pct = analytics.total ? Math.round((count / analytics.total) * 100) : 0;
                          return (
                            <div key={reason}>
                              <div className="flex justify-between text-xs font-semibold mb-1">
                                <span>{getLabel(CANCELLATION_REASONS, reason)}</span>
                                <span>
                                  {count} ({pct}%)
                                </span>
                              </div>
                              <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- NEW ORDER FORM TAB ---------------- */}
            {activeTab === 'new' && (
              <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                <div className="mb-6">
                  <h3 className="font-extrabold text-xl mb-1">{t.formTitle}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{t.formSubtitle}</p>
                  <div className="mt-3">
                    {formData.source === 'Aggregator' ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800">
                        <Zap className="w-4 h-4" />
                        {t.autoApproveBadge}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800">
                        <Clock className="w-4 h-4" />
                        {t.needsApprovalBadge}
                      </span>
                    )}
                  </div>
                </div>

                <form onSubmit={handleSubmitOrder} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1.5">{t.orderId}</label>
                      <input
                        type="text"
                        required
                        value={formData.id}
                        onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1.5">{t.valueKwd}</label>
                      <input
                        type="number"
                        step="0.001"
                        min="0.001"
                        required
                        placeholder="0.000"
                        value={formData.value}
                        onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1.5">{t.brand}</label>
                      <select
                        value={formData.brand}
                        onChange={(e) => handleBrandChange(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      >
                        {Object.keys(BRAND_BRANCHES).map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1.5">{t.branch}</label>
                      <select
                        value={formData.branch}
                        onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      >
                        {BRAND_BRANCHES[formData.brand].map((br) => (
                          <option key={br} value={br}>
                            {br}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1.5">{t.source}</label>
                      <select
                        value={formData.source}
                        onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      >
                        {ORDER_SOURCES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s[lang]}
                          </option>
                        ))}
                      </select>
                    </div>

                    {formData.source === 'Aggregator' && (
                      <div>
                        <label className="block text-xs font-bold mb-1.5">{t.aggName}</label>
                        <select
                          value={formData.aggregatorName}
                          onChange={(e) => setFormData({ ...formData, aggregatorName: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                        >
                          <option value="Talabat">Talabat</option>
                          <option value="Keeta">Keeta</option>
                          <option value="Deliveroo">Deliveroo</option>
                          <option value="Cari">Cari</option>
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold mb-1.5">{t.stage}</label>
                      <select
                        value={formData.stage}
                        onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      >
                        {ORDER_STAGES.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st[lang]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1.5">{t.reason}</label>
                      <select
                        value={formData.reason}
                        onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      >
                        {CANCELLATION_REASONS.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r[lang]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1.5">{t.rootCause}</label>
                      <select
                        value={formData.rootCause}
                        onChange={(e) => setFormData({ ...formData, rootCause: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      >
                        {ROOT_CAUSES.map((rc) => (
                          <option key={rc.id} value={rc.id}>
                            {rc[lang]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1.5">{t.refundStatus}</label>
                      <select
                        value={formData.refundStatus}
                        onChange={(e) => setFormData({ ...formData, refundStatus: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      >
                        {REFUND_STATUSES.map((rf) => (
                          <option key={rf.id} value={rf.id}>
                            {rf[lang]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1.5">{t.notes}</label>
                    <textarea
                      rows={3}
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="submit"
                      className="flex-1 py-3 px-6 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm transition"
                    >
                      {t.submitOrder}
                    </button>
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="inline-flex items-center gap-2 py-3 px-5 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      <RotateCcw className="w-4 h-4" />
                      {t.resetForm}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ---------------- ORDERS LIST TAB ---------------- */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                {currentUser.role === 'Agent' && (
                  <div className="px-4 py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs font-semibold text-teal-800 dark:text-teal-300 flex items-center gap-2">
                    <UserCheck className="w-4 h-4" />
                    {t.onlyMyOrders}
                  </div>
                )}

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div className="relative lg:col-span-1">
                    <Search className={`w-4 h-4 text-slate-400 absolute top-3 ${isRtl ? 'right-3' : 'left-3'}`} />
                    <input
                      type="text"
                      placeholder={t.searchPlaceholder}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`w-full py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                        isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'
                      }`}
                    />
                  </div>

                  <select
                    value={filterBrand}
                    onChange={(e) => {
                      setFilterBrand(e.target.value);
                      setFilterBranch('All');
                    }}
                    className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="All">{t.allBrands}</option>
                    {Object.keys(BRAND_BRANCHES).map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filterBranch}
                    onChange={(e) => setFilterBranch(e.target.value)}
                    className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="All">{t.allBranches}</option>
                    {availableBranchesForFilter.map((br) => (
                      <option key={br} value={br}>
                        {br}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="All">{t.allStatuses}</option>
                    <option value="Logged (Auto-Approved)">{t.statusAuto}</option>
                    <option value="Pending Approval">{t.statusPending}</option>
                    <option value="Approved">{t.statusApproved}</option>
                    <option value="Rejected">{t.statusRejected}</option>
                  </select>

                  <select
                    value={filterSource}
                    onChange={(e) => setFilterSource(e.target.value)}
                    className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="All">{t.allSources}</option>
                    {ORDER_SOURCES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.id}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-start">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="py-3.5 px-4 font-bold text-start">{t.tableOrder}</th>
                          <th className="py-3.5 px-4 font-bold text-start">{t.tableBrandBranch}</th>
                          <th className="py-3.5 px-4 font-bold text-start">{t.tableSource}</th>
                          <th className="py-3.5 px-4 font-bold text-start">{t.tableValue}</th>
                          <th className="py-3.5 px-4 font-bold text-start">{t.tableReason}</th>
                          <th className="py-3.5 px-4 font-bold text-start">{t.tableStatus}</th>
                          <th className="py-3.5 px-4 font-bold text-start">{t.tableAgent}</th>
                          <th className="py-3.5 px-4 font-bold text-center">{t.tableActions}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {filteredOrders.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="py-12 text-center text-slate-400 font-medium">
                              {t.noOrders}
                            </td>
                          </tr>
                        ) : (
                          filteredOrders.map((order) => (
                            <tr key={order.docId || order.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                              <td className="py-3.5 px-4 whitespace-nowrap font-bold">{order.id}</td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="font-semibold">{order.brand}</div>
                                <div className="text-xs text-slate-500">{order.branch}</div>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="font-medium">{order.source}</div>
                                {order.aggregatorName && (
                                  <div className="text-xs text-teal-600 font-semibold">{order.aggregatorName}</div>
                                )}
                              </td>
                              <td className="py-3.5 px-4 font-bold whitespace-nowrap">
                                {order.value.toFixed(3)} {t.kwd}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="font-medium">{getLabel(CANCELLATION_REASONS, order.reason)}</div>
                                <div className="text-xs text-slate-500">{getLabel(ROOT_CAUSES, order.rootCause)}</div>
                              </td>
                              <td className="py-3.5 px-4">
                                <StatusBadge status={order.status} lang={lang} />
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap text-xs font-medium text-slate-600 dark:text-slate-300">
                                {order.agentName}
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <button
                                  onClick={() => openModal(order)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-300 transition"
                                >
                                  {currentUser.role !== 'Agent' && order.status === 'Pending Approval' ? (
                                    <>
                                      <Edit3 className="w-3.5 h-3.5" />
                                      {lang === 'ar' ? 'مراجعة' : 'Review'}
                                    </>
                                  ) : (
                                    <>
                                      <Eye className="w-3.5 h-3.5" />
                                      {lang === 'ar' ? 'عرض' : 'View'}
                                    </>
                                  )}
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- MANAGE USERS TAB (SUPERVISOR) ---------------- */}
            {activeTab === 'users' && currentUser.role === 'Supervisor' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
                  <h3 className="font-bold text-lg mb-4">{t.navUsers}</h3>
                  <div className="space-y-3">
                    {users.map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center justify-between p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-teal-700 text-white font-bold flex items-center justify-center text-sm">
                            {u.avatar}
                          </div>
                          <div>
                            <p className="font-bold text-sm">{isRtl ? u.nameAr : u.name}</p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                            {u.role === 'Agent' ? t.roleAgent : u.role === 'Team Leader' ? t.roleTL : t.roleSup}
                          </span>
                          {u.id !== currentUser.id && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u.id)}
                              title={t.deleteUser}
                              className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent hover:border-rose-200 dark:hover:border-rose-800 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
                  <h3 className="font-bold text-lg mb-4">{t.addUser}</h3>
                  <form onSubmit={handleAddUser} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold mb-1">{t.userName} (EN)</label>
                      <input
                        type="text"
                        required
                        value={newUser.name}
                        onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">{t.userName} (AR)</label>
                      <input
                        type="text"
                        value={newUser.nameAr}
                        onChange={(e) => setNewUser({ ...newUser, nameAr: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">{t.userEmail}</label>
                      <input
                        type="email"
                        required
                        value={newUser.email}
                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">{t.userPassword}</label>
                      <div className="relative">
                        <input
                          type={showNewUserPassword ? 'text' : 'password'}
                          required
                          value={newUser.password}
                          onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                          className={`w-full py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm ${
                            isRtl ? 'pr-3 pl-9' : 'pl-3 pr-9'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewUserPassword((prev) => !prev)}
                          className={`p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute top-1.5 ${
                            isRtl ? 'left-2' : 'right-2'
                          }`}
                        >
                          {showNewUserPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">{t.userRole}</label>
                      <select
                        value={newUser.role}
                        onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      >
                        <option value="Agent">{t.roleAgent}</option>
                        <option value="Team Leader">{t.roleTL}</option>
                        <option value="Supervisor">{t.roleSup}</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm transition"
                    >
                      {t.addUser}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* ---------------- REVIEW / DETAILS MODAL ---------------- */}
        {selectedOrder && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="font-bold text-lg">{t.modalTitle}</h3>
                  <p className="text-xs text-slate-500">{selectedOrder.id}</p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">{t.tableStatus}:</span>
                  <StatusBadge status={selectedOrder.status} lang={lang} />
                </div>

                <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div>
                    <span className="block text-[11px] text-slate-500">{t.brand}</span>
                    <span className="font-bold">{selectedOrder.brand}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500">{t.branch}</span>
                    <span className="font-bold">{selectedOrder.branch}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500">{t.source}</span>
                    <span className="font-semibold">
                      {selectedOrder.source} {selectedOrder.aggregatorName ? `(${selectedOrder.aggregatorName})` : ''}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500">{t.valueKwd}</span>
                    <span className="font-bold">
                      {selectedOrder.value.toFixed(3)} {t.kwd}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500">{t.reason}</span>
                    <span className="font-semibold">{getLabel(CANCELLATION_REASONS, selectedOrder.reason)}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500">{t.stage}</span>
                    <span className="font-semibold">{getLabel(ORDER_STAGES, selectedOrder.stage)}</span>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold text-slate-500 mb-1">{t.notes}</span>
                  <p className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200">
                    {selectedOrder.notes || '-'}
                  </p>
                </div>

                {currentUser.role !== 'Agent' ? (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">{t.rootCause}</label>
                      <select
                        value={modalRootCause}
                        onChange={(e) => setModalRootCause(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      >
                        {ROOT_CAUSES.map((rc) => (
                          <option key={rc.id} value={rc.id}>
                            {rc[lang]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1 flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5" />
                        {t.coachingNotes}
                      </label>
                      <textarea
                        rows={2}
                        value={modalCoachingNotes}
                        onChange={(e) => setModalCoachingNotes(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                      {selectedOrder.status === 'Pending Approval' && (
                        <>
                          <button
                            onClick={() => handleUpdateOrder('Approved')}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition"
                          >
                            {t.approve}
                          </button>
                          <button
                            onClick={() => handleUpdateOrder('Rejected')}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm transition"
                          >
                            {t.reject}
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleUpdateOrder(null)}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm transition"
                      >
                        {t.saveChanges}
                      </button>
                    </div>
                  </>
                ) : (
                  selectedOrder.coachingNotes && (
                    <div>
                      <span className="block text-xs font-bold text-amber-600 mb-1">{t.coachingNotes}</span>
                      <p className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        {selectedOrder.coachingNotes}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* ---------------- CLEAR DATA CONFIRM MODAL ---------------- */}
        {showClearConfirm && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-sm w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">
                {lang === 'ar' ? 'مسح جميع البيانات؟' : 'Clear all orders?'}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                {lang === 'ar'
                  ? 'سيتم حذف جميع الأوردرات الافتراضية والحالية من القائمة لتبدأ ببيانات نظيفة.'
                  : 'This will remove all current and demo orders so you can start with a clean list.'}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  onClick={handleClearAllOrders}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm transition"
                >
                  {lang === 'ar' ? 'تأكيد المسح' : 'Yes, Clear'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
