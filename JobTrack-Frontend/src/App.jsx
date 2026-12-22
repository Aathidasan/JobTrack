
import { useState, useEffect, useCallback } from 'react'
import './App.css'

const API_URL = 'https://jobtrack-i91s.onrender.com/api/applications';

function App() {
  // LOGIN STATES
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')

  // APPLICATION STATES
  const [applications, setApplications] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  // FORM STATES
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  // API STATES
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // EMPTY FORM
  const emptyForm = {
    id: '',
    company: '',
    role: '',
    status: 'Applied',
    date: ''
  }

  const [form, setForm] = useState(emptyForm)

  // CONVERT BACKEND DATA INTO FRONTEND FORMAT
  function convertApplication(application) {
    return {
      id: application.applicationId,
      company: application.companyName || '',
      role: application.jobRole || '',
      status: application.status || 'Applied',
      date: application.appliedDate
        ? String(application.appliedDate).substring(0, 10)
        : ''
    }
  }

  // CONVERT FORM INTO BACKEND JSON
  function convertFormToBackend() {
    return {
      applicationId: Number(form.id),
      companyName: form.company.trim(),
      jobRole: form.role.trim(),
      status: form.status,
      appliedDate: form.date
    }
  }

  // GET APPLICATIONS FROM MYSQL THROUGH SPRING BOOT
  const fetchApplications = useCallback(async () => {
    setLoading(true)
    setApiError('')

    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error(
          `Backend returned error: ${response.status}`
        )
      }

      const data = await response.json()

      if (!Array.isArray(data)) {
        throw new Error('Invalid application data received.')
      }

      setApplications(data.map(convertApplication))
    } catch (error) {
      console.error('Fetch Error:', error)

      setApiError(
        'Cannot connect to JobTrack backend. Make sure Spring Boot is running on port 8080 and MySQL is connected.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  // FETCH APPLICATIONS AFTER LOGIN
  useEffect(() => {
    if (isLoggedIn) {
      fetchApplications()
    }
  }, [isLoggedIn, fetchApplications])

  // DEMO LOGIN
  function handleLogin(e) {
    e.preventDefault()

    const correctEmail = 'demo@jobtrack.com'
    const correctPassword = 'JobTrack@123'

    if (
      email.trim().toLowerCase() === correctEmail &&
      password === correctPassword
    ) {
      setLoginError('')
      setIsLoggedIn(true)
    } else {
      setLoginError('Invalid email or password. Please try again.')
    }
  }

  // ADD OR UPDATE APPLICATION
  async function handleSubmit(e) {
    e.preventDefault()

    setApiError('')
    setSuccessMessage('')

    // VALIDATION
    const applicationId = Number(form.id)

    if (!Number.isInteger(applicationId) || applicationId <= 0) {
      setApiError('Application ID must be a positive whole number.')
      return
    }

    if (!form.company.trim()) {
      setApiError('Company name cannot be empty.')
      return
    }

    if (!form.role.trim()) {
      setApiError('Job role cannot be empty.')
      return
    }

    if (!form.date) {
      setApiError('Please select an applied date.')
      return
    }

    const applicationData = convertFormToBackend()

    setSaving(true)

    try {
      let response

      if (editingId !== null) {
        // UPDATE EXISTING APPLICATION
        response = await fetch(`${API_URL}/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(applicationData)
        })
      } else {
        // ADD NEW APPLICATION
        response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(applicationData)
        })
      }

      if (!response.ok) {
        const errorText = await response.text()

        throw new Error(
          errorText ||
          `Unable to save application. Server status: ${response.status}`
        )
      }

      setShowForm(false)
      setForm(emptyForm)
      setEditingId(null)

      setSuccessMessage(
        editingId !== null
          ? 'Application updated successfully!'
          : 'Application added successfully!'
      )

      await fetchApplications()
    } catch (error) {
      console.error('Save Error:', error)
      setApiError(
        error.message || 'Unable to save application.'
      )
    } finally {
      setSaving(false)
    }
  }

  // EDIT APPLICATION
  function editApplication(application) {
    setForm({
      id: application.id,
      company: application.company,
      role: application.role,
      status: application.status,
      date: application.date
    })

    setEditingId(application.id)
    setShowForm(true)
    setApiError('')
    setSuccessMessage('')
  }

  // DELETE APPLICATION
  async function deleteApplication(id) {
    const confirmed = window.confirm(
      'Delete this application permanently?'
    )

    if (!confirmed) {
      return
    }

    setApiError('')
    setSuccessMessage('')

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error(
          `Unable to delete application. Server status: ${response.status}`
        )
      }

      setSuccessMessage('Application deleted successfully!')

      await fetchApplications()
    } catch (error) {
      console.error('Delete Error:', error)
      setApiError(error.message || 'Unable to delete application.')
    }
  }

  // OPEN ADD FORM
  function openAddForm() {
    setEditingId(null)
    setForm(emptyForm)
    setShowForm(true)
    setApiError('')
    setSuccessMessage('')
  }

  // CLOSE FORM
  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
    setApiError('')
  }

  // LOGOUT
  function logout() {
    setIsLoggedIn(false)

    setEmail('')
    setPassword('')
    setLoginError('')

    setApplications([])
    setApiError('')
    setSuccessMessage('')

    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  // SEARCH AND FILTER
  const filteredApplications = applications.filter(a => {
    const company = a.company.toLowerCase()
    const role = a.role.toLowerCase()
    const searchText = search.toLowerCase()

    const matchesSearch =
      company.includes(searchText) ||
      role.includes(searchText) ||
      String(a.id).includes(searchText)

    const matchesStatus =
      statusFilter === 'All' ||
      a.status === statusFilter

    return matchesSearch && matchesStatus
  })

  // DASHBOARD COUNTS
  const total = applications.length

  const applied = applications.filter(
    a => a.status === 'Applied'
  ).length

  const interviews = applications.filter(
    a => a.status === 'Interview'
  ).length

  const selected = applications.filter(
    a => a.status === 'Selected'
  ).length

  // LOGIN PAGE
  if (!isLoggedIn) {
    return (
      <div className="login-page">

        <div className="login-left">

          <div className="login-brand">
            JobTrack<span>.</span>
          </div>

          <div className="login-message">

            <p className="eyebrow">
              YOUR CAREER JOURNEY
            </p>

            <h1>
              Every opportunity<br />
              starts with a plan.
            </h1>

            <p>
              Organise your applications. Track your progress.
              Move closer to your next opportunity.
            </p>

          </div>

          <p className="login-footer">
            JobTrack © 2026
          </p>

        </div>

        <div className="login-right">

          <form className="login-card" onSubmit={handleLogin}>

            <p className="eyebrow">
              WELCOME BACK
            </p>

            <h2>Sign in to JobTrack</h2>

            <p className="login-description">
              Enter your details to access your dashboard.
            </p>

            <label>Email address</label>

            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <label>Password</label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            {loginError && (
              <p
                style={{
                  color: '#b44336',
                  fontSize: '13px',
                  marginTop: '12px'
                }}
              >
                {loginError}
              </p>
            )}

            <button className="login-button" type="submit">
              Sign In <span>→</span>
            </button>

            <p className="login-note">
              Demo login only. Real authentication will be
              connected to the Java backend later.
            </p>

          </form>

        </div>

      </div>
    )
  }

  // DASHBOARD PAGE
  return (
    <div className="app-container">

      <aside className="sidebar">

        <h2 className="logo">
          JobTrack<span>.</span>
        </h2>

        <p className="nav-label">
          WORKSPACE
        </p>

        <nav>

          <a className="active" href="#dashboard">
            ◈ &nbsp; Dashboard
          </a>

          <a href="#applications">
            ▤ &nbsp; Applications
          </a>

        </nav>

        <div className="sidebar-bottom">

          <p>CAREER MANAGEMENT</p>

          <button onClick={logout}>
            ↪ &nbsp; Logout
          </button>

        </div>

      </aside>

      <main className="main-content" id="dashboard">

        <header className="topbar">

          <div>

            <p className="eyebrow">
              OVERVIEW
            </p>

            <h1>Good day!</h1>

            <p className="subheading">
              Here is your career progress at a glance.
            </p>

          </div>

          <button
            className="add-btn"
            onClick={openAddForm}
          >
            + Add Application
          </button>

        </header>

        {/* API ERROR */}
        {apiError && (
          <div
            style={{
              background: '#fff0ed',
              color: '#b44336',
              padding: '14px',
              borderRadius: '8px',
              marginBottom: '20px'
            }}
          >
            {apiError}
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {successMessage && (
          <div
            style={{
              background: '#e8f5e9',
              color: '#276738',
              padding: '14px',
              borderRadius: '8px',
              marginBottom: '20px'
            }}
          >
            {successMessage}
          </div>
        )}

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <p>Total Applications</p>
            <h2>{total}</h2>
            <span>All tracked opportunities</span>
          </div>

          <div className="stat-card">
            <p>Applied</p>
            <h2>{applied}</h2>
            <span>Awaiting response</span>
          </div>

          <div className="stat-card">
            <p>Interviews</p>
            <h2>{interviews}</h2>
            <span>In progress</span>
          </div>

          <div className="stat-card">
            <p>Selected</p>
            <h2>{selected}</h2>
            <span>Positive outcomes</span>
          </div>

        </section>

        {/* APPLICATIONS */}
        <section
          className="applications-section"
          id="applications"
        >

          <div className="section-header">

            <div>

              <p className="eyebrow">
                YOUR CAREER PIPELINE
              </p>

              <h2>My Applications</h2>

              <p className="subheading">
                Keep every opportunity organised.
              </p>

            </div>

            <div className="filters">

              <input
                type="text"
                placeholder="Search applications..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Selected">Selected</option>
                <option value="Rejected">Rejected</option>
              </select>

              <button
                type="button"
                className="cancel-btn"
                onClick={fetchApplications}
                disabled={loading}
              >
                {loading ? 'Refreshing...' : 'Refresh'}
              </button>

            </div>

          </div>

          {/* APPLICATION FORM */}
          {showForm && (

            <form
              className="application-form"
              onSubmit={handleSubmit}
            >

              <h3>
                {editingId !== null
                  ? 'Edit Application'
                  : 'New Application'}
              </h3>

              {/* APPLICATION ID */}
              <input
                type="number"
                min="1"
                step="1"
                placeholder="Application ID"
                value={form.id}
                onChange={e =>
                  setForm({ ...form, id: e.target.value })
                }
                required
                disabled={editingId !== null}
              />

              {/* COMPANY NAME */}
              <input
                type="text"
                placeholder="Company Name"
                value={form.company}
                onChange={e =>
                  setForm({ ...form, company: e.target.value })
                }
                required
              />

              {/* JOB ROLE */}
              <input
                type="text"
                placeholder="Job Role"
                value={form.role}
                onChange={e =>
                  setForm({ ...form, role: e.target.value })
                }
                required
              />

              {/* STATUS */}
              <select
                value={form.status}
                onChange={e =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Selected">Selected</option>
                <option value="Rejected">Rejected</option>
              </select>

              {/* APPLIED DATE */}
              <input
                type="date"
                value={form.date}
                onChange={e =>
                  setForm({ ...form, date: e.target.value })
                }
                required
              />

              {/* SAVE OR UPDATE */}
              <button
                className="add-btn"
                type="submit"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update Application'
                    : 'Save Application'}
              </button>

              {/* CANCEL */}
              <button
                type="button"
                className="cancel-btn"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

            </form>

          )}

          {/* APPLICATION TABLE */}
          <div className="table-container">

            <table>

              <thead>
                <tr>
                  <th>Application ID</th>
                  <th>Company</th>
                  <th>Position</th>
                  <th>Status</th>
                  <th>Applied Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {/* LOADING */}
                {loading && (
                  <tr>
                    <td colSpan="6">
                      Loading applications from MySQL...
                    </td>
                  </tr>
                )}

                {/* APPLICATION RECORDS */}
                {!loading && filteredApplications.map(a => (

                  <tr key={a.id}>

                    <td>{a.id}</td>

                    <td>
                      <strong>{a.company}</strong>
                    </td>

                    <td>{a.role}</td>

                    <td>
                      <span className={`status ${a.status.toLowerCase()}`}>
                        {a.status}
                      </span>
                    </td>

                    <td>{a.date}</td>

                    <td>

                      <button
                        className="edit-btn"
                        onClick={() => editApplication(a)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => deleteApplication(a.id)}
                      >
                        Delete
                      </button>

                    </td>

                  </tr>

                ))}

                {/* EMPTY TABLE */}
                {!loading && filteredApplications.length === 0 && (

                  <tr>
                    <td colSpan="6">
                      No applications found.
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </section>

      </main>

    </div>
  )
}

export default App
