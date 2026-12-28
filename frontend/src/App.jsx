import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  LayoutDashboard,
  ArrowLeftRight,
  TrendingUp,
  Sparkles,
  Download,
  LogOut,
  Wallet,
  CreditCard,
  PiggyBank,
  BrainCircuit,
  AlertTriangle,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import api from './api';
import './App.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function App() {
  const [token, setToken] = useState(localStorage.getItem('access_token'));
  const [activeTab, setActiveTab] = useState('overview');
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [summary, setSummary] = useState(null);
  const [insights, setInsights] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [budget, setBudget] = useState(null);

  const [txnForm, setTxnForm] = useState({
    title: '',
    amount: '',
    transaction_type: 'EXPENSE',
    category: 'Food',
    date: new Date().toISOString().split('T')[0],
  });

  const [invForm, setInvForm] = useState({
    name: '',
    asset_type: 'Mutual Fund',
    invested_amount: '',
    current_value: '',
  });

  const fetchAllData = async () => {
    try {
      const [sumRes, insRes, txnRes, invRes, budRes] = await Promise.all([
        api.get('/transactions/summary/'),
        api.get('/transactions/insights/'),
        api.get('/transactions/'),
        api.get('/transactions/investments/'),
        api.get('/transactions/recommendations/'),
      ]);
      setSummary(sumRes.data);
      setInsights(insRes.data);
      setTransactions(txnRes.data);
      setInvestments(invRes.data);
      setBudget(budRes.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  };

  useEffect(() => {
    if (token) fetchAllData();
  }, [token]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await api.post('/auth/register/', { username, email, password });
      }
      const res = await api.post('/auth/login/', { username, password });
      localStorage.setItem('access_token', res.data.access);
      setToken(res.data.access);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.response?.data?.username?.[0] ||
          'Authentication failed. Check your details or try a different username.'
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    setToken(null);
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    try {
      await api.post('/transactions/', txnForm);
      setTxnForm({ ...txnForm, title: '', amount: '' });
      fetchAllData();
    } catch {
      alert('Failed to add transaction.');
    }
  };

  const handleAddInvestment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/transactions/investments/', invForm);
      setInvForm({ name: '', asset_type: 'Mutual Fund', invested_amount: '', current_value: '' });
      fetchAllData();
    } catch {
      alert('Failed to add investment.');
    }
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('FinSight — AI Financial Intelligence Report', 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 27);

    autoTable(doc, {
      startY: 34,
      head: [['Metric', 'Amount (INR)']],
      body: [
        ['Total Income', `Rs. ${(summary?.total_income || 0).toLocaleString()}`],
        ['Total Expense', `Rs. ${(summary?.total_expense || 0).toLocaleString()}`],
        ['Net Savings', `Rs. ${(summary?.net_savings || 0).toLocaleString()}`],
        ['Savings Rate', `${budget?.savings_rate || 0}%`],
        [
          'ML Next-Month Expense Forecast',
          `Rs. ${(insights?.prediction?.predicted_next_month_expense || 0).toLocaleString()}`,
        ],
      ],
      theme: 'striped',
    });

    if (insights?.anomalies?.anomalies?.length > 0) {
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 10,
        head: [['Flagged Anomaly', 'Category', 'Date', 'Amount (INR)']],
        body: insights.anomalies.anomalies.map((a) => [
          a.title,
          a.category,
          a.date,
          `Rs. ${Number(a.amount).toLocaleString()}`,
        ]),
        headStyles: { fillColor: [244, 63, 94] },
      });
    }

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 10,
      head: [['Recent Transaction', 'Type', 'Category', 'Date', 'Amount (INR)']],
      body: transactions.slice(0, 12).map((t) => [
        t.title,
        t.transaction_type,
        t.category,
        t.date,
        `Rs. ${Number(t.amount).toLocaleString()}`,
      ]),
      headStyles: { fillColor: [99, 102, 241] },
    });

    doc.save('FinSight_Financial_Report.pdf');
  };

  if (!token) {
    return (
      <div className="auth-container">
        <form className="auth-card" onSubmit={handleAuth}>
          <h1>FinSight</h1>
          <p>{isRegister ? 'Create your FinSight account' : 'AI-Powered Personal Finance & ML Analytics'}</p>
          {error && <div className="error-msg">{error}</div>}
          <div className="form-grid">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            {isRegister && (
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            )}
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit" className="btn-primary">
              {isRegister ? 'Create Account' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#38bdf8',
                cursor: 'pointer',
                marginTop: '0.25rem',
                fontSize: '0.85rem',
              }}
            >
              {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const monthlyHistory = insights?.prediction?.monthly_history || [];
  const lineData = {
    labels: [...monthlyHistory.map((m) => m.month), 'Next Month (ML)'],
    datasets: [
      {
        label: 'Monthly Expenses (₹)',
        data: [
          ...monthlyHistory.map((m) => m.total),
          insights?.prediction?.predicted_next_month_expense || 0,
        ],
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.22)',
        pointBackgroundColor: '#38bdf8',
        pointBorderColor: '#fff',
        pointRadius: 4,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#a1a1aa' } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#a1a1aa' } },
    },
  };

  const categories = summary?.category_breakdown || [];
  const totalExp = summary?.total_expense || 1;
  const doughnutData = {
    labels: categories.map((c) => c.category),
    datasets: [
      {
        data: categories.map((c) => c.total),
        backgroundColor: ['#8b5cf6', '#38bdf8', '#10b981', '#f43f5e', '#f59e0b', '#ec4899'],
        borderWidth: 0,
        cutout: '76%',
      },
    ],
  };

  const anomalyIds = new Set((insights?.anomalies?.anomalies || []).map((a) => a.id));
  const totalInvested = investments.reduce((acc, i) => acc + Number(i.invested_amount), 0);
  const totalCurrent = investments.reduce((acc, i) => acc + Number(i.current_value), 0);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-icon">FS</div>
        <button
          className={`side-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
          title="Overview"
        >
          <LayoutDashboard size={20} />
        </button>
        <button
          className={`side-btn ${activeTab === 'transactions' ? 'active' : ''}`}
          onClick={() => setActiveTab('transactions')}
          title="Transactions"
        >
          <ArrowLeftRight size={20} />
        </button>
        <button
          className={`side-btn ${activeTab === 'investments' ? 'active' : ''}`}
          onClick={() => setActiveTab('investments')}
          title="Investments"
        >
          <TrendingUp size={20} />
        </button>
        <button
          className={`side-btn ${activeTab === 'ai' ? 'active' : ''}`}
          onClick={() => setActiveTab('ai')}
          title="AI & Budgets"
        >
          <Sparkles size={20} />
        </button>
        <div className="side-spacer" />
        <button className="side-btn" onClick={handleLogout} title="Logout">
          <LogOut size={20} />
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="brand-title">FinSight</div>
          <nav className="nav-pills">
            {['overview', 'transactions', 'investments', 'ai'].map((tab) => (
              <button
                key={tab}
                className={`nav-pill ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'ai' ? 'AI & Budgets' : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
          <div className="topbar-actions">
            <button className="btn-pdf" onClick={handleDownloadPDF}>
              <Download size={16} /> Export PDF
            </button>
          </div>
        </header>

        {activeTab === 'overview' && (
          <>
            <div className="kpi-grid">
              <div className="card">
                <div className="kpi-header">
                  <span>Net Balance</span>
                  <Wallet size={16} />
                </div>
                <div className="kpi-value">₹{(summary?.net_savings || 0).toLocaleString()}</div>
                <span className="badge badge-green">Savings Rate: {budget?.savings_rate || 0}%</span>
              </div>

              <div className="card">
                <div className="kpi-header">
                  <span>Total Income</span>
                  <PiggyBank size={16} />
                </div>
                <div className="kpi-value">₹{(summary?.total_income || 0).toLocaleString()}</div>
                <span className="badge badge-green">+ Active Cashflow</span>
              </div>

              <div className="card">
                <div className="kpi-header">
                  <span>Total Expense</span>
                  <CreditCard size={16} />
                </div>
                <div className="kpi-value">₹{(summary?.total_expense || 0).toLocaleString()}</div>
                <span className="badge badge-red">
                  {insights?.anomalies?.anomalies_found || 0} Anomalies
                </span>
              </div>

              <div className="card">
                <div className="kpi-header">
                  <span>ML Next-Month Forecast</span>
                  <BrainCircuit size={16} />
                </div>
                <div className="kpi-value">
                  ₹{(insights?.prediction?.predicted_next_month_expense || 0).toLocaleString()}
                </div>
                <span className="badge badge-purple">Linear Regression</span>
              </div>
            </div>

            <div className="overview-grid">
              <div className="left-stack">
                <div className="card">
                  <div className="section-header">
                    <h3>Expense Trend & ML Forecast</h3>
                    <span className="section-sub">6-Month History + Next Month</span>
                  </div>
                  <Line data={lineData} options={lineOptions} height={95} />
                </div>

                <div className="card">
                  <div className="section-header">
                    <h3>History Transaction</h3>
                    <span className="section-sub">Latest activity</span>
                  </div>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.slice(0, 6).map((t) => (
                        <tr key={t.id}>
                          <td>{t.title}</td>
                          <td style={{ color: '#a1a1aa' }}>{t.category}</td>
                          <td style={{ color: '#a1a1aa' }}>{t.date}</td>
                          <td className={t.transaction_type === 'INCOME' ? 'green' : 'red'}>
                            {t.transaction_type === 'INCOME' ? '+' : '-'}₹
                            {Number(t.amount).toLocaleString()}
                          </td>
                          <td>
                            {anomalyIds.has(t.id) ? (
                              <span className="badge badge-red">Anomaly</span>
                            ) : (
                              <span className="badge badge-green">Approved</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="right-stack">
                <div className="card">
                  <div className="section-header">
                    <h3>All Expense</h3>
                    <span className="section-sub">By Category</span>
                  </div>
                  <div className="doughnut-wrap">
                    <Doughnut
                      data={doughnutData}
                      options={{ plugins: { legend: { display: false } } }}
                    />
                    <div className="doughnut-center">
                      <strong>₹{(summary?.total_expense || 0).toLocaleString()}</strong>
                      <span>Total Spent</span>
                    </div>
                  </div>
                  {categories.slice(0, 4).map((c) => {
                    const pct = Math.round((c.total / totalExp) * 100);
                    return (
                      <div className="cat-row" key={c.category}>
                        <span>{c.category}</span>
                        <span>
                          -₹{Number(c.total).toLocaleString()}{' '}
                          <small style={{ color: '#a1a1aa' }}>({pct}%)</small>
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="card">
                  <div className="section-header">
                    <h3>50/30/20 Savings Goal</h3>
                    <span className="section-sub">Target 20%</span>
                  </div>
                  <div style={{ fontSize: '0.85rem', marginBottom: '0.4rem' }}>
                    Saved ₹{(summary?.net_savings || 0).toLocaleString()} of ₹
                    {(budget?.recommended_savings_goal || 0).toLocaleString()} target
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.min(100, budget?.savings_rate || 0)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'transactions' && (
          <div className="overview-grid">
            <div className="card">
              <div className="section-header">
                <h3>All Transactions ({transactions.length})</h3>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td>{t.title}</td>
                      <td>{t.category}</td>
                      <td>{t.date}</td>
                      <td className={t.transaction_type === 'INCOME' ? 'green' : 'red'}>
                        {t.transaction_type === 'INCOME' ? '+' : '-'}₹
                        {Number(t.amount).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <div className="section-header">
                <h3>Add New Transaction</h3>
              </div>
              <form className="form-grid" onSubmit={handleAddTransaction}>
                <input
                  type="text"
                  placeholder="Title (e.g., Dinner, Freelance)"
                  value={txnForm.title}
                  onChange={(e) => setTxnForm({ ...txnForm, title: e.target.value })}
                  required
                />
                <input
                  type="number"
                  placeholder="Amount (₹)"
                  value={txnForm.amount}
                  onChange={(e) => setTxnForm({ ...txnForm, amount: e.target.value })}
                  required
                />
                <select
                  value={txnForm.transaction_type}
                  onChange={(e) => setTxnForm({ ...txnForm, transaction_type: e.target.value })}
                >
                  <option value="EXPENSE">Expense</option>
                  <option value="INCOME">Income</option>
                </select>
                <select
                  value={txnForm.category}
                  onChange={(e) => setTxnForm({ ...txnForm, category: e.target.value })}
                >
                  <option value="Food">Food</option>
                  <option value="Transportation">Transportation</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Education">Education</option>
                  <option value="Bills">Bills</option>
                  <option value="Salary">Salary</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  type="date"
                  value={txnForm.date}
                  onChange={(e) => setTxnForm({ ...txnForm, date: e.target.value })}
                  required
                />
                <button type="submit" className="btn-primary">Add Transaction</button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'investments' && (
          <div className="overview-grid">
            <div className="card">
              <div className="section-header">
                <h3>Investment Portfolio</h3>
                <span className="badge badge-purple">
                  Current: ₹{totalCurrent.toLocaleString()} (Invested: ₹{totalInvested.toLocaleString()})
                </span>
              </div>
              {investments.length === 0 ? (
                <p style={{ color: '#a1a1aa', fontSize: '0.9rem' }}>
                  No investments added yet. Add your first stock, mutual fund, or FD on the right.
                </p>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Asset</th>
                      <th>Type</th>
                      <th>Invested</th>
                      <th>Current</th>
                      <th>Return</th>
                    </tr>
                  </thead>
                  <tbody>
                    {investments.map((inv) => (
                      <tr key={inv.id}>
                        <td>{inv.name}</td>
                        <td style={{ color: '#a1a1aa' }}>{inv.asset_type}</td>
                        <td>₹{Number(inv.invested_amount).toLocaleString()}</td>
                        <td>₹{Number(inv.current_value).toLocaleString()}</td>
                        <td className={inv.returns >= 0 ? 'green' : 'red'}>
                          {inv.returns >= 0 ? '+' : ''}₹{inv.returns.toLocaleString()} ({inv.return_pct}%)
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="card">
              <div className="section-header">
                <h3>Add Investment</h3>
              </div>
              <form className="form-grid" onSubmit={handleAddInvestment}>
                <input
                  type="text"
                  placeholder="Asset Name (e.g., Nifty 50 Index Fund)"
                  value={invForm.name}
                  onChange={(e) => setInvForm({ ...invForm, name: e.target.value })}
                  required
                />
                <select
                  value={invForm.asset_type}
                  onChange={(e) => setInvForm({ ...invForm, asset_type: e.target.value })}
                >
                  <option value="Mutual Fund">Mutual Fund</option>
                  <option value="Stock">Stock</option>
                  <option value="ETF">ETF</option>
                  <option value="Fixed Deposit">Fixed Deposit</option>
                  <option value="Crypto">Crypto</option>
                </select>
                <input
                  type="number"
                  placeholder="Invested Amount (₹)"
                  value={invForm.invested_amount}
                  onChange={(e) => setInvForm({ ...invForm, invested_amount: e.target.value })}
                  required
                />
                <input
                  type="number"
                  placeholder="Current Value (₹)"
                  value={invForm.current_value}
                  onChange={(e) => setInvForm({ ...invForm, current_value: e.target.value })}
                  required
                />
                <button type="submit" className="btn-primary">Add to Portfolio</button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="overview-grid">
            <div className="card">
              <div className="section-header">
                <h3>Isolation Forest Anomaly Alerts</h3>
                <AlertTriangle size={18} color="#f43f5e" />
              </div>
              {insights?.anomalies?.anomalies?.length > 0 ? (
                insights.anomalies.anomalies.map((a) => (
                  <div className="alert-card" key={a.id}>
                    <strong>{a.title}</strong> — ₹{Number(a.amount).toLocaleString()} ({a.category}) on{' '}
                    {a.date}
                  </div>
                ))
              ) : (
                <p style={{ color: '#a1a1aa' }}>No unusual spending detected.</p>
              )}
            </div>

            <div className="card">
              <div className="section-header">
                <h3>Smart Budget Recommendations</h3>
                <span className="badge badge-green">50/30/20 Rule</span>
              </div>
              {(budget?.recommendations || []).map((rec, idx) => (
                <div className="rec-card" key={idx}>
                  <h4>{rec.title}</h4>
                  <p>{rec.detail}</p>
                </div>
              ))}
              <div className="rec-card">
                <h4>Recommended Monthly Allocation</h4>
                <p>
                  Needs (50%): ₹{(budget?.recommended_needs_budget || 0).toLocaleString()} · Wants
                  (30%): ₹{(budget?.recommended_wants_budget || 0).toLocaleString()} · Savings
                  (20%): ₹{(budget?.recommended_savings_goal || 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;