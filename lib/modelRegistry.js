// Model Registry - Ensures all models use the correct database connection
import mongoose from 'mongoose';

// Track which database the models were created for
let modelsCreatedForDb = null;

// Function to clear all models when database changes
export function clearModelsIfNeeded(targetDbName) {
  if (modelsCreatedForDb && modelsCreatedForDb !== targetDbName) {
    console.log(`[Models] Clearing models cache (was: ${modelsCreatedForDb}, now: ${targetDbName})`);
    
    // Clear mongoose.models
    Object.keys(mongoose.models).forEach(modelName => {
      delete mongoose.models[modelName];
    });
    
    // Clear connection models
    if (mongoose.connection.models) {
      Object.keys(mongoose.connection.models).forEach(modelName => {
        delete mongoose.connection.models[modelName];
      });
    }
  }
  
  modelsCreatedForDb = targetDbName;
}

// Safe model getter - ensures model is for correct database
export function getModel(name, schema) {
  // If model exists and was created for current database, return it
  if (mongoose.models[name] && modelsCreatedForDb === process.env.DB_NAME) {
    return mongoose.models[name];
  }
  
  // Create new model
  return mongoose.model(name, schema);
}

export { modelsCreatedForDb };
