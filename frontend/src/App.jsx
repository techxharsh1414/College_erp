import { useEffect, useState, createContext, useContext, useCallback } from 'react';
import { Routes, Route, Navigate, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, GraduationCap, BookOpen, ClipboardCheck, Wallet,
  LogOut, Menu, Bell, Search, Plus, Pencil, Trash2, X, ChevronDown,
  Building2, CalendarDays, TrendingUp, UserRound, CircleDollarSign,
  CheckCircle2, Clock3, AlertCircle
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import api from './api';

const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

const navItems = [
  ['Overview', '/', LayoutDashboard],
  ['Students', '/students', GraduationCap],
  ['Faculty', '/faculty', Users],
  ['Courses', '/courses', BookOpen],
  ['Attendance', '/attendance', ClipboardCheck],
  ['Fees', '/fees', Wallet]
];

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('erp:unauthorized', onUnauthorized);

    if (localStorage.getItem('erp_token')) {
      api.get('/auth/me')
        .then(r => setUser(r.data.user))
        .catch(() => localStorage.removeItem('erp_token'))
        .finally(() => setChecking(false));
    } else {
      setChecking(false);
    }

    return () => window.removeEventListener('erp:unauthorized', onUnauthorized);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('erp_token', data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('erp_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {checking ? <div className="loading-screen">Loading CampusFlow…</div> : children}
    </AuthContext.Provider>
  );
}

function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@college.edu');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-art">
        <div className="brand large"><span className="brand-mark"><Building2 size={22} /></span> CampusFlow</div>
        <div className="art-copy">
          <span className="eyebrow">CAMPUS MANAGEMENT, SIMPLIFIED</span>
          <h1>One campus.<br />One connected system.</h1>
          <p>Bring your academic operations, people and insights together in one place.</p>
        </div>
        <div className="art-foot">A smarter way to manage your institution.</div>
      </div>
      <div className="login-panel">
        <form className="login-form" onSubmit={submit}>
          <div className="mobile-brand brand"><span className="brand-mark"><Building2 size={20} /></span> CampusFlow</div>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in to your account</h2>
          <p className="muted">Enter your credentials to access the ERP dashboard.</p>
          {error && <div className="alert error">{error}</div>}
          <label>Email address</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          <label>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          <button className="primary full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <span>→</span></button>
          <div className="demo-hint"><strong>Demo access</strong><br />admin@college.edu · Admin@123</div>
        </form>
      </div>
    </div>
  );
}

function Shell({ children }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const title = navItems.find(x => x[1] === location.pathname)?.[0] || 'Overview';

  return (
    <div className="app-shell">
      {mobileOpen && <div className="sidebar-backdrop" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-mark"><Building2 size={20} /></span>
          <span>Campus<span className="brand-light">Flow</span></span>
        </div>
        <div className="side-label">WORKSPACE</div>
        <nav>
          {navItems.map(([label, path, Icon]) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === 'Students' && <span className="nav-dot" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">✦</div>
            <strong>Need a hand?</strong>
            <p>Explore your campus tools and keep everything in sync.</p>
          </div>
          <button type="button" className="profile" onClick={logout} title="Sign out">
            <div className="avatar">{user?.name?.[0] || 'A'}</div>
            <div className="profile-copy">
              <strong>{user?.name || 'Administrator'}</strong>
              <span>{user?.role || 'admin'} · Sign out</span>
            </div>
            <LogOut size={16} />
          </button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button type="button" className="icon-btn mobile-menu" aria-label="Toggle menu" onClick={() => setMobileOpen(!mobileOpen)}>
            <Menu />
          </button>
          <div>
            <div className="crumb">Campus / <strong>{title}</strong></div>
            <h1>{title}</h1>
          </div>
          <div className="top-actions">
            <div className="term-pill"><CalendarDays size={15} /> Academic year 2026–27 <ChevronDown size={14} /></div>
            <button type="button" className="icon-btn notification" aria-label="Notifications"><Bell size={18} /><i /></button>
            <div className="top-avatar">{user?.name?.[0] || 'A'}</div>
          </div>
        </header>
        <section className="page-content">{children}</section>
        <footer>© 2026 CampusFlow ERP <span>Built for better campus operations</span></footer>
      </main>
    </div>
  );
}

const fullYearTrend = [
  { month: 'Jan', students: 38, fees: 28 },
  { month: 'Feb', students: 45, fees: 35 },
  { month: 'Mar', students: 42, fees: 31 },
  { month: 'Apr', students: 55, fees: 42 },
  { month: 'May', students: 49, fees: 38 },
  { month: 'Jun', students: 68, fees: 51 },
  { month: 'Jul', students: 73, fees: 59 },
  { month: 'Aug', students: 78, fees: 64 },
  { month: 'Sep', students: 82, fees: 69 },
  { month: 'Oct', students: 85, fees: 71 },
  { month: 'Nov', students: 90, fees: 76 },
  { month: 'Dec', students: 94, fees: 82 }
];

function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [range, setRange] = useState('7m');

  useEffect(() => {
    api.get('/dashboard')
      .then(r => setData(r.data))
      .catch(e => setError(e.response?.data?.message || 'Could not load dashboard'));
  }, []);

  if (error) return <div className="alert error">{error}</div>;
  if (!data) return <div className="loading">Loading dashboard…</div>;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  const stats = [
    { label: 'Total students', value: data.students, icon: GraduationCap, tone: 'violet', change: 'Active student records' },
    { label: 'Faculty members', value: data.faculty, icon: Users, tone: 'blue', change: 'Teaching & academic staff' },
    { label: 'Courses offered', value: data.courses, icon: BookOpen, tone: 'amber', change: 'Across departments' },
    { label: 'Fee collection', value: `₹${Number(data.revenue).toLocaleString('en-IN')}`, icon: CircleDollarSign, tone: 'green', change: `${data.pendingFees} fee records pending` }
  ];

  const trend = range === '7m' ? fullYearTrend.slice(0, 7) : fullYearTrend;

  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">INSTITUTION OVERVIEW</div>
          <h2>{greeting}, {user?.name || 'Administrator'} <span>✦</span></h2>
          <p className="muted">Here’s what’s happening across your campus today.</p>
        </div>
        <div className="date-label"><CalendarDays size={16} /> {todayLabel}</div>
      </div>

      <div className="stats-grid">
        {stats.map(({ label, value, icon: Icon, tone, change }) => (
          <div className="stat-card" key={label}>
            <div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={19} /></span></div>
            <div className="stat-value">{value}</div>
            <div className="stat-foot"><span className="stat-change"><TrendingUp size={13} />{change}</span></div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="panel chart-panel">
          <div className="panel-heading">
            <div><h3>Campus performance</h3><p className="muted">Monthly student and fee activity (sample trend)</p></div>
            <select className="small-select" value={range} onChange={e => setRange(e.target.value)}>
              <option value="7m">Last 7 months</option>
              <option value="12m">This year</option>
            </select>
          </div>
          <div className="chart-legend">
            <span><i className="legend-dot purple" /> Student activity</span>
            <span><i className="legend-dot blue" /> Fee activity</span>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="purpleFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8172e9" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#8172e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8992a5', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8992a5', fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="students" stroke="#8172e9" fill="url(#purpleFill)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="fees" stroke="#55a6df" fill="none" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel quick-panel">
          <div className="panel-heading">
            <div><h3>Quick insights</h3><p className="muted">A snapshot of your campus</p></div>
            <span className="soft-icon"><TrendingUp size={18} /></span>
          </div>
          <div className="insight">
            <div className="insight-icon green"><CheckCircle2 /></div>
            <div><strong>{data.attendance} present records</strong><p>Attendance entries marked present</p></div>
          </div>
          <div className="insight">
            <div className="insight-icon amber"><Clock3 /></div>
            <div><strong>{data.pendingFees} fee records need attention</strong><p>Review pending and overdue fees</p></div>
          </div>
          <div className="insight">
            <div className="insight-icon blue"><UserRound /></div>
            <div><strong>{data.students} student profiles</strong><p>Student records in your system</p></div>
          </div>
          <div className="notice-box">
            <AlertCircle size={17} />
            <span>Chart values are illustrative. KPI counts are loaded from your database.</span>
          </div>
        </div>
      </div>

      <div className="panel recent-panel">
        <div className="panel-heading">
          <div><h3>Recently added students</h3><p className="muted">Latest student registrations</p></div>
          <Link to="/students" className="text-link">View all students →</Link>
        </div>
        <StudentTable rows={data.recentStudents || []} />
      </div>
    </>
  );
}

const configs = {
  students: {
    title: 'Students',
    singular: 'Student',
    endpoint: '/students',
    fields: [
      { key: 'name', label: 'Full name', type: 'text', required: true },
      { key: 'email', label: 'Email address', type: 'email', required: true },
      { key: 'phone', label: 'Phone number', type: 'text', required: false },
      { key: 'rollNo', label: 'Roll number', type: 'text', required: true },
      { key: 'department', label: 'Department', type: 'text', required: true },
      { key: 'semester', label: 'Semester', type: 'number', required: true, min: 1, max: 12 },
      { key: 'status', label: 'Status', type: 'select', required: true, options: ['Active', 'Inactive'] }
    ],
    columns: [['name', 'Student'], ['rollNo', 'Roll no.'], ['department', 'Department'], ['semester', 'Semester'], ['status', 'Status']]
  },
  faculty: {
    title: 'Faculty',
    singular: 'Faculty member',
    endpoint: '/faculty',
    fields: [
      { key: 'name', label: 'Full name', type: 'text', required: true },
      { key: 'email', label: 'Email address', type: 'email', required: true },
      { key: 'department', label: 'Department', type: 'text', required: true },
      { key: 'designation', label: 'Designation', type: 'text', required: true },
      { key: 'phone', label: 'Phone number', type: 'text', required: false }
    ],
    columns: [['name', 'Faculty member'], ['email', 'Email'], ['department', 'Department'], ['designation', 'Designation']]
  },
  courses: {
    title: 'Courses',
    singular: 'Course',
    endpoint: '/courses',
    fields: [
      { key: 'code', label: 'Course code', type: 'text', required: true },
      { key: 'title', label: 'Course title', type: 'text', required: true },
      { key: 'department', label: 'Department', type: 'text', required: true },
      { key: 'semester', label: 'Semester', type: 'number', required: true, min: 1, max: 12 },
      { key: 'credits', label: 'Credits', type: 'number', required: true, min: 1, max: 10 }
    ],
    columns: [['code', 'Code'], ['title', 'Course title'], ['department', 'Department'], ['semester', 'Semester'], ['credits', 'Credits']]
  },
  attendance: {
    title: 'Attendance',
    singular: 'Attendance record',
    endpoint: '/attendance',
    fields: [
      { key: 'student', label: 'Student', type: 'relation', required: true },
      { key: 'course', label: 'Course', type: 'relation', required: true },
      { key: 'date', label: 'Date', type: 'date', required: true },
      { key: 'status', label: 'Status', type: 'select', required: true, options: ['Present', 'Absent', 'Late'] }
    ],
    columns: [['student', 'Student'], ['course', 'Course'], ['date', 'Date'], ['status', 'Status']]
  },
  fees: {
    title: 'Fees',
    singular: 'Fee record',
    endpoint: '/fees',
    fields: [
      { key: 'student', label: 'Student', type: 'relation', required: true },
      { key: 'amount', label: 'Amount (₹)', type: 'number', required: true, min: 0 },
      { key: 'dueDate', label: 'Due date', type: 'date', required: true },
      { key: 'status', label: 'Payment status', type: 'select', required: true, options: ['Paid', 'Pending', 'Overdue'] },
      { key: 'description', label: 'Description', type: 'text', required: false }
    ],
    columns: [['student', 'Student'], ['amount', 'Amount'], ['dueDate', 'Due date'], ['status', 'Status'], ['description', 'Description']]
  }
};

function StudentTable({ rows }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr><th>STUDENT</th><th>ROLL NO.</th><th>DEPARTMENT</th><th>SEMESTER</th><th>STATUS</th></tr>
        </thead>
        <tbody>
          {rows.length ? rows.map(r => (
            <tr key={r._id}>
              <td>
                <div className="person-cell">
                  <div className="mini-avatar">{r.name?.[0]}</div>
                  <div><strong>{r.name}</strong><small>{r.email || 'Student'}</small></div>
                </div>
              </td>
              <td>{r.rollNo}</td>
              <td>{r.department}</td>
              <td>{r.semester}</td>
              <td><span className={`status ${r.status === 'Inactive' ? 'gray' : 'green'}`}>{r.status || 'Active'}</span></td>
            </tr>
          )) : <tr><td colSpan="5" className="empty">No student records yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function getDefaultForm(type) {
  const today = new Date().toISOString().slice(0, 10);
  if (type === 'students') return { status: 'Active' };
  if (type === 'faculty') return { designation: 'Assistant Professor' };
  if (type === 'courses') return { credits: 3 };
  if (type === 'attendance') return { date: today, status: 'Present' };
  if (type === 'fees') return { dueDate: today, status: 'Pending', description: 'Tuition fee' };
  return {};
}

function ResourcePage({ type }) {
  const cfg = configs[type];
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [relations, setRelations] = useState({ students: [], courses: [] });

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api.get(cfg.endpoint, { params: search ? { search } : {} })
      .then(r => setRows(r.data))
      .catch(e => setError(e.response?.data?.message || 'Unable to load records'))
      .finally(() => setLoading(false));
  }, [cfg.endpoint, search]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (type !== 'attendance' && type !== 'fees') return;
    Promise.all([
      api.get('/students'),
      type === 'attendance' ? api.get('/courses') : Promise.resolve({ data: [] })
    ])
      .then(([sRes, cRes]) => setRelations({ students: sRes.data, courses: cRes.data }))
      .catch(() => {});
  }, [type]);

  const openNew = () => {
    setEditing(null);
    setForm(getDefaultForm(type));
    setError('');
    setModal(true);
  };

  const openEdit = row => {
    setEditing(row);
    const f = { ...row };
    ['student', 'course'].forEach(k => {
      if (f[k]?._id) f[k] = f[k]._id;
    });
    ['date', 'dueDate'].forEach(k => {
      if (f[k]) {
        const d = new Date(f[k]);
        if (!Number.isNaN(d.getTime())) f[k] = d.toISOString().slice(0, 10);
      }
    });
    setForm(f);
    setError('');
    setModal(true);
  };

  const save = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const payload = { ...form };
    delete payload._id;
    delete payload.__v;
    delete payload.createdAt;
    delete payload.updatedAt;
    try {
      if (editing) await api.put(`${cfg.endpoint}/${editing._id}`, payload);
      else await api.post(cfg.endpoint, payload);
      setModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save record');
    } finally {
      setBusy(false);
    }
  };

  const remove = async row => {
    if (!window.confirm('Delete this record permanently?')) return;
    setError('');
    try {
      await api.delete(`${cfg.endpoint}/${row._id}`);
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Delete failed');
    }
  };

  const display = (row, key) => {
    const v = row[key];
    if (key === 'student') return v ? (v.rollNo ? `${v.name} (${v.rollNo})` : v.name) : '—';
    if (key === 'course') return v ? (v.code ? `${v.code} — ${v.title}` : v.title) : '—';
    if (key === 'amount') return `₹${Number(v || 0).toLocaleString('en-IN')}`;
    if (key === 'date' || key === 'dueDate') return v ? new Date(v).toLocaleDateString('en-IN') : '—';
    return v ?? '—';
  };

  const getStatusClass = status => {
    if (status === 'Paid' || status === 'Present' || status === 'Active') return 'green';
    if (status === 'Absent' || status === 'Overdue') return 'red';
    if (status === 'Inactive') return 'gray';
    return 'amber';
  };

  return (
    <>
      <div className="page-intro">
        <div>
          <div className="eyebrow">ACADEMIC OPERATIONS</div>
          <h2>Manage {cfg.title.toLowerCase()}</h2>
          <p className="muted">Create, update and keep your {cfg.title.toLowerCase()} records organized.</p>
        </div>
        <button type="button" className="primary" onClick={openNew}><Plus size={17} /> Add {cfg.singular}</button>
      </div>

      {error && !modal && <div className="alert error">{error}</div>}

      <div className="panel data-panel">
        <div className="toolbar">
          <div className="search-box">
            <Search size={17} />
            <input placeholder={`Search ${cfg.title.toLowerCase()}…`} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <span className="record-count">{rows.length} records</span>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {cfg.columns.map(([key, label]) => <th key={key}>{label.toUpperCase()}</th>)}
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={cfg.columns.length + 1} className="empty">Loading {cfg.title.toLowerCase()}…</td></tr>
              ) : rows.length ? (
                rows.map(row => (
                  <tr key={row._id}>
                    {cfg.columns.map(([key]) => (
                      <td key={key}>
                        {key === 'status'
                          ? <span className={`status ${getStatusClass(row.status)}`}>{display(row, key)}</span>
                          : display(row, key)}
                      </td>
                    ))}
                    <td>
                      <div className="row-actions">
                        <button type="button" className="action-btn" title="Edit" onClick={() => openEdit(row)}><Pencil size={15} /></button>
                        {user?.role === 'admin' && (
                          <button type="button" className="action-btn danger" title="Delete" onClick={() => remove(row)}><Trash2 size={15} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={cfg.columns.length + 1} className="empty">No records found. Add your first {cfg.singular.toLowerCase()} to get started.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setModal(false)}>
          <form className="modal" onSubmit={save}>
            <div className="modal-head">
              <div>
                <span className="eyebrow">{editing ? 'UPDATE RECORD' : 'NEW RECORD'}</span>
                <h3>{editing ? 'Edit' : 'Add'} {cfg.singular}</h3>
              </div>
              <button type="button" className="icon-btn" onClick={() => setModal(false)}><X /></button>
            </div>
            {error && <div className="alert error">{error}</div>}
            <div className="form-grid">
              {cfg.fields.map(field => {
                const { key, label, type: inputType, required, options, min, max } = field;
                return (
                  <div className="form-field" key={key}>
                    <label>{label}</label>
                    {inputType === 'select' ? (
                      <select required={required} value={form[key] || ''} onChange={e => setForm({ ...form, [key]: e.target.value })}>
                        <option value="">Choose {label.toLowerCase()}</option>
                        {options.map(v => <option key={v} value={v}>{v}</option>)}
                      </select>
                    ) : inputType === 'relation' ? (
                      <select required={required} value={form[key] || ''} onChange={e => setForm({ ...form, [key]: e.target.value })}>
                        <option value="">Choose {label.toLowerCase()}</option>
                        {key === 'student' && relations.students.map(s => (
                          <option key={s._id} value={s._id}>{s.name} ({s.rollNo})</option>
                        ))}
                        {key === 'course' && relations.courses.map(c => (
                          <option key={c._id} value={c._id}>{c.code} — {c.title}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={inputType}
                        required={required}
                        min={min}
                        max={max}
                        value={form[key] ?? ''}
                        onChange={e => setForm({
                          ...form,
                          [key]: inputType === 'number'
                            ? (e.target.value === '' ? '' : Number(e.target.value))
                            : e.target.value
                        })}
                        placeholder={label}
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <div className="modal-actions">
              <button type="button" className="secondary" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save record'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/*"
        element={user ? (
          <Shell>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/students" element={<ResourcePage key="students" type="students" />} />
              <Route path="/faculty" element={<ResourcePage key="faculty" type="faculty" />} />
              <Route path="/courses" element={<ResourcePage key="courses" type="courses" />} />
              <Route path="/attendance" element={<ResourcePage key="attendance" type="attendance" />} />
              <Route path="/fees" element={<ResourcePage key="fees" type="fees" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Shell>
        ) : <Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
