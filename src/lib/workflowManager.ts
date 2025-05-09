// src/lib/workflowManager.ts
import { performSyncCycle, SyncCycleResult, SyncStatus } from './contactSync'; // Assuming performSyncCycle will be in contactSync.ts
import { getConfig } from './configManager'; // Assuming a config manager exists

// Define the structure for the workflow's operational status
interface WorkflowOperationalStatus {
  status: 'active' | 'inactive' | 'error'; // Overall workflow status
  lastSyncTimestamp: string | null;
  contactsProcessed: number; // Renamed from contactsProcessedLastRun to match SyncStatus
  errorsEncountered: number; // Renamed from errorCount to match SyncStatus
}

// Define the interface for the workflow
export interface Workflow {
  activate: () => Promise<{ success: boolean; message: string }>;
  deactivate: () => Promise<{ success: boolean; message: string }>;
  isActive: () => boolean;
  getStatus: () => WorkflowOperationalStatus;
}

const POLLING_INTERVAL_MS = 5 * 60 * 1000; // Default 5 minutes, should be configurable

class SheetSyncWorkflow implements Workflow {
  private pollingIntervalId: NodeJS.Timeout | null = null;
  private _isActive: boolean = false;
  private _lastSyncTimestamp: string | null = null;
  private _contactsProcessedLastRun: number = 0;
  private _errorCount: number = 0;
  private _currentOverallStatus: 'active' | 'inactive' | 'error' = 'inactive';

  constructor() {
    // Potentially load initial state or configuration here
    // For now, starts as inactive.
  }

  // Method for test purposes to reset the workflow state
  _test_resetState(): void {
    if (this.pollingIntervalId) {
      clearInterval(this.pollingIntervalId);
      this.pollingIntervalId = null;
    }
    this._isActive = false;
    this._currentOverallStatus = 'inactive';
    this._lastSyncTimestamp = null;
    this._contactsProcessedLastRun = 0;
    this._errorCount = 0;
    console.log('Contact Sync Workflow: State reset for testing.');
  }

  // Method for test purposes to simulate a sync run's outcome
  _test_setLastSyncDetails(contactsProcessed: number, errors: number, syncTime: Date): void {
    this._lastSyncTimestamp = syncTime.toISOString();
    this._contactsProcessedLastRun = contactsProcessed;
    this._errorCount = errors;
    // Note: This doesn't change _isActive or _currentOverallStatus directly,
    // as tests might want to set those separately (e.g., activate then simulate).
    console.log(`Contact Sync Workflow: Last sync details set for testing: ${contactsProcessed} processed, ${errors} errors, at ${syncTime.toISOString()}`);
  }

  async activate(): Promise<{ success: boolean; message: string }> {
    if (this._isActive) {
      return { success: true, message: 'Workflow is already active.' };
    }
    this._isActive = true;
    this._currentOverallStatus = 'active';
    // Reset stats on activation
    this._lastSyncTimestamp = null;
    this._contactsProcessedLastRun = 0;
    this._errorCount = 0;

    console.log('Contact Sync Workflow: Activating...');

    // Perform an initial sync immediately, then set interval
    await this.runSyncCycle(); 
    
    const config = await getConfig();
    const interval = config.syncPollingIntervalMinutes 
      ? config.syncPollingIntervalMinutes * 60 * 1000 
      : POLLING_INTERVAL_MS;

    this.pollingIntervalId = setInterval(async () => {
      await this.runSyncCycle();
    }, interval);

    console.log(`Contact Sync Workflow: Activated. Polling every ${interval / 1000 / 60} minutes.`);
    return { success: true, message: 'Workflow activated successfully.' };
  }

  async deactivate(): Promise<{ success: boolean; message: string }> {
    if (!this._isActive) {
      return { success: true, message: 'Workflow is already inactive.' };
    }
    this._isActive = false;
    this._currentOverallStatus = 'inactive';
    if (this.pollingIntervalId) {
      clearInterval(this.pollingIntervalId);
      this.pollingIntervalId = null;
    }
    console.log('Contact Sync Workflow: Deactivated.');
    return { success: true, message: 'Workflow deactivated successfully.' };
  }

  isActive(): boolean {
    return this._isActive;
  }

  getStatus(): WorkflowOperationalStatus {
    return {
      status: this._currentOverallStatus,
      lastSyncTimestamp: this._lastSyncTimestamp,
      contactsProcessed: this._contactsProcessedLastRun, // Corrected field name
      errorsEncountered: this._errorCount, // Corrected field name
      // Potentially add more detailed status from the sync cycle itself if needed
    };
  }

  private async runSyncCycle(): Promise<void> {
    if (!this._isActive) {
      console.log('Contact Sync Workflow: Sync cycle skipped, workflow inactive.');
      return;
    }
    console.log('Contact Sync Workflow: Starting sync cycle...');
    try {
      // This is where we'd get the authenticated user's context/session
      // For now, passing null or a placeholder. This needs to be addressed with NextAuth.js integration.
      const authContext = null; // Placeholder for NextAuth.js session/token
      
      const result: SyncCycleResult = await performSyncCycle(authContext);
      
      this._lastSyncTimestamp = result.lastSyncTimestamp; // Corrected field name
      this._contactsProcessedLastRun = result.contactsProcessed;
      this._errorCount += result.errorsEncountered; // Accumulate errors or reset per cycle based on desired logic

      if (result.status === 'error') {
        // Decide if a cycle error makes the whole workflow 'error' or just logs and continues
        // For now, let's say it logs and continues, but increments error count.
        // A more severe error in performSyncCycle might throw and be caught below.
        console.error('Contact Sync Workflow: Sync cycle completed with errors.', result.details);
      } else {
        console.log('Contact Sync Workflow: Sync cycle completed successfully.', result.details);
      }

    } catch (error) {
      console.error('Contact Sync Workflow: Critical error during sync cycle.', error);
      this._errorCount++;
      // Potentially set this._currentOverallStatus = 'error' if critical
      // For now, it just increments error count and the workflow remains 'active' but with errors.
    }
  }
}

// Singleton instance of the workflow
const workflowInstance = new SheetSyncWorkflow();

export const getWorkflowInstance = (): Workflow => {
  return workflowInstance;
};

// Test helper functions that interact with the singleton instance
export const _simulateSyncRun = (contactsProcessed: number, errors: number, syncTime: Date) => {
  // Type assertion to access the test-specific method
  (workflowInstance as SheetSyncWorkflow)._test_setLastSyncDetails(contactsProcessed, errors, syncTime);
};

export const _resetWorkflowState = () => {
  // Type assertion to access the test-specific method
  (workflowInstance as SheetSyncWorkflow)._test_resetState();
};