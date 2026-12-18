import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api/assignments";

async function authFetch(url, options = {}) {
  const token = localStorage.getItem("campusTrackToken");

  const headers = {
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return fetch(url, {
    ...options,
    headers,
  });
}

const TASK_TYPES = [
  "Assignment",
  "Project",
  "Practical",
  "Presentation",
  "Exam",
  "Other",
];

const PRIORITIES = ["High", "Medium", "Low"];

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const dateKey = (value) => {
  if (!value) return "";
  return String(value).slice(0, 10);
};

const formatDate = (value) => {
  if (!value) return "No date";

  return new Date(`${dateKey(value)}T00:00:00`).toLocaleDateString(
    "en-IN",
    { day: "numeric", month: "short", year: "numeric" }
  );
};

const getStatus = (task) => {
  if (task.status === "Submitted") return "Submitted";

  if (dateKey(task.dueDate) && dateKey(task.dueDate) < today()) {
    return "Overdue";
  }

  return "Pending";
};

async function readResponse(response) {
  return response.json().catch(() => ({}));
}

function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [activeView, setActiveView] = useState("dashboard");

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [type, setType] = useState("Assignment");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("Medium");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("date");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [calendarDate, setCalendarDate] = useState(new Date());

  // Automatically handle expired or invalid login sessions.
  async function authenticatedFetch(url, options = {}) {
    const response = await authFetch(url, options);

    if (response.status === 401) {
      onLogout();
    }

    return response;
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  // GET: Fetch all tasks
  async function fetchTasks() {
    try {
      setLoading(true);
      setError("");

      const response = await authenticatedFetch(API);
      const data = await readResponse(response);

      if (response.status === 401) {
        return false;
      }

      if (!response.ok) {
        throw new Error(
          data.message || `Server error: ${response.status}`
        );
      }

      if (!Array.isArray(data)) {
        throw new Error("Backend did not return a task list.");
      }

      setTasks(data);
      return true;
    } catch (err) {
      console.error("Fetch Tasks Error:", err);
      setError(err.message || "Unable to connect to the backend.");
      return false;
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setTitle("");
    setSubject("");
    setType("Assignment");
    setDueDate("");
    setPriority("Medium");
    setEditingId(null);
  }

  function openAddTask() {
    resetForm();
    setError("");
    setSuccess("");
    setActiveView("add");
  }

  // POST / PUT: Add or update a task
  async function saveTask(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim() || !subject.trim() || !dueDate) {
      setError("Please fill in all required fields.");
      return;
    }

    const taskData = {
      title: title.trim(),
      subject: subject.trim(),
      type,
      dueDate,
      priority,
      status: editingId
        ? tasks.find((item) => item._id === editingId)?.status || "Pending"
        : "Pending",
    };

    try {
      setSaving(true);

      const response = await authenticatedFetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(taskData),
        }
      );

      const result = await readResponse(response);

      if (response.status === 401) {
        return;
      }

      if (!response.ok) {
        throw new Error(
          result.message || `Could not save task. Server error: ${response.status}`
        );
      }

      const loaded = await fetchTasks();

      if (!loaded) {
        throw new Error(
          "Task was saved, but the task list could not be refreshed. Please refresh the page."
        );
      }

      resetForm();
      setSuccess(
        editingId
          ? "Task updated successfully!"
          : "Task added successfully!"
      );
      setActiveView("tasks");
    } catch (err) {
      console.error("Save Task Error:", err);
      setError(err.message || "Something went wrong while saving.");
    } finally {
      setSaving(false);
    }
  }

  // Edit task
  function editTask(task) {
    setTitle(task.title || "");
    setSubject(task.subject || "");
    setType(task.type || "Assignment");
    setDueDate(dateKey(task.dueDate));
    setPriority(task.priority || "Medium");
    setEditingId(task._id);

    setError("");
    setSuccess("");
    setActiveView("add");
  }

  // DELETE: Delete a task
  async function deleteTask(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await authenticatedFetch(`${API}/${id}`, {
        method: "DELETE",
      });

      const result = await readResponse(response);

      if (response.status === 401) {
        return;
      }

      if (!response.ok) {
        throw new Error(result.message || "Could not delete task.");
      }

      setTasks((previous) =>
        previous.filter((item) => item._id !== id)
      );

      setSuccess("Task deleted successfully!");
    } catch (err) {
      console.error("Delete Task Error:", err);
      setError(err.message || "Could not delete task.");
    }
  }

  // PUT: Mark task as submitted
  async function markSubmitted(task) {
    setError("");
    setSuccess("");

    try {
      const response = await authenticatedFetch(`${API}/${task._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: task.title,
          subject: task.subject,
          type: task.type || "Other",
          dueDate: dateKey(task.dueDate),
          priority: task.priority || "Medium",
          status: "Submitted",
        }),
      });

      const result = await readResponse(response);

      if (response.status === 401) {
        return;
      }

      if (!response.ok) {
        throw new Error(result.message || "Could not update task.");
      }

      const loaded = await fetchTasks();

      if (!loaded) {
        throw new Error("Task updated, but the list could not refresh.");
      }

      setSuccess("Task marked as submitted!");
    } catch (err) {
      console.error("Mark Submitted Error:", err);
      setError(err.message || "Could not update task.");
    }
  }

  // Search, filter and sort tasks
  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter(
        (item) =>
          item.title?.toLowerCase().includes(query) ||
          item.subject?.toLowerCase().includes(query) ||
          item.type?.toLowerCase().includes(query)
      );
    }

    if (statusFilter !== "All") {
      result = result.filter(
        (item) => getStatus(item) === statusFilter
      );
    }

    if (typeFilter !== "All") {
      result = result.filter(
        (item) => item.type === typeFilter
      );
    }

    if (priorityFilter !== "All") {
      result = result.filter(
        (item) => (item.priority || "Medium") === priorityFilter
      );
    }

    if (sortBy === "date") {
      result.sort((a, b) =>
        dateKey(a.dueDate).localeCompare(dateKey(b.dueDate))
      );
    } else if (sortBy === "priority") {
      const order = { High: 1, Medium: 2, Low: 3 };

      result.sort(
        (a, b) =>
          order[a.priority || "Medium"] -
          order[b.priority || "Medium"]
      );
    } else if (sortBy === "title") {
      result.sort((a, b) =>
        (a.title || "").localeCompare(b.title || "")
      );
    }

    return result;
  }, [
    tasks,
    search,
    statusFilter,
    typeFilter,
    priorityFilter,
    sortBy,
  ]);

  // Dashboard statistics
  const total = tasks.length;

  const submitted = tasks.filter(
    (item) => item.status === "Submitted"
  ).length;

  const pending = tasks.filter(
    (item) => getStatus(item) === "Pending"
  ).length;

  const overdue = tasks.filter(
    (item) => getStatus(item) === "Overdue"
  ).length;

  const completion = total
    ? Math.round((submitted / total) * 100)
    : 0;

  const upcomingTasks = tasks
    .filter((item) => {
      if (item.status === "Submitted" || !item.dueDate) {
        return false;
      }

      const days =
        (new Date(`${dateKey(item.dueDate)}T00:00:00`) -
          new Date(`${today()}T00:00:00`)) /
        86400000;

      return days >= 0 && days <= 7;
    })
    .sort((a, b) =>
      dateKey(a.dueDate).localeCompare(dateKey(b.dueDate))
    );

  // Subject-wise analytics
  const subjectStats = [
    ...new Set(
      tasks.map((item) => item.subject).filter(Boolean)
    ),
  ].map((subjectName) => {
    const subjectTasks = tasks.filter(
      (item) => item.subject === subjectName
    );

    const done = subjectTasks.filter(
      (item) => item.status === "Submitted"
    ).length;

    return {
      subject: subjectName,
      total: subjectTasks.length,
      done,
      percentage: Math.round(
        (done / subjectTasks.length) * 100
      ),
    };
  });

  function changeMonth(amount) {
    setCalendarDate(
      new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() + amount,
        1
      )
    );
  }

  // Reusable task card
  function renderTaskCard(task) {
    const status = getStatus(task);

    return (
      <article className="task-card" key={task._id}>
        <div className="task-card-top">
          <div>
            <span className="task-type">
              {task.type || "Other"}
            </span>

            <h3>{task.title}</h3>
            <p className="muted">{task.subject}</p>
          </div>

          <span
            className={`priority priority-${(
              task.priority || "Medium"
            ).toLowerCase()}`}
          >
            {task.priority || "Medium"} priority
          </span>
        </div>

        <div className="task-card-bottom">
          <div className="task-details">
            <span>Due: {formatDate(task.dueDate)}</span>

            <span
              className={`status status-${status.toLowerCase()}`}
            >
              {status}
            </span>
          </div>

          <div className="task-actions">
            {task.status !== "Submitted" && (
              <button
                className="small-btn success-btn"
                onClick={() => markSubmitted(task)}
              >
                Mark submitted
              </button>
            )}

            <button
              className="small-btn"
              onClick={() => editTask(task)}
            >
              Edit
            </button>

            <button
              className="small-btn danger-btn"
              onClick={() => deleteTask(task._id)}
            >
              Delete
            </button>
          </div>
        </div>
      </article>
    );
  }

  const pageTitles = {
    dashboard: "Dashboard",
    calendar: "My Calendar",
    tasks: "My Tasks",
    add: editingId ? "Edit Task" : "Add Task",
    analytics: "Progress Analytics",
  };

  // Calendar calculations
  const firstDay = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth(),
    1
  ).getDay();

  const daysInMonth = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth() + 1,
    0
  ).getDate();

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    ),
  ];

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">C</div>

          <div>
            <h2>CampusTrack</h2>
            <p>Student workspace</p>
          </div>
        </div>

        <p className="nav-label">MENU</p>

        <nav className="sidebar-nav">
          <button
            className={
              activeView === "dashboard"
                ? "nav-link active"
                : "nav-link"
            }
            onClick={() => {
              setActiveView("dashboard");
              setError("");
              setSuccess("");
            }}
          >
            <span>▦</span> Dashboard
          </button>

          <button
            className={
              activeView === "calendar"
                ? "nav-link active"
                : "nav-link"
            }
            onClick={() => {
              setActiveView("calendar");
              setError("");
              setSuccess("");
            }}
          >
            <span>▣</span> My Calendar
          </button>

          <button
            className={
              activeView === "tasks"
                ? "nav-link active"
                : "nav-link"
            }
            onClick={() => {
              setActiveView("tasks");
              setError("");
              setSuccess("");
            }}
          >
            <span>☷</span> My Tasks
          </button>

          <button
            className={
              activeView === "add"
                ? "nav-link active"
                : "nav-link"
            }
            onClick={openAddTask}
          >
            <span>＋</span> Add Task
          </button>

          <button
            className={
              activeView === "analytics"
                ? "nav-link active"
                : "nav-link"
            }
            onClick={() => {
              setActiveView("analytics");
              setError("");
              setSuccess("");
            }}
          >
            <span>▥</span> Analytics
          </button>
        </nav>

        <div className="sidebar-footer">
          <p>CampusTrack</p>
          <span>Organise your academic life.</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">CAMPUS WORKSPACE</p>
            <h1>{pageTitles[activeView]}</h1>
          </div>

          <div className="account-actions">
            <span>Welcome, {user?.name || "Student"}</span>
            <button className="secondary-btn" onClick={onLogout}>
              Logout
            </button>
            <button
              className="primary-btn"
              onClick={openAddTask}
            >
              + Add Task
            </button>
          </div>
        </header>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {success && (
          <div className="success-message">
            {success}
          </div>
        )}

        {activeView === "dashboard" && (
          <>
            <section className="welcome-panel">
              <div>
                <p className="eyebrow">
                  YOUR ACADEMIC OVERVIEW
                </p>

                <h2>Stay organised. Stay ahead.</h2>

                <p>
                  Keep track of assignments, projects,
                  practicals and more.
                </p>
              </div>

              <div className="welcome-symbol">✓</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <span>Total Tasks</span>
                <strong>{total}</strong>
                <small>All academic work</small>
              </div>

              <div className="stat-card">
                <span>Pending</span>
                <strong>{pending}</strong>
                <small>Awaiting completion</small>
              </div>

              <div className="stat-card">
                <span>Submitted</span>
                <strong>{submitted}</strong>
                <small>Successfully completed</small>
              </div>

              <div className="stat-card">
                <span>Overdue</span>
                <strong>{overdue}</strong>
                <small>Past due date</small>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="panel">
                <div className="section-heading">
                  <div>
                    <h2>Upcoming Deadlines</h2>
                    <p>Tasks due in the next seven days</p>
                  </div>

                  <button
                    className="text-btn"
                    onClick={() => setActiveView("tasks")}
                  >
                    View all
                  </button>
                </div>

                {loading ? (
                  <p className="muted">Loading tasks...</p>
                ) : upcomingTasks.length ? (
                  upcomingTasks.map(renderTaskCard)
                ) : (
                  <div className="empty-state">
                    <span>✓</span>
                    <h3>You're all caught up!</h3>
                    <p>
                      No upcoming deadlines in the next seven days.
                    </p>
                  </div>
                )}
              </div>

              <div className="panel progress-panel">
                <h2>Overall Progress</h2>
                <p>Your completed tasks</p>

                <div
                  className="progress-circle"
                  style={{ "--progress": `${completion}%` }}
                >
                  <div>
                    <strong>{completion}%</strong>
                    <span>Completed</span>
                  </div>
                </div>

                <p className="muted">
                  {submitted} of {total} tasks submitted
                </p>
              </div>
            </section>

            <section className="panel">
              <div className="section-heading">
                <div>
                  <h2>Recent Tasks</h2>
                  <p>Your latest academic activities</p>
                </div>

                <button
                  className="text-btn"
                  onClick={() => setActiveView("tasks")}
                >
                  View all
                </button>
              </div>

              {loading ? (
                <p className="muted">Loading tasks...</p>
              ) : tasks.length ? (
                [...tasks]
                  .slice(-4)
                  .reverse()
                  .map(renderTaskCard)
              ) : (
                <div className="empty-state">
                  <h3>No tasks added yet</h3>
                  <p>
                    Start by adding your first academic task.
                  </p>

                  <button
                    className="primary-btn"
                    onClick={openAddTask}
                  >
                    Add your first task
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {activeView === "tasks" && (
          <section className="panel">
            <div className="section-heading">
              <div>
                <h2>All Tasks</h2>
                <p>
                  Assignments, projects, practicals, exams and more.
                </p>
              </div>

              <span className="count-pill">
                {filteredTasks.length} tasks
              </span>
            </div>

            <div className="filters">
              <input
                type="text"
                placeholder="Search tasks or subjects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All statuses</option>
                <option value="Pending">Pending</option>
                <option value="Submitted">Submitted</option>
                <option value="Overdue">Overdue</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="All">All types</option>

                {TASK_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="All">All priorities</option>

                {PRIORITIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="date">Sort by due date</option>
                <option value="priority">Sort by priority</option>
                <option value="title">Sort by title</option>
              </select>
            </div>

            {loading ? (
              <p className="muted">Loading tasks...</p>
            ) : filteredTasks.length ? (
              <div className="task-list">
                {filteredTasks.map(renderTaskCard)}
              </div>
            ) : (
              <div className="empty-state">
                <h3>No matching tasks found</h3>
                <p>
                  Try changing your search or filters.
                </p>
              </div>
            )}
          </section>
        )}

        {activeView === "add" && (
          <section className="panel form-panel">
            <div className="section-heading">
              <div>
                <h2>
                  {editingId
                    ? "Edit Task"
                    : "Create a New Task"}
                </h2>

                <p>
                  Add any type of academic activity to CampusTrack.
                </p>
              </div>
            </div>

            <form
              onSubmit={saveTask}
              className="task-form"
            >
              <label>
                Task Title

                <input
                  type="text"
                  placeholder="e.g. Database Management project"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </label>

              <label>
                Subject

                <input
                  type="text"
                  placeholder="e.g. DBMS"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </label>

              <div className="form-row">
                <label>
                  Task Type

                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    {TASK_TYPES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Due Date

                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    required
                  />
                </label>
              </div>

              <label>
                Priority

                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  {PRIORITIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => {
                    resetForm();
                    setError("");
                    setActiveView("tasks");
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Create Task"}
                </button>
              </div>
            </form>
          </section>
        )}

        {activeView === "calendar" && (
          <section className="panel calendar-panel">
            <div className="section-heading">
              <div>
                <h2>
                  {calendarDate.toLocaleDateString("en-IN", {
                    month: "long",
                    year: "numeric",
                  })}
                </h2>

                <p>See your academic deadlines by date.</p>
              </div>

              <div className="calendar-controls">
                <button
                  className="secondary-btn"
                  onClick={() => changeMonth(-1)}
                >
                  ←
                </button>

                <button
                  className="secondary-btn"
                  onClick={() => setCalendarDate(new Date())}
                >
                  Today
                </button>

                <button
                  className="secondary-btn"
                  onClick={() => changeMonth(1)}
                >
                  →
                </button>
              </div>
            </div>

            {loading ? (
              <p className="muted">Loading calendar...</p>
            ) : (
              <div className="calendar-grid">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                  (day) => (
                    <div className="calendar-weekday" key={day}>
                      {day}
                    </div>
                  )
                )}

                {calendarCells.map((day, index) => {
                  if (!day) {
                    return (
                      <div
                        className="calendar-cell blank"
                        key={`blank-${index}`}
                      />
                    );
                  }

                  const key = `${calendarDate.getFullYear()}-${String(
                    calendarDate.getMonth() + 1
                  ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

                  const dayTasks = tasks.filter(
                    (item) => dateKey(item.dueDate) === key
                  );

                  return (
                    <div
                      className={`calendar-cell ${
                        key === today() ? "today" : ""
                      }`}
                      key={key}
                    >
                      <strong>{day}</strong>

                      {dayTasks.map((item) => (
                        <div
                          className="calendar-task"
                          key={item._id}
                          title={item.title}
                        >
                          {item.title}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activeView === "analytics" && (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <span>Total Tasks</span>
                <strong>{total}</strong>
              </div>

              <div className="stat-card">
                <span>Submitted</span>
                <strong>{submitted}</strong>
              </div>

              <div className="stat-card">
                <span>Pending</span>
                <strong>{pending}</strong>
              </div>

              <div className="stat-card">
                <span>Completion Rate</span>
                <strong>{completion}%</strong>
              </div>
            </section>

            <section className="panel">
              <h2>Subject-wise Progress</h2>

              <p className="muted">
                Track your completed work for each subject.
              </p>

              {subjectStats.length ? (
                subjectStats.map((item) => (
                  <div
                    className="subject-progress"
                    key={item.subject}
                  >
                    <div className="subject-progress-heading">
                      <strong>{item.subject}</strong>

                      <span>
                        {item.done}/{item.total} completed ·{" "}
                        {item.percentage}%
                      </span>
                    </div>

                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${item.percentage}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <h3>No analytics yet</h3>
                  <p>
                    Add tasks to see your subject-wise progress.
                  </p>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;