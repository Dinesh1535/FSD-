const { useState, useEffect, createContext, useContext } = React;

const API = window.location.port === '5001' ? '/api' : 'http://localhost:5001/api';

// Context API for global notification & state
const PortalContext = createContext();

function PortalProvider({ children }) {
  const [toast, setToast] = useState(null);

  const notify = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <PortalContext.Provider value={{ notify }}>
      {children}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            padding: '12px 18px',
            borderRadius: '8px',
            background: toast.type === 'error' ? '#f43f5e' : '#10b981',
            color: '#fff',
            fontWeight: 600,
            zIndex: 999
          }}
        >
          {toast.msg}
        </div>
      )}
    </PortalContext.Provider>
  );
}

// 1. React Registration Form Component
function RegistrationTab({ onRegistered }) {
  const { notify } = useContext(PortalContext);
  const [form, setForm] = useState({ fullName: '', rollNo: '', email: '', event: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/registrations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed');
      notify('Registered via React -> Express -> MongoDB!');
      setForm({ fullName: '', rollNo: '', email: '', event: '' });
      onRegistered();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label>Full Name</label>
          <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
        </div>
        <div className="form-group">
          <label>Roll No</label>
          <input value={form.rollNo} onChange={(e) => setForm({ ...form, rollNo: e.target.value })} required />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div className="form-group">
          <label>Event</label>
          <select value={form.event} onChange={(e) => setForm({ ...form, event: e.target.value })} required>
            <option value="">-- Choose Event --</option>
            <option value="Hackathon">Hackathon</option>
            <option value="Robotics">Robotics</option>
            <option value="Games">Games</option>
            <option value="Dancing">Dancing</option>
          </select>
        </div>
      </div>
      <button type="submit" className="btn-primary">Register Student (React Controlled Form)</button>
    </form>
  );
}

// 2. Dynamic Feedback Form Component
function FeedbackTab() {
  const { notify } = useContext(PortalContext);
  const [form, setForm] = useState({ studentName: '', event: '', rating: '5', comments: '' });
  const [list, setList] = useState([]);

  const load = async () => {
    try {
      const res = await fetch(`${API}/feedbacks`);
      const json = await res.json();
      setList(json.data || []);
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/feedbacks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      notify('Feedback saved & fetched dynamically!');
      setForm({ studentName: '', event: '', rating: '5', comments: '' });
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <form onSubmit={submit}>
        <div className="form-row">
          <div className="form-group">
            <label>Student Name</label>
            <input value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Event</label>
            <select value={form.event} onChange={(e) => setForm({ ...form, event: e.target.value })} required>
              <option value="">-- Select Event --</option>
              <option value="Hackathon">Hackathon</option>
              <option value="Robotics">Robotics</option>
              <option value="Games">Games</option>
              <option value="Dancing">Dancing</option>
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Rating (1-5)</label>
            <select value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}>
              <option value="5">5 ★</option>
              <option value="4">4 ★</option>
              <option value="3">3 ★</option>
              <option value="2">2 ★</option>
              <option value="1">1 ★</option>
            </select>
          </div>
          <div className="form-group">
            <label>Comments</label>
            <input value={form.comments} onChange={(e) => setForm({ ...form, comments: e.target.value })} required />
          </div>
        </div>
        <button type="submit" className="btn-primary">Submit Feedback</button>
      </form>

      <div style={{ marginTop: '1.2rem' }}>
        <h3>Dynamic Stored Feedbacks ({list.length})</h3>
        {list.map((f) => (
          <div key={f._id} style={{ padding: '0.7rem', marginTop: '0.5rem', background: '#0f172a', borderRadius: '8px', border: '1px solid #334155' }}>
            <strong>{f.event}</strong> • ⭐ {f.rating}/5 — {f.studentName}
            <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{f.comments}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 3. MERN CRUD Dashboard Component
function CrudTab({ items, refresh }) {
  const { notify } = useContext(PortalContext);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);

  const handleSearch = (val) => {
    setSearch(val);
    refresh(val);
  };

  const handleUpdate = async () => {
    try {
      const res = await fetch(`${API}/registrations/${editing._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing)
      });
      if (!res.ok) throw new Error('Update failed');
      notify('Record updated in MongoDB!');
      setEditing(null);
      refresh(search);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    await fetch(`${API}/registrations/${id}`, { method: 'DELETE' });
    notify('Record deleted!');
    refresh(search);
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input placeholder="Search by name, roll no, or event..." value={search} onChange={(e) => handleSearch(e.target.value)} />
        <button type="button" className="btn-secondary" onClick={() => refresh(search)}>↻ Refresh</button>
      </div>

      {editing && (
        <div style={{ padding: '1rem', marginBottom: '1rem', background: '#0f172a', border: '1px solid #38bdf8', borderRadius: '8px' }}>
          <h4>Edit: {editing.fullName}</h4>
          <div className="form-row" style={{ marginTop: '0.5rem' }}>
            <input value={editing.fullName} onChange={(e) => setEditing({ ...editing, fullName: e.target.value })} />
            <input value={editing.event} onChange={(e) => setEditing({ ...editing, event: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem' }}>
            <button type="button" className="btn-primary" onClick={handleUpdate}>Save</button>
            <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #334155', textAlign: 'left', color: '#94a3b8' }}>
              <th style={{ padding: '8px' }}>Name</th>
              <th style={{ padding: '8px' }}>Roll No</th>
              <th style={{ padding: '8px' }}>Event</th>
              <th style={{ padding: '8px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item._id} style={{ borderBottom: '1px solid #334155' }}>
                <td style={{ padding: '8px' }}>{item.fullName}</td>
                <td style={{ padding: '8px' }}>{item.rollNo}</td>
                <td style={{ padding: '8px' }}>{item.event}</td>
                <td style={{ padding: '8px', display: 'flex', gap: '0.4rem' }}>
                  <button type="button" className="btn-secondary" onClick={() => setEditing(item)}>Edit</button>
                  <button type="button" className="btn-danger" onClick={() => handleDelete(item._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 4. GridFS File Upload Component
function FileUploadTab() {
  const { notify } = useContext(PortalContext);
  const [files, setFiles] = useState([]);

  const loadFiles = async () => {
    try {
      const res = await fetch(`${API}/files`);
      const json = await res.json();
      setFiles(json.data || []);
    } catch {}
  };

  useEffect(() => { loadFiles(); }, []);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch(`${API}/files/upload`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            contentType: file.type,
            size: file.size,
            base64Data: reader.result
          })
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error);
        notify(`Uploaded to ${json.storage}!`);
        loadFiles();
      } catch (err) {
        notify(err.message, 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <div className="form-group">
        <label>Upload ID Card / Document to MongoDB GridFS</label>
        <input type="file" onChange={handleFile} />
      </div>
      <div style={{ marginTop: '1rem' }}>
        <h3>Uploaded Files ({files.length})</h3>
        {files.map((f) => (
          <div key={f._id} style={{ padding: '0.6rem', marginTop: '0.4rem', background: '#0f172a', borderRadius: '6px', border: '1px solid #334155', fontSize: '0.85rem' }}>
            📄 <strong>{f.filename}</strong> ({Math.round((f.size || 0) / 1024)} KB)
          </div>
        ))}
      </div>
    </div>
  );
}

function App() {
  const [tab, setTab] = useState('register');
  const [regs, setRegs] = useState([]);

  const fetchRegs = async (q = '') => {
    try {
      const res = await fetch(`${API}/registrations?search=${encodeURIComponent(q)}`);
      const json = await res.json();
      setRegs(json.data || []);
    } catch {}
  };

  useEffect(() => { fetchRegs(); }, []);

  return (
    <PortalProvider>
      <main className="container" style={{ maxWidth: '820px' }}>
        <div className="card">
          <header className="card-header">
            <div className="badge">Module 3 • React + Express + MongoDB + GridFS</div>
            <h1>MERN Full-Stack Portal</h1>
            <p>React Hooks, Context API, Dynamic Fetch, CRUD &amp; GridFS File Upload.</p>
          </header>

          <nav className="nav-pills">
            <a href="../index.html" className="pill">← Hub</a>
            <button type="button" className={`pill ${tab === 'register' ? 'active' : ''}`} style={{ border: 0, cursor: 'pointer', background: tab === 'register' ? '#4f46e5' : 'transparent' }} onClick={() => setTab('register')}>1. React Form</button>
            <button type="button" className={`pill ${tab === 'feedback' ? 'active' : ''}`} style={{ border: 0, cursor: 'pointer', background: tab === 'feedback' ? '#4f46e5' : 'transparent' }} onClick={() => setTab('feedback')}>2. Feedback</button>
            <button type="button" className={`pill ${tab === 'crud' ? 'active' : ''}`} style={{ border: 0, cursor: 'pointer', background: tab === 'crud' ? '#4f46e5' : 'transparent' }} onClick={() => setTab('crud')}>3. CRUD ({regs.length})</button>
            <button type="button" className={`pill ${tab === 'files' ? 'active' : ''}`} style={{ border: 0, cursor: 'pointer', background: tab === 'files' ? '#4f46e5' : 'transparent' }} onClick={() => setTab('files')}>4. GridFS Upload</button>
          </nav>

          {tab === 'register' && <RegistrationTab onRegistered={() => fetchRegs()} />}
          {tab === 'feedback' && <FeedbackTab />}
          {tab === 'crud' && <CrudTab items={regs} refresh={fetchRegs} />}
          {tab === 'files' && <FileUploadTab />}
        </div>
      </main>
    </PortalProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
