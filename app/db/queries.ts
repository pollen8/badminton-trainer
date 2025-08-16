import { getDatabase } from './database';
import type { Exercise, Plan, WorkoutSession, ExerciseSet, ProgressLog, User, UserWeight } from './types';

const db = () => getDatabase();

// Exercise queries
export const exerciseQueries = {
  getAll: () => {
    return db().prepare('SELECT * FROM exercises WHERE deleted = FALSE ORDER BY name').all() as Exercise[];
  },
  
  getByCategory: (category: string) => {
    return db().prepare('SELECT * FROM exercises WHERE category = ? AND deleted = FALSE ORDER BY name').all(category) as Exercise[];
  },
  
  getById: (id: number) => {
    return db().prepare('SELECT * FROM exercises WHERE id = ?').get(id) as Exercise | undefined;
  },
  
  create: (exercise: Omit<Exercise, 'id' | 'created_at'>) => {
    const stmt = db().prepare(`
      INSERT INTO exercises (name, category, instructions, form_tips, target_muscles)
      VALUES (?, ?, ?, ?, ?)
    `);
    return stmt.run(exercise.name, exercise.category, exercise.instructions, exercise.form_tips, exercise.target_muscles);
  },
  
  update: (id: number, exercise: Omit<Exercise, 'id' | 'created_at' | 'deleted'>) => {
    const stmt = db().prepare(`
      UPDATE exercises 
      SET name = ?, category = ?, instructions = ?, form_tips = ?, target_muscles = ?
      WHERE id = ?
    `);
    return stmt.run(exercise.name, exercise.category, exercise.instructions, exercise.form_tips, exercise.target_muscles, id);
  },
  
  softDelete: (id: number) => {
    const stmt = db().prepare('UPDATE exercises SET deleted = TRUE WHERE id = ?');
    return stmt.run(id);
  }
};

// Plan queries
export const planQueries = {
  getAll: () => {
    const plans = db().prepare('SELECT * FROM plans ORDER BY created_at DESC').all() as any[];
    return plans.map(plan => ({ ...plan, published: Boolean(plan.published) })) as Plan[];
  },
  
  getById: (id: number) => {
    const plan = db().prepare('SELECT * FROM plans WHERE id = ?').get(id) as any;
    return plan ? { ...plan, published: Boolean(plan.published) } as Plan : undefined;
  },
  
  getWithSessionCount: () => {
    const stmt = db().prepare(`
      SELECT w.*, COUNT(ws.id) as session_count
      FROM plans w
      LEFT JOIN workout_sessions ws ON w.id = ws.plan_id
      GROUP BY w.id
      ORDER BY w.created_at DESC
    `);
    const plans = stmt.all() as any[];
    return plans.map(plan => ({ ...plan, published: Boolean(plan.published) }));
  },

  create: (plan: Omit<Plan, 'id' | 'created_at' | 'updated_at'>) => {
    const stmt = db().prepare(`
      INSERT INTO plans (name, description, published)
      VALUES (?, ?, ?)
    `);
    return stmt.run(plan.name, plan.description, (plan.published ?? false) ? 1 : 0);
  },

  update: (id: number, plan: Partial<Omit<Plan, 'id' | 'created_at' | 'updated_at'>>) => {
    const fields = [];
    const values = [];
    
    if (plan.name !== undefined) { fields.push('name = ?'); values.push(plan.name); }
    if (plan.description !== undefined) { fields.push('description = ?'); values.push(plan.description); }
    if (plan.published !== undefined) { fields.push('published = ?'); values.push(plan.published ? 1 : 0); }
    
    if (fields.length === 0) return;
    
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);
    
    const stmt = db().prepare(`UPDATE plans SET ${fields.join(', ')} WHERE id = ?`);
    return stmt.run(...values);
  },

  softDelete: (id: number) => {
    // Delete all related sessions and sets first (CASCADE DELETE should handle this)
    const stmt = db().prepare('DELETE FROM plans WHERE id = ?');
    return stmt.run(id);
  }
};

// Workout session queries
export const sessionQueries = {
  getAll: () => {
    const stmt = db().prepare(`
      SELECT ws.*, w.name as plan_name
      FROM workout_sessions ws
      JOIN plans w ON ws.plan_id = w.id
      ORDER BY ws.created_at DESC
    `);
    return stmt.all();
  },

  getByPlanId: (planId: number) => {
    return db().prepare('SELECT * FROM workout_sessions WHERE plan_id = ? ORDER BY created_at').all(planId) as WorkoutSession[];
  },
  
  getById: (id: number) => {
    const stmt = db().prepare(`
      SELECT ws.*, w.name as plan_name
      FROM workout_sessions ws
      JOIN plans w ON ws.plan_id = w.id
      WHERE ws.id = ?
    `);
    return stmt.get(id);
  },

  getWithExerciseCount: () => {
    const stmt = db().prepare(`
      SELECT ws.*, w.name as plan_name, w.published as plan_published, COUNT(es.id) as exercise_count
      FROM workout_sessions ws
      JOIN plans w ON ws.plan_id = w.id
      LEFT JOIN exercise_sets es ON ws.id = es.session_id
      GROUP BY ws.id
      ORDER BY ws.created_at DESC
    `);
    const sessions = stmt.all() as any[];
    return sessions.map(session => ({ ...session, plan_published: Boolean(session.plan_published) }));
  },
  
  create: (session: Omit<WorkoutSession, 'id' | 'created_at'>) => {
    const stmt = db().prepare(`
      INSERT INTO workout_sessions (plan_id, name)
      VALUES (?, ?)
    `);
    return stmt.run(session.plan_id, session.name);
  },

  update: (id: number, session: Partial<Omit<WorkoutSession, 'id' | 'created_at'>>) => {
    const fields = [];
    const values = [];
    
    if (session.plan_id !== undefined) { fields.push('plan_id = ?'); values.push(session.plan_id); }
    if (session.name !== undefined) { fields.push('name = ?'); values.push(session.name); }
    
    values.push(id);
    
    const stmt = db().prepare(`UPDATE workout_sessions SET ${fields.join(', ')} WHERE id = ?`);
    return stmt.run(...values);
  },
  

  softDelete: (id: number) => {
    // Delete all related exercise sets first (CASCADE DELETE should handle this)
    const stmt = db().prepare('DELETE FROM workout_sessions WHERE id = ?');
    return stmt.run(id);
  }
};

// Exercise set queries
export const setQueries = {
  getAll: () => {
    const stmt = db().prepare(`
      SELECT es.*, e.name as exercise_name, e.category, ws.name as session_name
      FROM exercise_sets es
      JOIN exercises e ON es.exercise_id = e.id
      JOIN workout_sessions ws ON es.session_id = ws.id
      WHERE e.deleted = FALSE
      ORDER BY es.created_at DESC
    `);
    return stmt.all();
  },

  getById: (id: number) => {
    const stmt = db().prepare(`
      SELECT es.*, e.name as exercise_name, e.category, e.instructions, e.form_tips, ws.name as session_name
      FROM exercise_sets es
      JOIN exercises e ON es.exercise_id = e.id
      JOIN workout_sessions ws ON es.session_id = ws.id
      WHERE es.id = ?
    `);
    return stmt.get(id);
  },

  getBySessionId: (sessionId: number) => {
    const stmt = db().prepare(`
      SELECT es.*, e.name as exercise_name, e.instructions, e.form_tips
      FROM exercise_sets es
      JOIN exercises e ON es.exercise_id = e.id
      WHERE es.session_id = ? AND e.deleted = FALSE
      ORDER BY es.set_order
    `);
    return stmt.all(sessionId);
  },
  
  create: (set: Omit<ExerciseSet, 'id' | 'created_at' | 'completed'>) => {
    const stmt = db().prepare(`
      INSERT INTO exercise_sets (session_id, exercise_id, set_order, target_reps, target_duration_seconds, target_rest_seconds)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(
      set.session_id,
      set.exercise_id,
      set.set_order,
      set.target_reps,
      set.target_duration_seconds,
      set.target_rest_seconds
    );
  },

  update: (id: number, set: Partial<Omit<ExerciseSet, 'id' | 'created_at'>>) => {
    const fields = [];
    const values = [];
    
    if (set.exercise_id !== undefined) { fields.push('exercise_id = ?'); values.push(set.exercise_id); }
    if (set.set_order !== undefined) { fields.push('set_order = ?'); values.push(set.set_order); }
    if (set.target_reps !== undefined) { fields.push('target_reps = ?'); values.push(set.target_reps); }
    if (set.target_duration_seconds !== undefined) { fields.push('target_duration_seconds = ?'); values.push(set.target_duration_seconds); }
    if (set.target_rest_seconds !== undefined) { fields.push('target_rest_seconds = ?'); values.push(set.target_rest_seconds); }
    if (set.actual_reps !== undefined) { fields.push('actual_reps = ?'); values.push(set.actual_reps); }
    if (set.actual_duration_seconds !== undefined) { fields.push('actual_duration_seconds = ?'); values.push(set.actual_duration_seconds); }
    if (set.completed !== undefined) { fields.push('completed = ?'); values.push(set.completed); }
    
    values.push(id);
    
    const query = `UPDATE exercise_sets SET ${fields.join(', ')} WHERE id = ?`;
    console.log('Executing SQL:', query);
    console.log('With values:', values);
    
    const stmt = db().prepare(query);
    const result = stmt.run(...values);
    console.log('SQL execution result:', result);
    
    return result;
  },
  
  complete: (id: number, actualReps?: number, actualDuration?: number) => {
    const stmt = db().prepare(`
      UPDATE exercise_sets 
      SET completed = TRUE, actual_reps = ?, actual_duration_seconds = ?
      WHERE id = ?
    `);
    return stmt.run(actualReps, actualDuration, id);
  },

  softDelete: (id: number) => {
    const stmt = db().prepare('DELETE FROM exercise_sets WHERE id = ?');
    return stmt.run(id);
  }
};

// Progress queries
export const progressQueries = {
  getByExerciseId: (exerciseId: number, limit = 30) => {
    return db().prepare(`
      SELECT * FROM progress_logs 
      WHERE exercise_id = ? 
      ORDER BY date DESC, created_at DESC 
      LIMIT ?
    `).all(exerciseId, limit) as ProgressLog[];
  },
  
  create: (progress: Omit<ProgressLog, 'id' | 'created_at'>) => {
    const stmt = db().prepare(`
      INSERT INTO progress_logs (exercise_id, date, metric_type, value)
      VALUES (?, ?, ?, ?)
    `);
    return stmt.run(progress.exercise_id, progress.date, progress.metric_type, progress.value);
  }
};

// Calendar queries
export const calendarQueries = {
  getPlansAndSessions: (startDate: string, endDate: string) => {
    const stmt = db().prepare(`
      SELECT 
        'plan' as type,
        w.id,
        w.name,
        w.description,
        w.created_at as date,
        NULL as plan_name,
        NULL as completed_at
      FROM plans w
      WHERE DATE(w.created_at) >= ? AND DATE(w.created_at) <= ?
      
      UNION ALL
      
      SELECT 
        'session' as type,
        ws.id,
        ws.name,
        NULL as description,
        ws.created_at as date,
        w.name as plan_name,
        NULL as completed_at
      FROM workout_sessions ws
      JOIN plans w ON ws.plan_id = w.id
      WHERE DATE(ws.created_at) >= ? AND DATE(ws.created_at) <= ?
      
      ORDER BY date ASC, type ASC
    `);
    return stmt.all(startDate, endDate, startDate, endDate);
  },

  getMonthData: (year: number, month: number) => {
    // Get first and last day of the month
    const firstDay = new Date(year, month - 1, 1).toISOString().split('T')[0];
    const lastDay = new Date(year, month, 0).toISOString().split('T')[0];
    
    return calendarQueries.getPlansAndSessions(firstDay, lastDay);
  }
};

// User plans queries
export const userPlanQueries = {
  create: (userPlan: { user_id: string; plan_id: number; start_date: string; status?: string }) => {
    const stmt = db().prepare(`
      INSERT INTO user_plans (user_id, plan_id, start_date, status)
      VALUES (?, ?, ?, ?)
    `);
    return stmt.run(userPlan.user_id, userPlan.plan_id, userPlan.start_date, userPlan.status || 'not_completed');
  },

  getByUserId: (userId: string) => {
    const stmt = db().prepare(`
      SELECT 
        up.*,
        p.name as plan_name,
        p.description as plan_description
      FROM user_plans up
      JOIN plans p ON up.plan_id = p.id
      WHERE up.user_id = ?
      ORDER BY up.start_date DESC
    `);
    return stmt.all(userId);
  },

  getById: (id: number) => {
    const stmt = db().prepare(`
      SELECT 
        up.*,
        p.name as plan_name,
        p.description as plan_description
      FROM user_plans up
      JOIN plans p ON up.plan_id = p.id
      WHERE up.id = ?
    `);
    return stmt.get(id);
  },

  update: (id: number, userPlan: { start_date?: string; status?: string }) => {
    const fields = [];
    const values = [];
    
    if (userPlan.start_date !== undefined) { fields.push('start_date = ?'); values.push(userPlan.start_date); }
    if (userPlan.status !== undefined) { fields.push('status = ?'); values.push(userPlan.status); }
    
    if (fields.length === 0) return;
    
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);
    
    const stmt = db().prepare(`UPDATE user_plans SET ${fields.join(', ')} WHERE id = ?`);
    return stmt.run(...values);
  },

  complete: (id: number) => {
    const stmt = db().prepare(`
      UPDATE user_plans 
      SET status = 'completed', updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    return stmt.run(id);
  },

  uncomplete: (id: number) => {
    const stmt = db().prepare(`
      UPDATE user_plans 
      SET status = 'not_completed', updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    return stmt.run(id);
  },

  delete: (id: number) => {
    const stmt = db().prepare(`DELETE FROM user_plans WHERE id = ?`);
    return stmt.run(id);
  },

  getByUserAndPlan: (userId: string, planId: number) => {
    const stmt = db().prepare(`
      SELECT 
        up.*,
        p.name as plan_name,
        p.description as plan_description
      FROM user_plans up
      JOIN plans p ON up.plan_id = p.id
      WHERE up.user_id = ? AND up.plan_id = ?
      ORDER BY up.start_date DESC
    `);
    return stmt.all(userId, planId);
  }
};

// User queries
export const userQueries = {
  getAll: () => {
    return db().prepare('SELECT * FROM users ORDER BY created_at DESC').all() as User[];
  },

  getById: (id: number) => {
    return db().prepare('SELECT * FROM users WHERE id = ?').get(id) as User;
  },

  getByEmail: (email: string) => {
    return db().prepare('SELECT * FROM users WHERE email = ?').get(email) as User;
  },

  getByClerkId: (clerkId: string) => {
    return db().prepare('SELECT * FROM users WHERE clerk_id = ?').get(clerkId) as User;
  },

  create: (user: Omit<User, 'id' | 'created_at' | 'updated_at'>) => {
    const stmt = db().prepare(`
      INSERT INTO users (clerk_id, name, email, age, weight_kg, height_cm, exercise_frequency_per_week, badminton_level, current_plan_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(
      user.clerk_id,
      user.name,
      user.email,
      user.age,
      user.weight_kg,
      user.height_cm,
      user.exercise_frequency_per_week,
      user.badminton_level,
      user.current_plan_id
    );
  },

  update: (id: number, user: Partial<Omit<User, 'id' | 'created_at' | 'updated_at'>>) => {
    const fields = [];
    const values = [];
    
    if (user.clerk_id !== undefined) { fields.push('clerk_id = ?'); values.push(user.clerk_id); }
    if (user.name !== undefined) { fields.push('name = ?'); values.push(user.name); }
    if (user.email !== undefined) { fields.push('email = ?'); values.push(user.email); }
    if (user.age !== undefined) { fields.push('age = ?'); values.push(user.age); }
    if (user.weight_kg !== undefined) { fields.push('weight_kg = ?'); values.push(user.weight_kg); }
    if (user.height_cm !== undefined) { fields.push('height_cm = ?'); values.push(user.height_cm); }
    if (user.exercise_frequency_per_week !== undefined) { fields.push('exercise_frequency_per_week = ?'); values.push(user.exercise_frequency_per_week); }
    if (user.badminton_level !== undefined) { fields.push('badminton_level = ?'); values.push(user.badminton_level); }
    if (user.current_plan_id !== undefined) { fields.push('current_plan_id = ?'); values.push(user.current_plan_id); }
    
    if (fields.length === 0) return;
    
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);
    
    const stmt = db().prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`);
    return stmt.run(...values);
  },

  delete: (id: number) => {
    const stmt = db().prepare('DELETE FROM users WHERE id = ?');
    return stmt.run(id);
  }
};

// User weight queries
export const userWeightQueries = {
  getAll: () => {
    return db().prepare('SELECT * FROM user_weight ORDER BY recorded_at DESC').all() as UserWeight[];
  },

  getByUserId: (userId: number, limit = 50) => {
    return db().prepare(`
      SELECT * FROM user_weight 
      WHERE user_id = ? 
      ORDER BY recorded_at DESC 
      LIMIT ?
    `).all(userId, limit) as UserWeight[];
  },

  getById: (id: number) => {
    return db().prepare('SELECT * FROM user_weight WHERE id = ?').get(id) as UserWeight | undefined;
  },

  getLatestByUserId: (userId: number) => {
    return db().prepare(`
      SELECT * FROM user_weight 
      WHERE user_id = ? 
      ORDER BY recorded_at DESC 
      LIMIT 1
    `).get(userId) as UserWeight | undefined;
  },

  create: (userWeight: Omit<UserWeight, 'id'>) => {
    const stmt = db().prepare(`
      INSERT INTO user_weight (user_id, weight_kg, recorded_at, notes)
      VALUES (?, ?, ?, ?)
    `);
    return stmt.run(
      userWeight.user_id,
      userWeight.weight_kg,
      userWeight.recorded_at || new Date().toISOString(),
      userWeight.notes
    );
  },

  update: (id: number, userWeight: Partial<Omit<UserWeight, 'id'>>) => {
    const fields = [];
    const values = [];
    
    if (userWeight.weight_kg !== undefined) { fields.push('weight_kg = ?'); values.push(userWeight.weight_kg); }
    if (userWeight.recorded_at !== undefined) { fields.push('recorded_at = ?'); values.push(userWeight.recorded_at); }
    if (userWeight.notes !== undefined) { fields.push('notes = ?'); values.push(userWeight.notes); }
    
    if (fields.length === 0) return;
    
    values.push(id);
    
    const stmt = db().prepare(`UPDATE user_weight SET ${fields.join(', ')} WHERE id = ?`);
    return stmt.run(...values);
  },

  delete: (id: number) => {
    const stmt = db().prepare('DELETE FROM user_weight WHERE id = ?');
    return stmt.run(id);
  }
};