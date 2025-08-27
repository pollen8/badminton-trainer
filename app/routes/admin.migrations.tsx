import { useState, useEffect } from "react";
import { runMigrations, resetMigrations, getMigrationStatus } from "~/db/migrate";

export function meta() {
  return [
    { title: "Database Migrations - Exercise Tracker" },
    { name: "description", content: "Manage database migrations" },
  ];
}

export default function MigrationsAdmin() {
  const [migrationStatus, setMigrationStatus] = useState<any>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");

  const loadMigrationStatus = async () => {
    try {
      console.log("Loading migration status...");
      const status = await getMigrationStatus();
      console.log("Migration status:", status);
      setMigrationStatus(status);
    } catch (error) {
      console.error("Failed to load migration status:", error);
      setMessage("Failed to load migration status");
      setMessageType("error");
    }
  };

  useEffect(() => {
    loadMigrationStatus();
  }, []);

  const handleRunMigrations = async () => {
    setIsRunning(true);
    setMessage("");
    
    try {
      console.log("Starting migration process...");
      await runMigrations();
      setMessage("Migrations completed successfully!");
      setMessageType("success");
      await loadMigrationStatus();
    } catch (error) {
      console.error("Migration failed:", error);
      console.error("Full error object:", JSON.stringify(error, Object.getOwnPropertyNames(error)));
      setMessage(`Migration failed: ${error?.message || String(error)}`);
      setMessageType("error");
    } finally {
      setIsRunning(false);
    }
  };

  const handleResetMigrations = async () => {
    console.log("Reset button clicked");
    
    // Temporarily bypass confirmation dialog since it's not working in Tauri
    console.log("Starting reset process...");
    setIsResetting(true);
    setMessage("");
    
    try {
      console.log("Calling resetMigrations function...");
      await resetMigrations();
      console.log("Reset completed successfully");
      setMessage("Migrations reset successfully!");
      setMessageType("success");
      await loadMigrationStatus();
    } catch (error) {
      console.error("Reset failed:", error);
      console.error("Full reset error:", JSON.stringify(error, Object.getOwnPropertyNames(error)));
      setMessage(`Reset failed: ${error?.message || String(error)}`);
      setMessageType("error");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Database Migrations</h1>
        
        {/* Status */}
        <div className="glass-card-light rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">Migration Status</h2>
          
          {migrationStatus ? (
            <div className="space-y-2">
              <p className="text-gray-300">
                <span className="font-medium">Total migrations:</span> {migrationStatus.total}
              </p>
              <p className="text-gray-300">
                <span className="font-medium">Executed:</span> {migrationStatus.executed.length}
              </p>
              <p className="text-gray-300">
                <span className="font-medium">Pending:</span> {migrationStatus.pending ? "Yes" : "No"}
              </p>
              
              {migrationStatus.executed.length > 0 && (
                <div className="mt-4">
                  <h3 className="font-medium text-white mb-2">Executed Migrations:</h3>
                  <ul className="space-y-1">
                    {migrationStatus.executed.map((migration: any) => (
                      <li key={migration.name} className="text-sm text-gray-400">
                        {migration.name} - {new Date(migration.executed_at).toLocaleString()}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-400">Loading status...</p>
          )}
        </div>

        {/* Actions */}
        <div className="glass-card-light rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">Actions</h2>
          
          <div className="flex gap-4">
            <button
              onClick={handleRunMigrations}
              disabled={isRunning || (migrationStatus && !migrationStatus.pending)}
              className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-lg font-medium hover:from-indigo-500 hover:to-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
            >
              {isRunning ? "Running Migrations..." : "Run Migrations"}
            </button>
            
            <button
              onClick={handleResetMigrations}
              disabled={isResetting}
              className="bg-gradient-to-r from-amber-600 to-amber-700 text-white px-6 py-3 rounded-lg font-medium hover:from-amber-500 hover:to-amber-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
            >
              {isResetting ? "Resetting..." : "Reset Migrations"}
            </button>
          </div>
          
          {migrationStatus && !migrationStatus.pending && (
            <p className="text-sm text-gray-400 mt-2">
              All migrations have been executed. Use reset to run them again.
            </p>
          )}
        </div>

        {/* Messages */}
        {message && (
          <div className={`rounded-lg p-4 mb-6 ${
            messageType === "success" ? "bg-green-500/20 border border-green-400/30 text-green-200" :
            messageType === "error" ? "bg-red-500/20 border border-red-400/30 text-red-200" :
            "bg-blue-500/20 border border-blue-400/30 text-blue-200"
          }`}>
            {message}
          </div>
        )}

        {/* Migration Details */}
        <div className="glass-card-light rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Available Migrations</h2>
          
          <div className="space-y-3">
            <div className="border border-white/20 rounded-lg p-4">
              <h3 className="font-medium text-white">001-populate-badminton-exercises</h3>
              <p className="text-sm text-gray-400 mt-1">
                Populates the exercises table with 50 badminton-specific exercises designed for home training.
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Categories: Agility, Power, Core, Upper Body, Grip, Lower Body, Balance, Cardio, Mobility, Sport-Specific, Stretching
              </p>
            </div>
            
            <div className="border border-white/20 rounded-lg p-4">
              <h3 className="font-medium text-white">002-create-age-based-plans</h3>
              <p className="text-sm text-gray-400 mt-1">
                Creates comprehensive badminton training plans organized by age ranges with progressive difficulty levels.
              </p>
              <p className="text-xs text-gray-500 mt-2">
                <strong>Age Ranges:</strong> Youth (8-14), Teen (15-17), Adult (18-35), Senior (36-50), Master (51+)<br/>
                <strong>Difficulty Levels:</strong> Beginner, Intermediate, Advanced, Expert (4 levels per age range)<br/>
                <strong>Total Plans:</strong> 20 plans with 4-7 sessions each, tailored for age-appropriate training
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-8">
          <a
            href="/"
            className="text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
}