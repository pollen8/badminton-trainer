import { getTauriDatabase } from "../tauri-database";

/**
 * Migration: Create age-based badminton training plans with progressive difficulty
 * Creates plans for different age ranges: Youth (8-14), Teen (15-17), Adult (18-35), Senior (36-50), Master (51+)
 * Each age range has 4 progressive difficulty levels: Beginner, Intermediate, Advanced, Expert
 */
export async function createAgeBasedPlans() {
  const db = await getTauriDatabase();
  
  console.log("Starting migration: Create age-based badminton training plans...");
  
  try {
    console.log("Force creating age-based plans (ignoring duplicates)...");

    // Define age ranges and their characteristics
    const ageRanges = [
      {
        name: "Youth",
        ageRange: "8-14",
        description: "Fun-focused training building fundamental movement skills and badminton basics",
        sessionDuration: { beginner: 30, intermediate: 35, advanced: 40, expert: 45 },
        intensity: { beginner: "Low", intermediate: "Low-Medium", advanced: "Medium", expert: "Medium" },
        focus: "Coordination, basic technique, enjoyment"
      },
      {
        name: "Teen",
        ageRange: "15-17",
        description: "Skill development with increased training volume and competitive preparation",
        sessionDuration: { beginner: 45, intermediate: 50, advanced: 55, expert: 60 },
        intensity: { beginner: "Medium", intermediate: "Medium", advanced: "Medium-High", expert: "High" },
        focus: "Technique refinement, fitness building, competitive skills"
      },
      {
        name: "Adult",
        ageRange: "18-35",
        description: "Performance-oriented training for peak physical capability and competitive play",
        sessionDuration: { beginner: 60, intermediate: 65, advanced: 70, expert: 75 },
        intensity: { beginner: "Medium", intermediate: "Medium-High", advanced: "High", expert: "Very High" },
        focus: "Peak performance, advanced tactics, high-intensity training"
      },
      {
        name: "Senior",
        ageRange: "36-50",
        description: "Balanced training maintaining fitness while preventing injury and supporting longevity",
        sessionDuration: { beginner: 50, intermediate: 55, advanced: 60, expert: 65 },
        intensity: { beginner: "Low-Medium", intermediate: "Medium", advanced: "Medium-High", expert: "High" },
        focus: "Injury prevention, skill maintenance, smart training"
      },
      {
        name: "Master",
        ageRange: "51+",
        description: "Health-focused training emphasizing mobility, balance, and sustainable badminton enjoyment",
        sessionDuration: { beginner: 40, intermediate: 45, advanced: 50, expert: 55 },
        intensity: { beginner: "Low", intermediate: "Low-Medium", advanced: "Medium", expert: "Medium-High" },
        focus: "Health maintenance, mobility, enjoyment, social play"
      }
    ];

    const levels = ["Beginner", "Intermediate", "Advanced", "Expert"];
    let plansCreated = 0;

    // Create plans for each age range and difficulty level
    for (const ageGroup of ageRanges) {
      console.log(`Creating plans for age group: ${ageGroup.name}`);
      for (const level of levels) {
        const levelLower = level.toLowerCase() as keyof typeof ageGroup.sessionDuration;
        const planName = `${ageGroup.name} (${ageGroup.ageRange}) - ${level}`;
        console.log(`Creating plan: ${planName}`);
        
        const planDescription = `${ageGroup.description}

**Target Age:** ${ageGroup.ageRange} years
**Level:** ${level}
**Session Duration:** ${ageGroup.sessionDuration[levelLower]} minutes
**Intensity:** ${ageGroup.intensity[levelLower]}
**Focus:** ${ageGroup.focus}

This plan is specifically designed for ${ageGroup.name.toLowerCase()} badminton players at the ${level.toLowerCase()} level, with age-appropriate exercises and progression.`;

        // Insert plan (let database auto-increment the ID)
        console.log(`Inserting plan into database...`);
        const result = await db.execute(
          `INSERT INTO plans (name, description, published, duration_weeks, created_at, updated_at) 
           VALUES (?, ?, TRUE, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
          [planName, planDescription]
        );

        // Get the auto-generated plan ID
        const planId = result.lastInsertId;
        console.log(`Plan created with ID: ${planId}`);

        // Create sessions for this plan
        console.log(`Creating sessions for plan ID: ${planId}`);
        await createSessionsForPlan(db, planId, ageGroup, level, levelLower);
        
        plansCreated++;
      }
    }

    console.log(`Successfully created ${plansCreated} age-based badminton training plans with sessions!`);
    
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
}

async function createSessionsForPlan(
  db: any, 
  planId: number, 
  ageGroup: any, 
  level: string, 
  levelKey: keyof typeof ageGroup.sessionDuration
) {
  const sessions = getSessionsForAgeAndLevel(ageGroup, level, levelKey);
  console.log(`Creating ${sessions.length} sessions for plan ${planId}`);
  
  for (let i = 0; i < sessions.length; i++) {
    const session = sessions[i];
    console.log(`Creating session: ${session.name} (${session.sessionType})`);
    
    // Create the session
    const sessionResult = await db.execute(
      `INSERT INTO sessions (plan_id, name, description, created_at, updated_at)
       VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [planId, session.name, session.description]
    );
    
    const sessionId = sessionResult.lastInsertId;
    console.log(`Session created with ID: ${sessionId}`);
    
    // Add exercises to this session based on session type
    console.log(`Adding exercises to session ${sessionId} of type ${session.sessionType}`);
    await createExerciseSetsForSession(db, sessionId, session.sessionType, level, ageGroup.name);
  }
}

function getSessionsForAgeAndLevel(ageGroup: any, level: string, levelKey: keyof typeof ageGroup.sessionDuration) {
  const duration = ageGroup.sessionDuration[levelKey];
  const ageGroupName = ageGroup.name;
  
  // Base sessions that all levels share, but with different intensities
  const baseSessions = [
    {
      name: "Foundation & Movement",
      sessionType: "foundation",
      description: getSessionDescription(ageGroupName, level, duration, "foundation")
    },
    {
      name: "Power & Agility",
      sessionType: "power",
      description: getSessionDescription(ageGroupName, level, duration, "power")
    },
    {
      name: "Core & Stability",
      sessionType: "core",
      description: getSessionDescription(ageGroupName, level, duration, "core")
    },
    {
      name: "Flexibility & Recovery",
      sessionType: "flexibility",
      description: getSessionDescription(ageGroupName, level, duration, "flexibility")
    }
  ];

  // Add progressive sessions based on level
  if (level === "Intermediate" || level === "Advanced" || level === "Expert") {
    baseSessions.push({
      name: "Sport-Specific Training",
      sessionType: "sport-specific",
      description: getSessionDescription(ageGroupName, level, duration, "sport-specific")
    });
  }

  if (level === "Advanced" || level === "Expert") {
    baseSessions.push({
      name: "High-Intensity Circuit",
      sessionType: "circuit",
      description: getSessionDescription(ageGroupName, level, duration, "circuit")
    });
  }

  if (level === "Expert") {
    baseSessions.push({
      name: "Performance & Competition Prep",
      sessionType: "performance",
      description: getSessionDescription(ageGroupName, level, duration, "performance")
    });
  }

  return baseSessions;
}

function getSessionDescription(ageGroup: string, level: string, duration: number, sessionType: string): string {
  const descriptions: Record<string, Record<string, string>> = {
    foundation: {
      Youth: `Fun ${duration}-minute session focusing on basic movement patterns, coordination games, and fundamental badminton movements. Includes playful exercises that build body awareness and basic motor skills.`,
      Teen: `${duration}-minute foundational training session combining movement mechanics, basic strength exercises, and badminton-specific footwork patterns.`,
      Adult: `Comprehensive ${duration}-minute foundation session covering movement efficiency, functional strength, and technical skill building for competitive play.`,
      Senior: `${duration}-minute session emphasizing joint mobility, movement quality, and sustainable technique development with injury prevention focus.`,
      Master: `Gentle ${duration}-minute foundation session focusing on mobility, balance, and maintaining movement quality for lifelong badminton enjoyment.`
    },
    power: {
      Youth: `High-energy ${duration}-minute session with jumping games, speed activities, and explosive movement exercises designed to be fun while building athletic ability.`,
      Teen: `${duration}-minute power development session including plyometric exercises, sprint work, and badminton-specific explosive movements.`,
      Adult: `Intensive ${duration}-minute power training combining Olympic lifting patterns, plyometrics, and sport-specific power development.`,
      Senior: `Modified ${duration}-minute power session focusing on functional strength, controlled explosive movements, and power maintenance.`,
      Master: `Adapted ${duration}-minute session emphasizing functional power, balance challenges, and safe explosive movement patterns.`
    },
    core: {
      Youth: `Engaging ${duration}-minute core session using games and challenges to develop stability, balance, and core strength through fun activities.`,
      Teen: `${duration}-minute comprehensive core training including stability exercises, rotational strength, and sport-specific core patterns.`,
      Adult: `Advanced ${duration}-minute core session combining stability, strength, and power through complex movement patterns and challenging exercises.`,
      Senior: `${duration}-minute core stability session emphasizing postural strength, balance, and functional core patterns for injury prevention.`,
      Master: `Gentle ${duration}-minute core session focusing on stability, posture, and functional strength for daily activities and badminton play.`
    },
    flexibility: {
      Youth: `Relaxing ${duration}-minute session with stretching games, basic yoga poses, and recovery activities to maintain flexibility and teach body awareness.`,
      Teen: `${duration}-minute flexibility and recovery session including dynamic stretching, mobility work, and relaxation techniques.`,
      Adult: `Comprehensive ${duration}-minute recovery session with deep stretching, mobility work, foam rolling techniques, and stress management.`,
      Senior: `${duration}-minute flexibility session emphasizing joint mobility, muscle maintenance, and relaxation techniques for recovery and wellness.`,
      Master: `Soothing ${duration}-minute session focusing on gentle stretching, joint mobility, and relaxation techniques for overall wellness.`
    },
    "sport-specific": {
      Youth: `${duration}-minute badminton skills session practicing court movements, basic strokes, and game-like activities in a fun, supportive environment.`,
      Teen: `${duration}-minute sport-specific training combining advanced footwork, stroke mechanics, and competitive movement patterns.`,
      Adult: `${duration}-minute high-level badminton training including complex movement patterns, advanced techniques, and competitive scenarios.`,
      Senior: `${duration}-minute badminton-focused session adapting advanced techniques for mature athletes with emphasis on efficiency and injury prevention.`,
      Master: `${duration}-minute badminton skills session focusing on technique refinement, strategy, and movements adapted for senior players.`
    },
    circuit: {
      Youth: `High-intensity ${duration}-minute circuit with fun stations combining cardio, strength, and agility challenges designed as games and competitions.`,
      Teen: `${duration}-minute high-intensity circuit training combining cardiovascular, strength, and agility components with competitive elements.`,
      Adult: `Maximum ${duration}-minute circuit session with high-intensity intervals, complex movements, and sport-specific challenges.`,
      Senior: `Modified ${duration}-minute circuit training with appropriate intensity levels, focusing on functional fitness and cardiovascular health.`,
      Master: `Adapted ${duration}-minute circuit session with lower impact exercises, appropriate intensity, and focus on functional movement.`
    },
    performance: {
      Youth: `${duration}-minute advanced session introducing competitive concepts, advanced skills, and performance challenges appropriate for talented young athletes.`,
      Teen: `${duration}-minute elite-level training session combining advanced techniques, tactical preparation, and peak performance training methods.`,
      Adult: `${duration}-minute peak performance session with competition simulation, advanced tactics, and maximum intensity training.`,
      Senior: `${duration}-minute performance-oriented session adapted for mature athletes, focusing on competitive strategy and technical excellence.`,
      Master: `${duration}-minute advanced session emphasizing competitive play, tactical awareness, and performance within physical capabilities.`
    }
  };

  const baseDescription = descriptions[sessionType]?.[ageGroup] || `${duration}-minute ${sessionType} training session.`;
  
  const levelModifiers: Record<string, string> = {
    Beginner: "Introductory level with basic exercises, longer rest periods, and focus on proper form and technique learning.",
    Intermediate: "Progressive level with moderate intensity, skill development, and introduction to more complex movements.",
    Advanced: "High-level training with challenging exercises, shorter rest periods, and sophisticated movement patterns.",
    Expert: "Elite-level training with maximum complexity, sport-specific challenges, and competition preparation focus."
  };

  return `${baseDescription}

**Level:** ${level} - ${levelModifiers[level]}
**Duration:** ${duration} minutes
**Target:** ${ageGroup} athletes (${level.toLowerCase()} level)`;
}

async function createExerciseSetsForSession(
  db: any,
  sessionId: number,
  sessionType: string,
  level: string,
  ageGroup: string
) {
  console.log(`Creating exercise sets for session ${sessionId}, type: ${sessionType}, level: ${level}, age: ${ageGroup}`);
  
  // Define exercise categories for each session type
  const exerciseCategories: Record<string, string[]> = {
    foundation: ['Agility', 'Balance', 'Mobility'],
    power: ['Power', 'Agility', 'Lower Body'],
    core: ['Core', 'Balance'],
    flexibility: ['Stretching', 'Mobility'],
    'sport-specific': ['Sport-Specific', 'Agility', 'Upper Body'],
    circuit: ['Power', 'Agility', 'Cardio', 'Core'],
    performance: ['Sport-Specific', 'Power', 'Upper Body', 'Core']
  };

  const categories = exerciseCategories[sessionType] || ['Core', 'Agility'];
  console.log(`Using exercise categories: ${categories.join(', ')}`);
  
  let totalExercisesAdded = 0;
  
  // Get exercises for the session categories
  for (const category of categories) {
    console.log(`Searching for exercises in category: ${category}`);
    const exerciseCount = getExerciseCountForLevel(level);
    console.log(`Looking for ${exerciseCount} exercises in category ${category}`);
    
    const exercises = await db.select(
      `SELECT id, name FROM exercises WHERE category = ? AND deleted = FALSE ORDER BY RANDOM() LIMIT ?`,
      [category, exerciseCount]
    );
    
    console.log(`Found ${exercises.length} exercises in category ${category}:`, exercises.map(e => e.name));

    // Create exercise sets for each exercise
    for (let i = 0; i < exercises.length; i++) {
      const exercise = exercises[i];
      const setConfig = getSetConfigurationForLevel(level, ageGroup, sessionType);
      
      console.log(`Creating exercise set for ${exercise.name}: ${setConfig.reps} reps, ${setConfig.duration}s, ${setConfig.rest}s rest`);
      
      await db.execute(
        `INSERT INTO exercise_sets (session_id, exercise_id, set_order, target_reps, target_duration_seconds, target_rest_seconds, created_at)
         VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        [sessionId, exercise.id, i + 1, setConfig.reps, setConfig.duration, setConfig.rest]
      );
      
      totalExercisesAdded++;
    }
  }
  
  console.log(`Added ${totalExercisesAdded} exercise sets to session ${sessionId}`);
}

function getExerciseCountForLevel(level: string): number {
  const counts = {
    'Beginner': 2,
    'Intermediate': 3,
    'Advanced': 4,
    'Expert': 5
  };
  return counts[level] || 2;
}

function getSetConfigurationForLevel(level: string, ageGroup: string, sessionType: string) {
  // Base configurations by level
  const levelConfigs = {
    'Beginner': { reps: 8, duration: 30, rest: 90 },
    'Intermediate': { reps: 12, duration: 45, rest: 75 },
    'Advanced': { reps: 15, duration: 60, rest: 60 },
    'Expert': { reps: 20, duration: 75, rest: 45 }
  };

  // Age group modifications
  const ageModifiers = {
    'Youth': { reps: 0.8, duration: 0.8, rest: 1.2 },
    'Teen': { reps: 0.9, duration: 0.9, rest: 1.1 },
    'Adult': { reps: 1.0, duration: 1.0, rest: 1.0 },
    'Senior': { reps: 0.9, duration: 0.9, rest: 1.2 },
    'Master': { reps: 0.8, duration: 0.8, rest: 1.4 }
  };

  // Session type modifications
  const sessionModifiers = {
    'foundation': { reps: 1.0, duration: 1.0, rest: 1.0 },
    'power': { reps: 0.8, duration: 0.8, rest: 1.2 },
    'core': { reps: 1.2, duration: 1.2, rest: 0.8 },
    'flexibility': { reps: 0.5, duration: 2.0, rest: 0.6 },
    'sport-specific': { reps: 1.1, duration: 1.1, rest: 0.9 },
    'circuit': { reps: 0.9, duration: 0.7, rest: 0.5 },
    'performance': { reps: 1.3, duration: 1.3, rest: 0.7 }
  };

  const baseConfig = levelConfigs[level] || levelConfigs['Beginner'];
  const ageMod = ageModifiers[ageGroup] || ageModifiers['Adult'];
  const sessionMod = sessionModifiers[sessionType] || sessionModifiers['foundation'];

  return {
    reps: Math.max(1, Math.round(baseConfig.reps * ageMod.reps * sessionMod.reps)),
    duration: Math.max(10, Math.round(baseConfig.duration * ageMod.duration * sessionMod.duration)),
    rest: Math.max(15, Math.round(baseConfig.rest * ageMod.rest * sessionMod.rest))
  };
}