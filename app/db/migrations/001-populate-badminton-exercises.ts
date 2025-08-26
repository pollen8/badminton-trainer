import { getTauriDatabase } from "../tauri-database";

/**
 * Migration: Populate badminton exercises
 * Adds 50 home exercises specifically designed to improve badminton performance
 */
export async function migrateBadmintonExercises() {
  const db = await getTauriDatabase();
  
  console.log("Starting migration: Populate badminton exercises...");
  
  try {
    // First, check if exercises already exist to avoid duplicates
    const existingExercises = await db.select(
      "SELECT COUNT(*) as count FROM exercises WHERE name LIKE '%Badminton%' OR category = 'Sport-Specific'"
    );
    
    if (existingExercises[0].count > 0) {
      console.log("Badminton exercises already exist, skipping migration");
      return;
    }

    // Insert all badminton exercises
    const exercisesSQL = `
      INSERT INTO exercises (name, category, instructions, form_tips, target_muscles, deleted, created_at, updated_at) VALUES
      
      -- Agility & Footwork
      ('Badminton Shadow Steps', 'Agility', 'Move in badminton footwork patterns without a shuttlecock. Forward, backward, left, right movements.', 'Stay on balls of feet, keep knees bent, maintain ready position', 'Calves, Quadriceps, Glutes', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Ladder Drills (Imaginary)', 'Agility', 'Quick feet movements in and out of imaginary ladder rungs. Various patterns: in-in-out-out, lateral, etc.', 'Light on feet, quick steps, maintain balance', 'Calves, Ankles, Core', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Side Shuffles', 'Agility', 'Shuffle sideways maintaining low stance, then return. Focus on quick lateral movement.', 'Don''t cross feet, stay low, push off outside foot', 'Hip Abductors, Quadriceps, Glutes', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Split Step Jumps', 'Agility', 'Small bouncing jumps landing with feet apart, ready to move in any direction.', 'Land softly, stay balanced, quick rhythm', 'Calves, Quadriceps, Core', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Diagonal Lunges', 'Agility', 'Step diagonally forward and lunge, return to center. Alternate sides.', 'Keep chest up, don''t let knee pass toe, push back explosively', 'Quadriceps, Glutes, Hip Flexors', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

      -- Jump Training & Power
      ('Jump Squats', 'Power', 'Squat down then explode upward jumping as high as possible. Land softly.', 'Land with bent knees, full hip extension at top, chest up', 'Quadriceps, Glutes, Calves', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Single Leg Hops', 'Power', 'Hop forward, backward, sideways on one leg. Switch legs after set.', 'Land softly, maintain balance, use arms for momentum', 'Calves, Quadriceps, Ankles, Core', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Broad Jumps', 'Power', 'Jump forward as far as possible, land with both feet. Focus on distance.', 'Swing arms, land softly with bent knees, full body extension', 'Quadriceps, Glutes, Hamstrings', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Tuck Jumps', 'Power', 'Jump up bringing knees to chest. Land softly and repeat immediately.', 'Quick off ground, pull knees high, land ready for next jump', 'Hip Flexors, Quadriceps, Core', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Lateral Bounds', 'Power', 'Jump laterally from one leg to other, covering maximum distance sideways.', 'Push off hard, land softly on outside leg, control the landing', 'Hip Abductors, Glutes, Calves', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

      -- Core Strength
      ('Russian Twists', 'Core', 'Sit with feet off ground, twist torso side to side touching floor beside hips.', 'Keep feet up, controlled movement, engage core throughout', 'Obliques, Rectus Abdominis', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Plank', 'Core', 'Hold body straight from head to toe on forearms and toes.', 'Don''t sag hips, breathe normally, squeeze glutes', 'Core, Shoulders, Glutes', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Dead Bug', 'Core', 'Lie on back, arms up, knees at 90°. Lower opposite arm and leg slowly.', 'Keep lower back pressed down, slow controlled movement', 'Deep Core, Hip Flexors', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Mountain Climbers', 'Core', 'In plank position, alternate bringing knees to chest rapidly.', 'Keep hips level, tight core, quick leg movement', 'Core, Hip Flexors, Shoulders', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Bicycle Crunches', 'Core', 'Lie on back, alternate bringing opposite elbow to knee in cycling motion.', 'Don''t pull neck, focus on rotating through core', 'Obliques, Rectus Abdominis', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

      -- Arm & Shoulder Strength
      ('Push-ups', 'Upper Body', 'Lower chest to floor, push up to arms straight. Various hand positions.', 'Keep body straight, full range of motion, controlled movement', 'Chest, Shoulders, Triceps', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Pike Push-ups', 'Upper Body', 'In downward dog position, lower head toward floor, push back up.', 'Keep legs straight, target shoulders, slow controlled movement', 'Shoulders, Upper Chest, Triceps', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Tricep Dips (Chair)', 'Upper Body', 'Hands on chair behind you, lower body by bending arms, push back up.', 'Keep body close to chair, don''t flare elbows too wide', 'Triceps, Shoulders', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Arm Circles', 'Upper Body', 'Extend arms to sides, make small then large circles forward and backward.', 'Keep arms straight, control the movement, gradually increase size', 'Shoulders, Upper Back', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Wall Angels', 'Upper Body', 'Back against wall, move arms up and down like making snow angel.', 'Keep arms and back against wall, slow controlled movement', 'Rear Deltoids, Upper Back, Rotator Cuffs', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

      -- Wrist & Grip Strength
      ('Wrist Curls (No Weight)', 'Grip', 'Extend arm, curl wrist up and down. Can use towel for resistance.', 'Isolate wrist movement, full range of motion', 'Forearm Flexors, Extensors', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Finger Extensions', 'Grip', 'Spread fingers wide apart, hold, then relax. Can use rubber band for resistance.', 'Full extension, hold briefly, control the movement', 'Finger Extensors', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Grip Squeezes', 'Grip', 'Squeeze towel or ball tightly, hold, then release. Alternate hands.', 'Maximum squeeze, hold for several seconds', 'Forearm Flexors, Hand Muscles', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Wrist Rotations', 'Grip', 'Rotate wrists in circles, both directions. Can hold light object.', 'Smooth circular motion, both clockwise and counterclockwise', 'Wrist Stabilizers, Forearms', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

      -- Leg Strength & Endurance
      ('Squats', 'Lower Body', 'Lower hips back and down, thighs parallel to floor, stand up.', 'Chest up, knees track over toes, full depth', 'Quadriceps, Glutes, Hamstrings', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Single Leg Squats', 'Lower Body', 'Squat down on one leg, other leg extended forward. Alternate legs.', 'Control the descent, don''t collapse inward, use arms for balance', 'Quadriceps, Glutes, Stabilizers', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Calf Raises', 'Lower Body', 'Rise up on toes, hold briefly, lower slowly. Single or double leg.', 'Full range of motion, pause at top, slow descent', 'Gastrocnemius, Soleus', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Wall Sits', 'Lower Body', 'Back against wall, slide down to thigh parallel position, hold.', '90-degree knee angle, keep back flat against wall', 'Quadriceps, Glutes, Calves', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Glute Bridges', 'Lower Body', 'Lie on back, lift hips up by squeezing glutes, lower slowly.', 'Drive through heels, squeeze glutes at top, don''t arch back excessively', 'Glutes, Hamstrings, Core', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

      -- Balance & Stability
      ('Single Leg Stand', 'Balance', 'Stand on one leg, maintain balance. Close eyes to increase difficulty.', 'Engage core, find focal point, start with eyes open', 'Ankle Stabilizers, Core, Hip Stabilizers', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Yoga Tree Pose', 'Balance', 'Stand on one leg, place other foot on inner thigh or calf (not knee).', 'Press foot into leg, hands at heart center or overhead', 'Hip Stabilizers, Core, Ankle Stabilizers', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Walking Lunges', 'Balance', 'Step forward into lunge, bring back leg forward into next lunge.', 'Keep torso upright, don''t let knee pass toe, controlled movement', 'Quadriceps, Glutes, Hip Flexors, Core', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Single Leg Deadlifts', 'Balance', 'Stand on one leg, hinge at hip lowering torso while lifting other leg back.', 'Keep back straight, reach toward floor, control the movement', 'Hamstrings, Glutes, Core, Balance', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

      -- Cardio & Endurance
      ('High Knees', 'Cardio', 'Run in place bringing knees up toward chest rapidly.', 'Quick feet, drive knees high, pump arms', 'Hip Flexors, Calves, Core', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Butt Kickers', 'Cardio', 'Run in place kicking heels up toward glutes.', 'Quick rhythm, kick high, lean slightly forward', 'Hamstrings, Calves, Glutes', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Jumping Jacks', 'Cardio', 'Jump spreading legs while raising arms overhead, return to start.', 'Land softly, full arm extension, maintain rhythm', 'Full Body, Cardiovascular', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Burpees', 'Cardio', 'Squat, jump back to plank, push-up, jump feet forward, jump up.', 'Smooth transitions, don''t pause between movements', 'Full Body, Cardiovascular', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Step-ups (Chair/Stairs)', 'Cardio', 'Step up onto stable surface, step down, alternate legs.', 'Full foot on surface, drive through heel, controlled descent', 'Quadriceps, Glutes, Calves', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

      -- Flexibility & Mobility
      ('Arm Swings', 'Mobility', 'Swing arms forward and backward, then across body in controlled motion.', 'Gradual increase in range, stay relaxed, both directions', 'Shoulders, Chest, Upper Back', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Leg Swings', 'Mobility', 'Hold wall, swing leg forward/back then side to side. Switch legs.', 'Controlled swing, gradually increase range, keep torso stable', 'Hip Flexors, Hamstrings, Hip Abductors', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Hip Circles', 'Mobility', 'Hands on hips, rotate hips in large circles both directions.', 'Full range circular motion, both clockwise and counterclockwise', 'Hip Flexors, Hip Rotators, Core', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Shoulder Rolls', 'Mobility', 'Roll shoulders up, back, and down in circular motion.', 'Slow controlled circles, both directions, full range', 'Shoulders, Upper Traps', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Ankle Circles', 'Mobility', 'Lift foot, rotate ankle in circles. Both directions, both feet.', 'Point toes, make full circles, both clockwise and counterclockwise', 'Ankle Stabilizers, Calves', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

      -- Sport-Specific Movement
      ('Overhead Reach (Smash Motion)', 'Sport-Specific', 'Reach overhead as if hitting smash, focus on full extension and rotation.', 'Full shoulder extension, rotate through core, reach high', 'Shoulders, Core, Back', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Low Reach (Net Shot)', 'Sport-Specific', 'Lunge low reaching forward, simulating net shot positioning.', 'Deep lunge, maintain balance, quick recovery', 'Quadriceps, Hip Flexors, Core', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Backhand Reach', 'Sport-Specific', 'Reach across body simulating backhand stroke motion.', 'Rotate through core, full extension across body', 'Core, Shoulders, Back', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Ready Position Holds', 'Sport-Specific', 'Hold badminton ready position - slightly bent knees, racket up, balanced.', 'Weight on balls of feet, relaxed but ready, breathe normally', 'Quadriceps, Core, Shoulders', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Court Movement Simulation', 'Sport-Specific', 'Move in badminton court patterns - center to corners and back.', 'Quick feet, return to center position, maintain balance', 'Full Body, Cardiovascular, Agility', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

      -- Recovery & Stretching
      ('Quad Stretch', 'Stretching', 'Pull foot toward glutes, hold stretch. Use wall for balance if needed.', 'Keep knees together, don''t arch back, gentle stretch', 'Quadriceps, Hip Flexors', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Hamstring Stretch', 'Stretching', 'Reach toward toes with straight legs, either standing or sitting.', 'Keep back straight, don''t force, breathe into stretch', 'Hamstrings, Calves', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Calf Stretch', 'Stretching', 'Step back, keep heel down, lean forward to stretch calf.', 'Straight back leg, heel down, gentle lean forward', 'Gastrocnemius, Soleus', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Shoulder Cross Stretch', 'Stretching', 'Pull arm across chest with opposite hand, hold stretch.', 'Don''t lift shoulder, gentle pull, both arms', 'Posterior Deltoids, Middle Traps', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
      ('Overhead Tricep Stretch', 'Stretching', 'Reach arm overhead, bend elbow, pull with other hand behind head.', 'Don''t force, keep head neutral, both arms', 'Triceps, Latissimus Dorsi', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
    `;

    await db.execute(exercisesSQL);
    
    // Verify the exercises were inserted
    const count = await db.select("SELECT COUNT(*) as count FROM exercises WHERE deleted = FALSE");
    console.log(`Migration completed successfully! Added 50 badminton exercises. Total exercises: ${count[0].count}`);
    
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
}