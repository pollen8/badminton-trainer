import { getDatabase } from './database';

export function seedDatabase() {
  const db = getDatabase();
  
  // Check if exercises already exist
  const existingExercises = db.prepare('SELECT COUNT(*) as count FROM exercises').get() as { count: number };
  if (existingExercises.count > 0) {
    console.log('Database already seeded');
    return;
  }
  
  console.log('Seeding database with initial exercises...');
  
  // Seed exercises from PLAN1.MD
  const exercises = [
    // Explosive Power & Agility
    {
      name: 'Squat Jumps',
      category: 'explosive_power',
      instructions: 'Stand with feet shoulder-width apart. Lower into a squat, then explode upwards, jumping as high as you can. Land softly with bent knees.',
      form_tips: 'Land softly, absorb impact with bent knees, focus on explosive power',
      target_muscles: 'Quadriceps, Glutes, Calves'
    },
    {
      name: 'Lunge Jumps',
      category: 'explosive_power',
      instructions: 'Start in lunge position. Explode upwards, switching legs in mid-air, land softly in lunge with opposite leg forward.',
      form_tips: 'Keep torso upright, land with control, focus on single-leg power',
      target_muscles: 'Quadriceps, Glutes, Hip Flexors'
    },
    {
      name: 'Broad Jumps',
      category: 'explosive_power',
      instructions: 'Stand with feet shoulder-width apart. Swing arms back, then forward as you explode horizontally as far as you can.',
      form_tips: 'Use arms for momentum, focus on distance not height, land softly',
      target_muscles: 'Quadriceps, Glutes, Hamstrings'
    },
    {
      name: 'Lateral Bounds (Skater Jumps)',
      category: 'explosive_power',
      instructions: 'Stand on one leg. Push off sideways explosively, landing on opposite leg. Bound back in other direction.',
      form_tips: 'Focus on lateral power, quick change of direction, maintain balance',
      target_muscles: 'Glutes, Hip Abductors, Calves'
    },
    {
      name: 'Shuttle Runs',
      category: 'explosive_power',
      instructions: 'Sprint between two points 5-10 meters apart. Touch the ground/marker and sprint back.',
      form_tips: 'Focus on acceleration, deceleration, and quick turns',
      target_muscles: 'Full body, Cardiovascular'
    },
    {
      name: 'Quick Feet Drills',
      category: 'explosive_power',
      instructions: 'Rapidly step in place or perform quick foot patterns like high knees in place or fast side shuffles.',
      form_tips: 'Stay light on feet, maintain quick rhythm, focus on foot speed',
      target_muscles: 'Calves, Hip Flexors, Core'
    },
    
    // Core Strength & Stability
    {
      name: 'Plank',
      category: 'core_strength',
      instructions: 'Hold straight line from head to heels, supporting on forearms and toes. Keep core tight.',
      form_tips: 'Don\'t let hips sag or pike up, breathe normally, engage core',
      target_muscles: 'Core, Shoulders, Glutes'
    },
    {
      name: 'Bird-Dog',
      category: 'core_strength',
      instructions: 'Start on all fours. Extend one arm forward and opposite leg backward simultaneously, keeping back flat.',
      form_tips: 'Avoid rocking hips, keep spine neutral, move slowly with control',
      target_muscles: 'Core, Lower Back, Glutes'
    },
    {
      name: 'Dead Bug',
      category: 'core_strength',
      instructions: 'Lie on back, arms up, knees at 90°. Lower one arm overhead and opposite leg toward floor without touching.',
      form_tips: 'Keep lower back pressed to ground, move slowly, maintain core engagement',
      target_muscles: 'Deep Core, Hip Flexors'
    },
    {
      name: 'Crunches',
      category: 'core_strength',
      instructions: 'Lie on back, knees bent. Lift head and shoulders off ground, engaging abs.',
      form_tips: 'Don\'t pull on neck, focus on ab contraction, slow controlled movement',
      target_muscles: 'Rectus Abdominis'
    },
    {
      name: 'Reverse Crunches',
      category: 'core_strength',
      instructions: 'Lie on back, hands by sides. Lift knees towards chest, raising hips slightly off floor.',
      form_tips: 'Control the movement, don\'t swing legs, focus on lower abs',
      target_muscles: 'Lower Abdominals'
    },
    {
      name: 'Glute Bridges',
      category: 'core_strength',
      instructions: 'Lie on back, knees bent, feet flat. Push through heels to lift hips until body forms straight line.',
      form_tips: 'Squeeze glutes at top, don\'t arch back excessively, drive through heels',
      target_muscles: 'Glutes, Hamstrings, Core'
    },
    {
      name: 'Superman',
      category: 'core_strength',
      instructions: 'Lie face down, arms overhead, legs straight. Lift arms, chest, and legs off ground simultaneously.',
      form_tips: 'Squeeze back muscles and glutes, hold briefly, don\'t strain neck',
      target_muscles: 'Erector Spinae, Glutes, Posterior Deltoids'
    }
  ];
  
  const insertExercise = db.prepare(`
    INSERT INTO exercises (name, category, instructions, form_tips, target_muscles)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  const insertMany = db.transaction((exercises) => {
    for (const exercise of exercises) {
      insertExercise.run(
        exercise.name,
        exercise.category,
        exercise.instructions,
        exercise.form_tips,
        exercise.target_muscles
      );
    }
  });
  
  insertMany(exercises);
  
  console.log(`Seeded ${exercises.length} exercises`);
}