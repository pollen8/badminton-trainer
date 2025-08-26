import { exerciseQueries } from "./app/db/queries";

const badmintonExercises = [
  // Agility & Footwork
  {
    name: "Badminton Shadow Steps",
    category: "Agility",
    instructions: "Move in badminton footwork patterns without a shuttlecock. Forward, backward, left, right movements.",
    form_tips: "Stay on balls of feet, keep knees bent, maintain ready position",
    target_muscles: "Calves, Quadriceps, Glutes"
  },
  {
    name: "Ladder Drills (Imaginary)",
    category: "Agility",
    instructions: "Quick feet movements in and out of imaginary ladder rungs. Various patterns: in-in-out-out, lateral, etc.",
    form_tips: "Light on feet, quick steps, maintain balance",
    target_muscles: "Calves, Ankles, Core"
  },
  {
    name: "Side Shuffles",
    category: "Agility",
    instructions: "Shuffle sideways maintaining low stance, then return. Focus on quick lateral movement.",
    form_tips: "Don't cross feet, stay low, push off outside foot",
    target_muscles: "Hip Abductors, Quadriceps, Glutes"
  },
  {
    name: "Split Step Jumps",
    category: "Agility",
    instructions: "Small bouncing jumps landing with feet apart, ready to move in any direction.",
    form_tips: "Land softly, stay balanced, quick rhythm",
    target_muscles: "Calves, Quadriceps, Core"
  },
  {
    name: "Diagonal Lunges",
    category: "Agility",
    instructions: "Step diagonally forward and lunge, return to center. Alternate sides.",
    form_tips: "Keep chest up, don't let knee pass toe, push back explosively",
    target_muscles: "Quadriceps, Glutes, Hip Flexors"
  },

  // Jump Training & Power
  {
    name: "Jump Squats",
    category: "Power",
    instructions: "Squat down then explode upward jumping as high as possible. Land softly.",
    form_tips: "Land with bent knees, full hip extension at top, chest up",
    target_muscles: "Quadriceps, Glutes, Calves"
  },
  {
    name: "Single Leg Hops",
    category: "Power",
    instructions: "Hop forward, backward, sideways on one leg. Switch legs after set.",
    form_tips: "Land softly, maintain balance, use arms for momentum",
    target_muscles: "Calves, Quadriceps, Ankles, Core"
  },
  {
    name: "Broad Jumps",
    category: "Power",
    instructions: "Jump forward as far as possible, land with both feet. Focus on distance.",
    form_tips: "Swing arms, land softly with bent knees, full body extension",
    target_muscles: "Quadriceps, Glutes, Hamstrings"
  },
  {
    name: "Tuck Jumps",
    category: "Power",
    instructions: "Jump up bringing knees to chest. Land softly and repeat immediately.",
    form_tips: "Quick off ground, pull knees high, land ready for next jump",
    target_muscles: "Hip Flexors, Quadriceps, Core"
  },
  {
    name: "Lateral Bounds",
    category: "Power",
    instructions: "Jump laterally from one leg to other, covering maximum distance sideways.",
    form_tips: "Push off hard, land softly on outside leg, control the landing",
    target_muscles: "Hip Abductors, Glutes, Calves"
  },

  // Core Strength
  {
    name: "Russian Twists",
    category: "Core",
    instructions: "Sit with feet off ground, twist torso side to side touching floor beside hips.",
    form_tips: "Keep feet up, controlled movement, engage core throughout",
    target_muscles: "Obliques, Rectus Abdominis"
  },
  {
    name: "Plank",
    category: "Core",
    instructions: "Hold body straight from head to toe on forearms and toes.",
    form_tips: "Don't sag hips, breathe normally, squeeze glutes",
    target_muscles: "Core, Shoulders, Glutes"
  },
  {
    name: "Dead Bug",
    category: "Core",
    instructions: "Lie on back, arms up, knees at 90°. Lower opposite arm and leg slowly.",
    form_tips: "Keep lower back pressed down, slow controlled movement",
    target_muscles: "Deep Core, Hip Flexors"
  },
  {
    name: "Mountain Climbers",
    category: "Core",
    instructions: "In plank position, alternate bringing knees to chest rapidly.",
    form_tips: "Keep hips level, tight core, quick leg movement",
    target_muscles: "Core, Hip Flexors, Shoulders"
  },
  {
    name: "Bicycle Crunches",
    category: "Core",
    instructions: "Lie on back, alternate bringing opposite elbow to knee in cycling motion.",
    form_tips: "Don't pull neck, focus on rotating through core",
    target_muscles: "Obliques, Rectus Abdominis"
  },

  // Arm & Shoulder Strength
  {
    name: "Push-ups",
    category: "Upper Body",
    instructions: "Lower chest to floor, push up to arms straight. Various hand positions.",
    form_tips: "Keep body straight, full range of motion, controlled movement",
    target_muscles: "Chest, Shoulders, Triceps"
  },
  {
    name: "Pike Push-ups",
    category: "Upper Body",
    instructions: "In downward dog position, lower head toward floor, push back up.",
    form_tips: "Keep legs straight, target shoulders, slow controlled movement",
    target_muscles: "Shoulders, Upper Chest, Triceps"
  },
  {
    name: "Tricep Dips (Chair)",
    category: "Upper Body",
    instructions: "Hands on chair behind you, lower body by bending arms, push back up.",
    form_tips: "Keep body close to chair, don't flare elbows too wide",
    target_muscles: "Triceps, Shoulders"
  },
  {
    name: "Arm Circles",
    category: "Upper Body",
    instructions: "Extend arms to sides, make small then large circles forward and backward.",
    form_tips: "Keep arms straight, control the movement, gradually increase size",
    target_muscles: "Shoulders, Upper Back"
  },
  {
    name: "Wall Angels",
    category: "Upper Body",
    instructions: "Back against wall, move arms up and down like making snow angel.",
    form_tips: "Keep arms and back against wall, slow controlled movement",
    target_muscles: "Rear Deltoids, Upper Back, Rotator Cuffs"
  },

  // Wrist & Grip Strength
  {
    name: "Wrist Curls (No Weight)",
    category: "Grip",
    instructions: "Extend arm, curl wrist up and down. Can use towel for resistance.",
    form_tips: "Isolate wrist movement, full range of motion",
    target_muscles: "Forearm Flexors, Extensors"
  },
  {
    name: "Finger Extensions",
    category: "Grip",
    instructions: "Spread fingers wide apart, hold, then relax. Can use rubber band for resistance.",
    form_tips: "Full extension, hold briefly, control the movement",
    target_muscles: "Finger Extensors"
  },
  {
    name: "Grip Squeezes",
    category: "Grip",
    instructions: "Squeeze towel or ball tightly, hold, then release. Alternate hands.",
    form_tips: "Maximum squeeze, hold for several seconds",
    target_muscles: "Forearm Flexors, Hand Muscles"
  },
  {
    name: "Wrist Rotations",
    category: "Grip",
    instructions: "Rotate wrists in circles, both directions. Can hold light object.",
    form_tips: "Smooth circular motion, both clockwise and counterclockwise",
    target_muscles: "Wrist Stabilizers, Forearms"
  },

  // Leg Strength & Endurance
  {
    name: "Squats",
    category: "Lower Body",
    instructions: "Lower hips back and down, thighs parallel to floor, stand up.",
    form_tips: "Chest up, knees track over toes, full depth",
    target_muscles: "Quadriceps, Glutes, Hamstrings"
  },
  {
    name: "Single Leg Squats",
    category: "Lower Body",
    instructions: "Squat down on one leg, other leg extended forward. Alternate legs.",
    form_tips: "Control the descent, don't collapse inward, use arms for balance",
    target_muscles: "Quadriceps, Glutes, Stabilizers"
  },
  {
    name: "Calf Raises",
    category: "Lower Body",
    instructions: "Rise up on toes, hold briefly, lower slowly. Single or double leg.",
    form_tips: "Full range of motion, pause at top, slow descent",
    target_muscles: "Gastrocnemius, Soleus"
  },
  {
    name: "Wall Sits",
    category: "Lower Body",
    instructions: "Back against wall, slide down to thigh parallel position, hold.",
    form_tips: "90-degree knee angle, keep back flat against wall",
    target_muscles: "Quadriceps, Glutes, Calves"
  },
  {
    name: "Glute Bridges",
    category: "Lower Body",
    instructions: "Lie on back, lift hips up by squeezing glutes, lower slowly.",
    form_tips: "Drive through heels, squeeze glutes at top, don't arch back excessively",
    target_muscles: "Glutes, Hamstrings, Core"
  },

  // Balance & Stability
  {
    name: "Single Leg Stand",
    category: "Balance",
    instructions: "Stand on one leg, maintain balance. Close eyes to increase difficulty.",
    form_tips: "Engage core, find focal point, start with eyes open",
    target_muscles: "Ankle Stabilizers, Core, Hip Stabilizers"
  },
  {
    name: "Yoga Tree Pose",
    category: "Balance",
    instructions: "Stand on one leg, place other foot on inner thigh or calf (not knee).",
    form_tips: "Press foot into leg, hands at heart center or overhead",
    target_muscles: "Hip Stabilizers, Core, Ankle Stabilizers"
  },
  {
    name: "Walking Lunges",
    category: "Balance",
    instructions: "Step forward into lunge, bring back leg forward into next lunge.",
    form_tips: "Keep torso upright, don't let knee pass toe, controlled movement",
    target_muscles: "Quadriceps, Glutes, Hip Flexors, Core"
  },
  {
    name: "Single Leg Deadlifts",
    category: "Balance",
    instructions: "Stand on one leg, hinge at hip lowering torso while lifting other leg back.",
    form_tips: "Keep back straight, reach toward floor, control the movement",
    target_muscles: "Hamstrings, Glutes, Core, Balance"
  },

  // Cardio & Endurance
  {
    name: "High Knees",
    category: "Cardio",
    instructions: "Run in place bringing knees up toward chest rapidly.",
    form_tips: "Quick feet, drive knees high, pump arms",
    target_muscles: "Hip Flexors, Calves, Core"
  },
  {
    name: "Butt Kickers",
    category: "Cardio",
    instructions: "Run in place kicking heels up toward glutes.",
    form_tips: "Quick rhythm, kick high, lean slightly forward",
    target_muscles: "Hamstrings, Calves, Glutes"
  },
  {
    name: "Jumping Jacks",
    category: "Cardio",
    instructions: "Jump spreading legs while raising arms overhead, return to start.",
    form_tips: "Land softly, full arm extension, maintain rhythm",
    target_muscles: "Full Body, Cardiovascular"
  },
  {
    name: "Burpees",
    category: "Cardio",
    instructions: "Squat, jump back to plank, push-up, jump feet forward, jump up.",
    form_tips: "Smooth transitions, don't pause between movements",
    target_muscles: "Full Body, Cardiovascular"
  },
  {
    name: "Step-ups (Chair/Stairs)",
    category: "Cardio",
    instructions: "Step up onto stable surface, step down, alternate legs.",
    form_tips: "Full foot on surface, drive through heel, controlled descent",
    target_muscles: "Quadriceps, Glutes, Calves"
  },

  // Flexibility & Mobility
  {
    name: "Arm Swings",
    category: "Mobility",
    instructions: "Swing arms forward and backward, then across body in controlled motion.",
    form_tips: "Gradual increase in range, stay relaxed, both directions",
    target_muscles: "Shoulders, Chest, Upper Back"
  },
  {
    name: "Leg Swings",
    category: "Mobility",
    instructions: "Hold wall, swing leg forward/back then side to side. Switch legs.",
    form_tips: "Controlled swing, gradually increase range, keep torso stable",
    target_muscles: "Hip Flexors, Hamstrings, Hip Abductors"
  },
  {
    name: "Hip Circles",
    category: "Mobility",
    instructions: "Hands on hips, rotate hips in large circles both directions.",
    form_tips: "Full range circular motion, both clockwise and counterclockwise",
    target_muscles: "Hip Flexors, Hip Rotators, Core"
  },
  {
    name: "Shoulder Rolls",
    category: "Mobility",
    instructions: "Roll shoulders up, back, and down in circular motion.",
    form_tips: "Slow controlled circles, both directions, full range",
    target_muscles: "Shoulders, Upper Traps"
  },
  {
    name: "Ankle Circles",
    category: "Mobility",
    instructions: "Lift foot, rotate ankle in circles. Both directions, both feet.",
    form_tips: "Point toes, make full circles, both clockwise and counterclockwise",
    target_muscles: "Ankle Stabilizers, Calves"
  },

  // Sport-Specific Movement
  {
    name: "Overhead Reach (Smash Motion)",
    category: "Sport-Specific",
    instructions: "Reach overhead as if hitting smash, focus on full extension and rotation.",
    form_tips: "Full shoulder extension, rotate through core, reach high",
    target_muscles: "Shoulders, Core, Back"
  },
  {
    name: "Low Reach (Net Shot)",
    category: "Sport-Specific",
    instructions: "Lunge low reaching forward, simulating net shot positioning.",
    form_tips: "Deep lunge, maintain balance, quick recovery",
    target_muscles: "Quadriceps, Hip Flexors, Core"
  },
  {
    name: "Backhand Reach",
    category: "Sport-Specific",
    instructions: "Reach across body simulating backhand stroke motion.",
    form_tips: "Rotate through core, full extension across body",
    target_muscles: "Core, Shoulders, Back"
  },
  {
    name: "Ready Position Holds",
    category: "Sport-Specific",
    instructions: "Hold badminton ready position - slightly bent knees, racket up, balanced.",
    form_tips: "Weight on balls of feet, relaxed but ready, breathe normally",
    target_muscles: "Quadriceps, Core, Shoulders"
  },
  {
    name: "Court Movement Simulation",
    category: "Sport-Specific",
    instructions: "Move in badminton court patterns - center to corners and back.",
    form_tips: "Quick feet, return to center position, maintain balance",
    target_muscles: "Full Body, Cardiovascular, Agility"
  },

  // Recovery & Stretching
  {
    name: "Quad Stretch",
    category: "Stretching",
    instructions: "Pull foot toward glutes, hold stretch. Use wall for balance if needed.",
    form_tips: "Keep knees together, don't arch back, gentle stretch",
    target_muscles: "Quadriceps, Hip Flexors"
  },
  {
    name: "Hamstring Stretch",
    category: "Stretching",
    instructions: "Reach toward toes with straight legs, either standing or sitting.",
    form_tips: "Keep back straight, don't force, breathe into stretch",
    target_muscles: "Hamstrings, Calves"
  },
  {
    name: "Calf Stretch",
    category: "Stretching",
    instructions: "Step back, keep heel down, lean forward to stretch calf.",
    form_tips: "Straight back leg, heel down, gentle lean forward",
    target_muscles: "Gastrocnemius, Soleus"
  },
  {
    name: "Shoulder Cross Stretch",
    category: "Stretching",
    instructions: "Pull arm across chest with opposite hand, hold stretch.",
    form_tips: "Don't lift shoulder, gentle pull, both arms",
    target_muscles: "Posterior Deltoids, Middle Traps"
  },
  {
    name: "Overhead Tricep Stretch",
    category: "Stretching",
    instructions: "Reach arm overhead, bend elbow, pull with other hand behind head.",
    form_tips: "Don't force, keep head neutral, both arms",
    target_muscles: "Triceps, Latissimus Dorsi"
  }
];

async function populateExercises() {
  console.log("Starting to populate badminton exercises...");
  
  try {
    for (let i = 0; i < badmintonExercises.length; i++) {
      const exercise = badmintonExercises[i];
      console.log(`Adding exercise ${i + 1}/50: ${exercise.name}`);
      
      await exerciseQueries.create({
        name: exercise.name,
        category: exercise.category,
        instructions: exercise.instructions,
        form_tips: exercise.form_tips,
        target_muscles: exercise.target_muscles
      });
    }
    
    console.log("Successfully added all 50 badminton exercises!");
  } catch (error) {
    console.error("Error populating exercises:", error);
  }
}

// Run the population script
populateExercises();