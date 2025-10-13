-- Task Management Database Schema
-- Based on TypeScript models analysis

-- Users table (for assignees and creators)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    avatar_url VARCHAR(500),
    role VARCHAR(50) DEFAULT 'user',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tasks table (main task entity)
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in-progress', 'completed', 'cancelled', 'on-hold')),
    priority VARCHAR(10) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    assignee_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    due_date TIMESTAMP,
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    notes TEXT,
    is_active BOOLEAN DEFAULT true
);

-- Task tags (many-to-many relationship)
CREATE TABLE task_tags (
    id SERIAL PRIMARY KEY,
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    tag_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(task_id, tag_name)
);

-- Task attachments
CREATE TABLE task_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    uploaded_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Time entries (for time tracking)
CREATE TABLE time_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP,
    duration_minutes INTEGER DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Task comments
CREATE TABLE task_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    author_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Task history (audit trail)
CREATE TABLE task_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL CHECK (action IN (
        'created', 'moved', 'timer-started', 'timer-stopped', 
        'assigned', 'priority-changed', 'due-date-set', 
        'comment-added', 'attachment-added', 'completed'
    )),
    description TEXT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    metadata JSONB,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Work sessions (for time tracking)
CREATE TABLE work_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id VARCHAR(100) NOT NULL,
    check_in_time TIMESTAMP NOT NULL,
    check_out_time TIMESTAMP,
    total_working_time_ms BIGINT DEFAULT 0,
    total_break_time_ms BIGINT DEFAULT 0,
    total_lunch_time_ms BIGINT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Break sessions
CREATE TABLE break_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    work_session_id UUID NOT NULL REFERENCES work_sessions(id) ON DELETE CASCADE,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP,
    duration_ms BIGINT DEFAULT 0,
    type VARCHAR(10) NOT NULL CHECK (type IN ('break', 'lunch')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Session events (audit trail for sessions)
CREATE TABLE session_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(20) NOT NULL CHECK (type IN (
        'checkin', 'checkout', 'break_start', 'break_end', 
        'lunch_start', 'lunch_end'
    )),
    session_id UUID NOT NULL REFERENCES work_sessions(id) ON DELETE CASCADE,
    employee_id VARCHAR(100) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data JSONB
);

-- Indexes for better performance
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_priority ON tasks(priority);
CREATE INDEX idx_tasks_assignee ON tasks(assignee_id);
CREATE INDEX idx_tasks_created_by ON tasks(created_by);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_created_at ON tasks(created_at);

CREATE INDEX idx_time_entries_task_id ON time_entries(task_id);
CREATE INDEX idx_time_entries_user_id ON time_entries(user_id);
CREATE INDEX idx_time_entries_start_time ON time_entries(start_time);

CREATE INDEX idx_task_comments_task_id ON task_comments(task_id);
CREATE INDEX idx_task_comments_author ON task_comments(author_id);

CREATE INDEX idx_task_history_task_id ON task_history(task_id);
CREATE INDEX idx_task_history_timestamp ON task_history(timestamp);

CREATE INDEX idx_work_sessions_employee ON work_sessions(employee_id);
CREATE INDEX idx_work_sessions_check_in ON work_sessions(check_in_time);

CREATE INDEX idx_break_sessions_work_session ON break_sessions(work_session_id);

CREATE INDEX idx_session_events_session ON session_events(session_id);
CREATE INDEX idx_session_events_employee ON session_events(employee_id);

-- Triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_time_entries_updated_at BEFORE UPDATE ON time_entries
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_task_comments_updated_at BEFORE UPDATE ON task_comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_work_sessions_updated_at BEFORE UPDATE ON work_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Views for common queries
CREATE VIEW task_analytics AS
SELECT 
    t.id,
    t.title,
    t.status,
    t.priority,
    t.assignee_id,
    u.name as assignee_name,
    u.email as assignee_email,
    t.created_by,
    creator.name as created_by_name,
    t.created_at,
    t.updated_at,
    t.due_date,
    t.estimated_hours,
    t.actual_hours,
    t.notes,
    COALESCE(SUM(te.duration_minutes), 0) as total_time_spent_minutes,
    COALESCE(AVG(te.duration_minutes), 0) as average_session_duration,
    COUNT(te.id) as total_sessions,
    CASE 
        WHEN t.estimated_hours > 0 THEN 
            ROUND((COALESCE(SUM(te.duration_minutes), 0) / 60.0 / t.estimated_hours) * 100, 2)
        ELSE NULL 
    END as time_efficiency_percentage,
    MAX(te.start_time) as last_activity,
    CASE 
        WHEN EXISTS(
            SELECT 1 FROM time_entries te2 
            WHERE te2.task_id = t.id 
            AND te2.end_time IS NULL
        ) THEN true 
        ELSE false 
    END as is_active_timer
FROM tasks t
LEFT JOIN users u ON t.assignee_id = u.id
LEFT JOIN users creator ON t.created_by = creator.id
LEFT JOIN time_entries te ON t.id = te.task_id
WHERE t.is_active = true
GROUP BY t.id, t.title, t.status, t.priority, t.assignee_id, u.name, u.email, 
         t.created_by, creator.name, t.created_at, t.updated_at, t.due_date, 
         t.estimated_hours, t.actual_hours, t.notes;

-- Task statistics view
CREATE VIEW task_stats AS
SELECT 
    COUNT(*) as total_tasks,
    COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_tasks,
    COUNT(CASE WHEN status = 'in-progress' THEN 1 END) as in_progress_tasks,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_tasks,
    COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_tasks,
    COUNT(CASE WHEN status = 'on-hold' THEN 1 END) as on_hold_tasks,
    COUNT(CASE WHEN priority = 'high' OR priority = 'urgent' THEN 1 END) as high_priority_tasks,
    COUNT(CASE WHEN due_date < CURRENT_TIMESTAMP AND status NOT IN ('completed', 'cancelled') THEN 1 END) as overdue_tasks,
    COALESCE(SUM(actual_hours), 0) as total_actual_hours,
    COALESCE(AVG(actual_hours), 0) as average_completion_hours,
    COUNT(CASE WHEN EXISTS(
        SELECT 1 FROM time_entries te 
        WHERE te.task_id = tasks.id 
        AND te.end_time IS NULL
    ) THEN 1 END) as active_time_tracking_tasks
FROM tasks 
WHERE is_active = true;

-- Sample data insertion
INSERT INTO users (name, email, role) VALUES
('John Doe', 'john.doe@company.com', 'user'),
('Jane Smith', 'jane.smith@company.com', 'user'),
('Mike Wilson', 'mike.wilson@company.com', 'user'),
('Sarah Jones', 'sarah.jones@company.com', 'user'),
('Admin User', 'admin@company.com', 'admin');

-- Sample tasks
INSERT INTO tasks (title, description, status, priority, assignee_id, created_by, due_date, estimated_hours) VALUES
('Implement User Authentication', 'Create secure login system with JWT tokens', 'in-progress', 'high', 1, 5, CURRENT_TIMESTAMP + INTERVAL '10 days', 8.0),
('Database Schema Design', 'Design and implement database schema for the application', 'completed', 'medium', 2, 5, CURRENT_TIMESTAMP - INTERVAL '5 days', 12.0),
('Mobile App Testing', 'Comprehensive testing of mobile application', 'pending', 'urgent', NULL, 5, CURRENT_TIMESTAMP + INTERVAL '3 days', 16.0),
('API Documentation Update', 'Update API documentation with latest endpoints', 'in-progress', 'medium', 3, 5, CURRENT_TIMESTAMP + INTERVAL '7 days', 6.0),
('User Interface Redesign', 'Redesign the main user interface components', 'completed', 'high', 4, 5, CURRENT_TIMESTAMP - INTERVAL '2 days', 20.0);

-- Sample task tags
INSERT INTO task_tags (task_id, tag_name) VALUES
((SELECT id FROM tasks WHERE title = 'Implement User Authentication'), 'auth'),
((SELECT id FROM tasks WHERE title = 'Implement User Authentication'), 'security'),
((SELECT id FROM tasks WHERE title = 'Implement User Authentication'), 'backend'),
((SELECT id FROM tasks WHERE title = 'Database Schema Design'), 'database'),
((SELECT id FROM tasks WHERE title = 'Database Schema Design'), 'backend'),
((SELECT id FROM tasks WHERE title = 'Mobile App Testing'), 'testing'),
((SELECT id FROM tasks WHERE title = 'Mobile App Testing'), 'mobile'),
((SELECT id FROM tasks WHERE title = 'API Documentation Update'), 'documentation'),
((SELECT id FROM tasks WHERE title = 'API Documentation Update'), 'api'),
((SELECT id FROM tasks WHERE title = 'User Interface Redesign'), 'frontend'),
((SELECT id FROM tasks WHERE title = 'User Interface Redesign'), 'ui'),
((SELECT id FROM tasks WHERE title = 'User Interface Redesign'), 'ux');
